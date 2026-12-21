import i18next from "./lib/i18next.js";

const STORAGE_KEY = "refulyer_lang";
const DEFAULT_LANG = "pt-BR";

const originalText = new WeakMap();
const originalHtml = new WeakMap();
const originalAttrs = new WeakMap();
let originalTitle = "";
let currentLang = DEFAULT_LANG;
let i18nReady = false;

function normalizeLang(value) {
  if (!value) return null;
  const lower = String(value).trim().toLowerCase();
  if (lower === "en" || lower.startsWith("en-")) return "en";
  if (lower === "pt" || lower.startsWith("pt-")) return "pt-BR";
  return null;
}

function getInitialLang() {
  const params = new URLSearchParams(window.location.search);
  const fromQuery = normalizeLang(params.get("lang"));
  if (fromQuery) {
    try {
      localStorage.setItem(STORAGE_KEY, fromQuery);
    } catch {}
    return fromQuery;
  }
  try {
    const saved = normalizeLang(localStorage.getItem(STORAGE_KEY));
    if (saved) return saved;
  } catch {}
  return DEFAULT_LANG;
}

function snapshotOriginals(root = document, nextTitle) {
  if (typeof nextTitle === "string") {
    originalTitle = nextTitle;
  } else if (!originalTitle) {
    originalTitle = document.title;
  }

  root.querySelectorAll("[data-i18n]").forEach((el) => {
    if (!originalText.has(el)) originalText.set(el, el.textContent);
  });

  root.querySelectorAll("[data-i18n-html]").forEach((el) => {
    if (!originalHtml.has(el)) originalHtml.set(el, el.innerHTML);
  });

  root.querySelectorAll("[data-i18n-attr]").forEach((el) => {
    if (originalAttrs.has(el)) return;
    const saved = {};
    for (const pair of el.dataset.i18nAttr.split(";")) {
      const [attr] = pair.split(":");
      if (attr) saved[attr.trim()] = el.getAttribute(attr.trim());
    }
    originalAttrs.set(el, saved);
  });
}

function translateKey(key, el) {
  const opts = {};
  if (el?.dataset.i18nCount !== undefined) {
    opts.count = Number(el.dataset.i18nCount);
  }
  return i18next.t(key, opts);
}

function applyTranslations(lang, root = document) {
  currentLang = lang;
  const isDefault = lang === DEFAULT_LANG;
  document.documentElement.lang = lang;

  const titleKey = document.body.dataset.i18nTitle;
  if (isDefault) {
    document.title = originalTitle;
  } else if (titleKey && i18next.exists(titleKey)) {
    document.title = i18next.t(titleKey);
  }

  root.querySelectorAll("[data-i18n]").forEach((el) => {
    if (isDefault) {
      if (originalText.has(el)) el.textContent = originalText.get(el);
      return;
    }
    const key = el.dataset.i18n;
    if (i18next.exists(key)) {
      el.textContent = translateKey(key, el);
    }
  });

  root.querySelectorAll("[data-i18n-html]").forEach((el) => {
    if (isDefault) {
      if (originalHtml.has(el)) el.innerHTML = originalHtml.get(el);
      return;
    }
    const key = el.dataset.i18nHtml;
    if (i18next.exists(key)) {
      el.innerHTML = translateKey(key, el);
    }
  });

  root.querySelectorAll("[data-i18n-attr]").forEach((el) => {
    const saved = originalAttrs.get(el) || {};
    for (const pair of el.dataset.i18nAttr.split(";")) {
      const [rawAttr, rawKey] = pair.split(":");
      const attr = rawAttr?.trim();
      const key = rawKey?.trim();
      if (!attr || !key) continue;
      if (isDefault) {
        if (saved[attr] === null || saved[attr] === undefined) {
          el.removeAttribute(attr);
        } else {
          el.setAttribute(attr, saved[attr]);
        }
      } else if (i18next.exists(key)) {
        el.setAttribute(attr, translateKey(key, el));
      }
    }
  });

  document.querySelectorAll(".lang-switch__btn").forEach((btn) => {
    const active = normalizeLang(btn.dataset.lang) === lang;
    btn.setAttribute("aria-pressed", String(active));
  });
}

export function refreshI18n(root = document, rawTitle) {
  snapshotOriginals(root, rawTitle);
  if (i18nReady) {
    applyTranslations(currentLang, root);
  }
}

async function setLanguage(lang) {
  const next = normalizeLang(lang) || DEFAULT_LANG;
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {}
  await i18next.changeLanguage(next);
  applyTranslations(next);
}

export async function setupI18n() {
  snapshotOriginals();

  let enBundle = {};
  try {
    const url = new URL("../i18n/en.json", import.meta.url);
    const response = await fetch(url);
    if (response.ok) enBundle = await response.json();
  } catch (err) {
    console.warn("i18n: failed to load en.json", err);
  }

  const initialLang = getInitialLang();

  await i18next.init({
    lng: initialLang,
    fallbackLng: DEFAULT_LANG,
    interpolation: { escapeValue: false },
    resources: {
      en: { translation: enBundle },
      "pt-BR": { translation: {} },
    },
  });

  document.querySelectorAll(".lang-switch__btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      setLanguage(btn.dataset.lang);
    });
  });

  i18nReady = true;
  applyTranslations(initialLang);
}
