"""Importa os posts do antigo blog (Blogger) para o Jekyll.

Lê o arquivo exportado pelo Google Takeout, cria um .md por post em _posts/ e
salva as fotos reduzidas em assets/images/blog/. Depois, as fotos precisam ser
enviadas ao Cloud Storage (veja docs/manutencao.md).

Já foi usado para montar o arquivo do blog; no dia a dia você não precisa dele.
Atenção: rodar de novo sobrescreve os posts, inclusive edições feitas à mão.
"""

import argparse
import hashlib
import html
import os
import re
import sys
import unicodedata
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime
from pathlib import Path

import requests
from PIL import Image, ImageOps
from markdownify import markdownify

# O export é um XML no formato Atom. Toda busca de tag precisa deste namespace.
ATOM = {"a": "http://www.w3.org/2005/Atom"}

# Entradas que não devem virar post, quase todas páginas do site antigo.
SKIP_TITLES = {"contato", "doação", "doacao", "obrigado pela doação", "sobre nós", "sobre nos", "projetos"}

# Tamanho máximo (em pixels) e qualidade das fotos. Mudou? Apague
# assets/images/blog/ antes de rodar: fotos que já existem não são refeitas.
# Para aumentar o tamanho, apague também ~/.cache/refulyer-import.
MAX_EDGE = 1000
JPEG_QUALITY = 72
WORKERS = 8


def slugify(value):
    # NFKD separa a letra do acento ("ã" vira "a" + "~"); o ASCII descarta o acento.
    value = unicodedata.normalize("NFKD", value).encode("ascii", "ignore").decode()
    value = re.sub(r"[^\w\s-]", "", value).strip().lower()
    value = re.sub(r"[\s_-]+", "-", value)
    return value.strip("-") or "publicacao"


def parse_date(value):
    if not value:
        return None
    return datetime.fromisoformat(value.replace("Z", "+00:00"))


def collect_entries(feeds):
    entries = []
    for feed in feeds:
        root = ET.parse(feed).getroot()
        for entry in root.findall("a:entry", ATOM):
            title = (entry.findtext("a:title", namespaces=ATOM) or "").strip()
            content = entry.findtext("a:content", namespaces=ATOM) or ""
            published = parse_date(entry.findtext("a:published", namespaces=ATOM))
            updated = parse_date(entry.findtext("a:updated", namespaces=ATOM))
            link = ""
            for element in entry.findall("a:link", ATOM):
                if element.get("rel") == "alternate":
                    link = element.get("href", "")
            entries.append(
                {
                    "title": title,
                    "content": content,
                    "date": published or updated,
                    "link": link,
                }
            )
    return entries


# Os dois blogs antigos repetiam posts. Mesmo título em até 30 dias conta como
# repetido, e fica a versão com mais texto.
CROSSPOST_WINDOW_DAYS = 30


def dedupe(entries):
    dated = sorted((e for e in entries if e["date"]), key=lambda item: item["date"])
    kept = []
    for entry in dated:
        slug = slugify(entry["title"])
        twin = next(
            (
                item
                for item in kept
                if slugify(item["title"]) == slug
                and abs((item["date"] - entry["date"]).days) <= CROSSPOST_WINDOW_DAYS
            ),
            None,
        )
        if twin is None:
            kept.append(entry)
            continue
        if len(entry["content"]) > len(twin["content"]):
            twin["content"] = entry["content"]
            twin["link"] = twin["link"] or entry["link"]
    return kept


def image_sources(content):
    sources = []
    for anchor, image in re.findall(
        r'(?:<a[^>]+href="([^"]+)"[^>]*>)?\s*<img[^>]+src="([^"]+)"', content
    ):
        # O link em volta da miniatura costuma levar à foto maior.
        url = anchor if anchor and re.search(r"\.(jpe?g|png)(\?|$)", anchor, re.I) else image
        sources.append(url)
    seen = {}
    for url in sources:
        name = url.rsplit("/", 1)[-1].split("?")[0]
        seen.setdefault(name, url)
    return seen


def to_markdown(content):
    body = re.sub(r"<style[^>]*>.*?</style>", "", content, flags=re.S | re.I)
    body = re.sub(r"<script[^>]*>.*?</script>", "", body, flags=re.S | re.I)
    body = re.sub(r'(?:<a[^>]*>\s*)?<img[^>]*>(?:\s*</a>)?', "", body, flags=re.I)
    body = markdownify(body, heading_style="ATX", strip=["img"])
    body = html.unescape(body)
    body = re.sub(r"[ \t]+\n", "\n", body)
    body = re.sub(r"\n{3,}", "\n\n", body)
    return body.strip()


def summarize(markdown_body, fallback):
    text = re.sub(r"[#*_>`\[\]()]", "", markdown_body)
    text = re.sub(r"\s+", " ", text).strip()
    return (text[:180].rsplit(" ", 1)[0] + "…") if len(text) > 180 else (text or fallback)


def photo_filename(source_name):
    stem = slugify(Path(source_name).stem)[:60]
    # O código do nome original evita que dois nomes parecidos virem o mesmo
    # arquivo. O MD5 aqui é só um resumo curto, não serve para segurança.
    digest = hashlib.md5(source_name.encode()).hexdigest()[:6]
    return f"{stem}-{digest}.jpg"


# No Blogger, o tamanho faz parte do endereço (/s320/). Trocar esse trecho pede
# uma versão maior da mesma foto.
def upscale_url(url):
    return re.sub(r"/(s\d+|w\d+-h\d+)/", f"/s{MAX_EDGE * 2}/", url)


def fetch(url, cache_dir):
    cache_path = cache_dir / re.sub(r"[^\w.-]", "_", url)[-150:]
    if cache_path.exists() and cache_path.stat().st_size:
        return cache_path
    try:
        response = requests.get(upscale_url(url), timeout=60)
        response.raise_for_status()
    except requests.RequestException as error:
        print(f"  ! download failed: {url} ({error})", file=sys.stderr)
        return None
    cache_path.write_bytes(response.content)
    return cache_path


def optimize(source, destination):
    if destination.exists():
        return True
    try:
        # O celular grava a rotação à parte (EXIF). Aqui ela é aplicada na foto.
        image = ImageOps.exif_transpose(Image.open(source)).convert("RGB")
    except OSError as error:
        print(f"  ! bad image: {source} ({error})", file=sys.stderr)
        return False
    image.thumbnail((MAX_EDGE, MAX_EDGE), Image.LANCZOS)
    destination.parent.mkdir(parents=True, exist_ok=True)
    image.save(destination, "JPEG", quality=JPEG_QUALITY, optimize=True, progressive=True)
    return True


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--takeout",
        default=os.path.expanduser(
            "~/Downloads/Takeout/Blogger/Blogs/Núcleo Social e Cultural Refulyer"
        ),
    )
    parser.add_argument("--site", default=str(Path(__file__).resolve().parent.parent))
    parser.add_argument("--cache", default=str(Path.home() / ".cache/refulyer-import"))
    arguments = parser.parse_args()

    takeout = Path(arguments.takeout)
    site = Path(arguments.site)
    cache_dir = Path(arguments.cache)
    cache_dir.mkdir(parents=True, exist_ok=True)

    feeds = sorted(takeout.glob("feed*.atom"))
    if not feeds:
        sys.exit(f"no feed*.atom under {takeout}")

    posts_dir = site / "_posts"
    posts_dir.mkdir(exist_ok=True)
    images_root = site / "assets/images/blog"
    images_root.mkdir(parents=True, exist_ok=True)

    entries = dedupe(collect_entries(feeds))
    taken = set()
    written = 0
    downloaded = 0

    for entry in entries:
        if entry["title"].strip().lower() in SKIP_TITLES:
            print(f"- skipped page-like entry: {entry['title']}")
            continue

        date = entry["date"]
        sources = image_sources(entry["content"])
        body = to_markdown(entry["content"])

        if not entry["title"] and not sources:
            print(f"- skipped untitled entry without photos: {date:%Y-%m-%d}")
            continue

        title = entry["title"] or f"Fotos de {date:%d/%m/%Y}"
        slug = slugify(title)
        if (date.year, slug) in taken:
            slug = f"{slug}-{date:%d-%m}"
        taken.add((date.year, slug))

        if not body and not sources:
            print(f"- skipped empty entry: {title}")
            continue

        gallery = []
        jobs = []
        for name, url in sources.items():
            filename = photo_filename(name)
            jobs.append((url, images_root / filename))
            gallery.append(f"/assets/images/blog/{filename}")

        def process(job):
            url, destination = job
            cached = fetch(url, cache_dir)
            return bool(cached) and optimize(cached, destination)

        if jobs:
            # Baixar é quase só esperar a internet, então fazemos 8 por vez.
            with ThreadPoolExecutor(max_workers=WORKERS) as pool:
                results = list(pool.map(process, jobs))
            gallery = [path for path, ok in zip(gallery, results) if ok]
            downloaded += sum(results)

        front_matter = [
            "---",
            "layout: post",
            "sitemap: false",
            f'title: "{title.replace(chr(34), chr(39))}"',
            f"date: {date:%Y-%m-%d %H:%M:%S %z}".rstrip(),
            f'excerpt: "{summarize(body, title).replace(chr(34), chr(39))}"',
        ]
        if entry["link"]:
            front_matter.append(f"source: {entry['link']}")
        if gallery:
            front_matter.append("gallery:")
            front_matter += [f"  - {path}" for path in gallery]
        front_matter.append("---")

        post_path = posts_dir / f"{date:%Y-%m-%d}-{slug}.md"
        post_path.write_text("\n".join(front_matter) + "\n\n" + body + "\n", encoding="utf-8")
        written += 1
        print(f"+ {post_path.name} ({len(gallery)} photos)")

    print(f"\n{written} posts, {downloaded} photos")


if __name__ == "__main__":
    main()
