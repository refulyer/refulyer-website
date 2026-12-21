---
layout: null
---
{%- assign asset_v = site.time | date: '%s' %}
import { refreshI18n } from "./i18n.js?v={{ asset_v }}";

const pageCache = new Map();
const SKIP_EXTENSIONS = /\.(pdf|jpe?g|png|webp|gif|svg|ico|zip|xml|json|txt|mp4|mp3)$/i;

function normalizePath(pathname) {
  if (!pathname || pathname === "/") return "/";
  return pathname.endsWith("/") ? pathname : `${pathname}/`;
}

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
  let navSeq = 0;
  let currentUrl = new URL(window.location.href);

  async function navigate(url, { push = true } = {}) {
    const seq = ++navSeq;

    // Same path + search: just handle hash scroll without fetching
    if (
      normalizePath(url.pathname) === normalizePath(currentUrl.pathname) &&
      url.search === currentUrl.search
    ) {
      if (url.hash) {
        const el = document.getElementById(url.hash.slice(1));
        if (el) el.scrollIntoView();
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
      window.location.assign(url.href);
      return;
    }
    if (seq !== navSeq) return;

    const parser = new DOMParser();
    const nextDoc = parser.parseFromString(html, "text/html");
    const nextMain = nextDoc.querySelector("main#content");
    const curMain = document.querySelector("main#content");
    if (!nextMain || !curMain) {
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
      curMain.replaceChildren(fragment);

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

      refreshI18n(curMain, nextTitle);

      if (push) {
        history.pushState({ url: url.href }, "", url.href);
      }
      currentUrl = url;

      if (url.hash) {
        const target = document.getElementById(url.hash.slice(1));
        if (target) {
          target.scrollIntoView();
        } else {
          window.scrollTo({ top: 0, behavior: "instant" });
        }
      } else if (push) {
        window.scrollTo({ top: 0, behavior: "instant" });
      }

      if (onNavigate) onNavigate(curMain);
    };

    const routeFocus = () => {
      const target = (url.hash && document.getElementById(url.hash.slice(1))) || curMain;
      target?.focus({ preventScroll: true });
    };

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (document.startViewTransition && !reduceMotion) {
      const transition = document.startViewTransition(updateDOM);
      transition.finished.finally(routeFocus);
    } else {
      updateDOM();
      routeFocus();
    }
  }

  // Prefetch internal links on hover/focus so navigation feels instant.
  const prefetch = (event) => {
    const anchor = event.target instanceof Element ? event.target.closest("a") : null;
    const url = getInternalUrl(anchor);
    if (!url) return;
    if (normalizePath(url.pathname) === normalizePath(window.location.pathname)) return;
    fetchPageHtml(url).catch(() => {});
  };

  document.addEventListener("pointerenter", prefetch, true);
  document.addEventListener("focusin", prefetch, true);

  document.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    const anchor = event.target instanceof Element ? event.target.closest("a") : null;
    const url = getInternalUrl(anchor);
    if (!url) return;

    event.preventDefault();
    navigate(url, { push: true });
  });

  window.addEventListener("popstate", () => {
    navigate(new URL(window.location.href), { push: false });
  });
}
