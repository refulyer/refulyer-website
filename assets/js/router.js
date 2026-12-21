---
layout: null
---
{%- assign asset_v = site.time | date: '%s' %}
// Navegação sem recarregar a página inteira.
//
// Normalmente, cada clique em um link baixa e monta tudo de novo. Aqui, nós:
//   1. interceptamos o clique em links do próprio site;
//   2. baixamos o HTML da página nova com fetch();
//   3. trocamos só o <main>, mantendo cabeçalho e rodapé;
//   4. atualizamos o endereço com a History API.
//
// Se algo falhar, o navegador abre o link do jeito normal.
//
// Importe o i18n.js sempre com o mesmo "?v=" usado no main.js. Com endereços
// diferentes, o navegador criaria duas cópias, cada uma com seu idioma.
import { refreshI18n } from "./i18n.js?v={{ asset_v }}";

// Páginas já baixadas. Guardamos a Promise, e não o texto: se o mouse passar
// pelo link e o clique vier logo depois, os dois usam o mesmo download.
const pageCache = new Map();
const SKIP_EXTENSIONS = /\.(pdf|jpe?g|png|webp|gif|svg|ico|zip|xml|json|txt|mp4|mp3)$/i;

function normalizePath(pathname) {
  if (!pathname || pathname === "/") return "/";
  return pathname.endsWith("/") ? pathname : `${pathname}/`;
}

// Devolve o endereço se o link for de uma página deste site, ou null se o
// navegador deve cuidar dele (outro site, arquivo, nova aba, foto da galeria).
function getInternalUrl(anchor) {
  if (!anchor || anchor.tagName !== "A") return null;
  if (anchor.target && anchor.target !== "_self") return null;
  if (anchor.hasAttribute("download") || anchor.hasAttribute("data-full")) return null;
  if (anchor.getAttribute("rel")?.split(/\s+/).includes("external")) return null;

  const rawHref = anchor.getAttribute("href");
  if (!rawHref || rawHref.startsWith("#")) return null;

  let url;
  try {
    url = new URL(anchor.href, window.location.href);
  } catch {
    return null;
  }

  if (url.origin !== window.location.origin) return null;
  if (url.protocol !== "http:" && url.protocol !== "https:") return null;
  if (SKIP_EXTENSIONS.test(url.pathname)) return null;

  return url;
}

function fetchPageHtml(url) {
  const key = `${url.pathname}${url.search}`;
  if (!pageCache.has(key)) {
    const promise = fetch(url.href, {
      credentials: "same-origin",
      headers: { Accept: "text/html" },
    })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const type = res.headers.get("content-type") || "";
        if (!type.includes("text/html")) throw new Error("Not HTML");
        return res.text();
      })
      .catch((err) => {
        pageCache.delete(key);
        throw err;
      });
    pageCache.set(key, promise);
  }
  return pageCache.get(key);
}

function updateNavCurrent(pathname) {
  const target = normalizePath(pathname);
  document.querySelectorAll("site-nav ul a[href]").forEach((link) => {
    const linkPath = normalizePath(new URL(link.href, window.location.origin).pathname);
    if (linkPath === target) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

function findHashTarget(url) {
  return url.hash ? document.getElementById(url.hash.slice(1)) : null;
}

// O <head> não é trocado, então copiamos o que muda de uma página para outra.
// O "robots", por exemplo, só existe nas páginas que pedem para não aparecer
// nos buscadores.
function syncHeadMeta(nextDoc) {
  const canonical = nextDoc.querySelector('link[rel="canonical"]');
  const curCanonical = document.querySelector('link[rel="canonical"]');
  if (canonical && curCanonical) {
    curCanonical.setAttribute("href", canonical.getAttribute("href") || "");
  }

  const nextRobots = nextDoc.querySelector('meta[name="robots"]');
  const curRobots = document.querySelector('meta[name="robots"]');
  if (nextRobots && curRobots) {
    curRobots.setAttribute("content", nextRobots.getAttribute("content") || "");
  } else if (nextRobots && !curRobots) {
    document.head.append(document.importNode(nextRobots, true));
  } else if (!nextRobots && curRobots) {
    curRobots.remove();
  }

  const nextDesc = nextDoc.querySelector('meta[name="description"]');
  const curDesc = document.querySelector('meta[name="description"]');
  if (nextDesc && curDesc) {
    curDesc.setAttribute("content", nextDesc.getAttribute("content") || "");
  }
}

export function setupRouter({ onNavigate } = {}) {
  // Número da navegação mais recente. Se a pessoa clicar em outro link durante
  // um download, o número muda e o resultado antigo é ignorado.
  let latestNavigation = 0;
  let currentUrl = new URL(window.location.href);

  async function navigate(url, { push = true } = {}) {
    const thisNavigation = ++latestNavigation;

    // Mesma página: só rola até o ponto certo, sem baixar nada.
    if (
      normalizePath(url.pathname) === normalizePath(currentUrl.pathname) &&
      url.search === currentUrl.search
    ) {
      if (url.hash) {
        findHashTarget(url)?.scrollIntoView();
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      if (push && url.href !== window.location.href) {
        history.pushState({ url: url.href }, "", url.href);
      }
      currentUrl = url;
      return;
    }

    let html;
    try {
      html = await fetchPageHtml(url);
    } catch {
      if (thisNavigation === latestNavigation) window.location.assign(url.href);
      return;
    }
    if (thisNavigation !== latestNavigation) return;

    // Transforma o texto HTML em um documento separado, fora da tela.
    const parser = new DOMParser();
    const nextDoc = parser.parseFromString(html, "text/html");
    const nextMain = nextDoc.querySelector("main#content");
    const currentMain = document.querySelector("main#content");
    if (!nextMain || !currentMain) {
      window.location.assign(url.href);
      return;
    }

    const nextTitle = nextDoc.title;
    const nextI18nTitle = nextDoc.body?.dataset?.i18nTitle;

    const updateDOM = () => {
      const fragment = document.createDocumentFragment();
      for (const child of [...nextMain.childNodes]) {
        fragment.append(document.importNode(child, true));
      }
      currentMain.replaceChildren(fragment);

      document.title = nextTitle;
      if (nextI18nTitle) {
        document.body.dataset.i18nTitle = nextI18nTitle;
      } else {
        delete document.body.dataset.i18nTitle;
      }

      syncHeadMeta(nextDoc);
      updateNavCurrent(url.pathname);

      const siteNav = document.querySelector("site-nav");
      if (siteNav && typeof siteNav.close === "function") {
        siteNav.close();
      }

      // Traduz antes de mostrar, para o texto não piscar em português.
      refreshI18n(currentMain, nextTitle);

      // pushState muda o endereço sem recarregar. No botão Voltar (push: false)
      // o navegador já mudou o endereço, então não repetimos.
      if (push) {
        history.pushState({ url: url.href }, "", url.href);
      }
      currentUrl = url;

      const hashTarget = findHashTarget(url);
      if (hashTarget) {
        hashTarget.scrollIntoView();
      } else if (push || url.hash) {
        window.scrollTo({ top: 0, behavior: "instant" });
      }

      if (onNavigate) onNavigate(currentMain);
    };

    // Em um carregamento normal, o leitor de tela anuncia a página nova.
    // Aqui precisamos levar o foco até o conteúdo.
    const routeFocus = () => {
      const target = findHashTarget(url) || currentMain;
      target.focus({ preventScroll: true });
    };

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // View Transitions: o navegador anima da tela antiga para a nova. Onde não
    // há suporte, a troca acontece sem animação.
    if (document.startViewTransition && !reduceMotion) {
      const transition = document.startViewTransition(updateDOM);
      transition.finished.finally(routeFocus);
    } else {
      updateDOM();
      routeFocus();
    }
  }

  // Baixa a página quando o mouse ou o foco chega no link, antes do clique.
  const prefetch = (event) => {
    const anchor = event.target instanceof Element ? event.target.closest("a") : null;
    const url = getInternalUrl(anchor);
    if (!url) return;
    if (normalizePath(url.pathname) === normalizePath(window.location.pathname)) return;
    fetchPageHtml(url).catch(() => {});
  };

  // O "true" é necessário porque pointerenter não sobe até o document. Com ele,
  // recebemos o evento na descida (fase de captura).
  document.addEventListener("pointerenter", prefetch, true);
  document.addEventListener("focusin", prefetch, true);

  document.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0) return;
    // Respeita Ctrl, Cmd, Shift e Alt + clique: a pessoa quer abrir em nova aba,
    // nova janela ou baixar.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    const anchor = event.target instanceof Element ? event.target.closest("a") : null;
    const url = getInternalUrl(anchor);
    if (!url) return;

    event.preventDefault();
    navigate(url, { push: true });
  });

  // popstate: a pessoa usou os botões Voltar ou Avançar.
  window.addEventListener("popstate", () => {
    navigate(new URL(window.location.href), { push: false });
  });
}
