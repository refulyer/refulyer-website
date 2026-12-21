// Troca o idioma do site entre português e inglês, sem recarregar a página.
// (i18n = "internationalization": i, 18 letras, n.)
//
// O português já vem no HTML. O inglês vem de assets/i18n/en.json. A ligação
// entre os dois é feita por atributos no HTML:
//   data-i18n="nav.home"                      troca o texto
//   data-i18n-html="faq.a1"                   troca o HTML interno
//   data-i18n-attr="menu-label:nav.menu"      troca um atributo
//   data-i18n-count="3"                       número para singular ou plural
//
// Uma chave que não existe no en.json continua em português.
import i18next from "./lib/i18next.js";

const STORAGE_KEY = "refulyer_lang";
const DEFAULT_LANG = "pt-BR";

// Guardam o texto em português antes da tradução, para podermos voltar.
// WeakMap é um mapa que não segura seus itens na memória: quando o elemento
// sai da página, o registro dele pode ser descartado.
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

// O localStorage pode estar bloqueado (navegação privada, por exemplo).
// Nesse caso o site funciona igual, só não lembra a escolha.
function saveLang(lang) {
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {}
}

// "menu-label:nav.menu;nav-label:nav.aria_label" vira uma lista de pares
// { attr, key }.
function parseAttrPairs(el) {
  return el.dataset.i18nAttr.split(";").map((pair) => {
    const [attr, key] = pair.split(":");
    return { attr: attr.trim(), key: key.trim() };
  });
}

// Ordem de prioridade: ?lang= no endereço, última escolha salva, português.
function getInitialLang() {
  const params = new URLSearchParams(window.location.search);
  const fromQuery = normalizeLang(params.get("lang"));
  if (fromQuery) {
    saveLang(fromQuery);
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
    for (const { attr } of parseAttrPairs(el)) {
      saved[attr] = el.getAttribute(attr);
    }
    originalAttrs.set(el, saved);
  });
}

// O "count" escolhe entre photos_count_one e photos_count_other no en.json.
// Devolve null quando não há tradução.
function translateKey(key, el) {
  const options = {};
  if (el.dataset.i18nCount !== undefined) {
    options.count = Number(el.dataset.i18nCount);
  }
  return i18next.exists(key, options) ? i18next.t(key, options) : null;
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
    const translation = translateKey(el.dataset.i18n, el);
    if (translation !== null) el.textContent = translation;
  });

  root.querySelectorAll("[data-i18n-html]").forEach((el) => {
    if (isDefault) {
      if (originalHtml.has(el)) el.innerHTML = originalHtml.get(el);
      return;
    }
    const translation = translateKey(el.dataset.i18nHtml, el);
    if (translation !== null) el.innerHTML = translation;
  });

  root.querySelectorAll("[data-i18n-attr]").forEach((el) => {
    const saved = originalAttrs.get(el) || {};
    for (const { attr, key } of parseAttrPairs(el)) {
      if (isDefault) {
        if (saved[attr] === null || saved[attr] === undefined) {
          el.removeAttribute(attr);
        } else {
          el.setAttribute(attr, saved[attr]);
        }
      } else {
        const translation = translateKey(key, el);
        if (translation !== null) el.setAttribute(attr, translation);
      }
    }
  });

  document.querySelectorAll(".lang-switch__btn").forEach((btn) => {
    const active = normalizeLang(btn.dataset.lang) === lang;
    btn.setAttribute("aria-pressed", String(active));
  });
}

// Chamado pelo router.js depois de trocar o conteúdo: os elementos são novos e
// ainda não foram guardados nem traduzidos.
export function refreshI18n(root = document, rawTitle) {
  snapshotOriginals(root, rawTitle);
  if (i18nReady) {
    applyTranslations(currentLang, root);
  }
}

async function setLanguage(lang) {
  const next = normalizeLang(lang) || DEFAULT_LANG;
  saveLang(next);
  await i18next.changeLanguage(next);
  applyTranslations(next);
}

export async function setupI18n() {
  snapshotOriginals();

  let enBundle = {};
  try {
    // import.meta.url é o endereço deste arquivo. O caminho parte dele, e não
    // da página aberta.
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
    // O i18next trocaria caracteres como "&" por códigos HTML. Não precisamos:
    // as traduções são escritas por nós, não por visitantes.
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
