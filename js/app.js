import { DICT, LANGS } from "./i18n.js";

export const KEYS = {
  stars: "franglais_v1_stars",
  wrongbook: "franglais_v1_wrongbook",
  lang: "franglais_v1_lang",
  map: "franglais_v1_map",
  read: "franglais_v1_read",
  letters: "franglais_v1_letters",
  modernSeen: "franglais_v1_modern_seen",
};

const DOMAIN_FR = {
  religion: "Religion et Église",
  government: "Gouvernement et administration",
  law: "Loi et justice",
  culture: "Culture et arts",
  food: "Alimentation et cuisine",
  nobility: "Noblesse et hiérarchie",
  military: "Armée",
  economy: "Économie et commerce",
  occupation: "Métiers et professions",
};

let dataCache = null;
let regionsCache = null;

/* ---------------- language ---------------- */

export function getLang() {
  try {
    const v = localStorage.getItem(KEYS.lang);
    return LANGS.some((l) => l.code === v) ? v : "zh";
  } catch {
    return "zh";
  }
}

export function setLang(code) {
  try { localStorage.setItem(KEYS.lang, code); } catch { /* ignore */ }
}

export function t(key, vars = {}) {
  const lang = getLang();
  const dict = DICT[lang] || DICT.zh;
  let s = dict[key] ?? DICT.zh[key] ?? key;
  for (const [k, v] of Object.entries(vars)) {
    s = s.replaceAll(`{${k}}`, String(v));
  }
  return s;
}

/* ---------------- storage ---------------- */

export function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const val = JSON.parse(raw);
    return val ?? fallback;
  } catch {
    return fallback;
  }
}

export function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    toast(getLang() === "zh" ? "浏览器存储不可用，进度可能无法保存。" : getLang() === "fr" ? "Stockage indisponible : la progression pourrait ne pas être enregistrée." : "Storage unavailable: progress may not be saved.");
    return false;
  }
}

/* ---------------- stars ---------------- */

export function getStars() {
  const s = readJSON(KEYS.stars, {});
  return s && typeof s === "object" && !Array.isArray(s) ? s : {};
}

export function getStar(id) {
  return Number(getStars()[id] || 0);
}

export function bestStar(id, n) {
  const s = getStars();
  if ((Number(s[id]) || 0) < n) {
    s[id] = n;
    writeJSON(KEYS.stars, s);
  }
  updateStarsUI();
  return n;
}

export function totalStars() {
  return Object.values(getStars()).reduce((a, b) => a + (Number(b) || 0), 0);
}

export function updateStarsUI() {
  const el = document.getElementById("star-total");
  if (el) el.textContent = String(totalStars());
}

export function starsForMistakes(mistakes) {
  if (mistakes <= 1) return 3;
  if (mistakes <= 4) return 2;
  return 1;
}

export function unit1DoneCount() {
  return Object.keys(getStars()).filter((k) => k.startsWith("unit1:")).length;
}

export function unit1StarSum() {
  return Object.entries(getStars()).filter(([k]) => k.startsWith("unit1:")).reduce((a, [, v]) => a + (Number(v) || 0), 0);
}

export function unit2DoneCount() {
  return Object.keys(getStars()).filter((k) => k.startsWith("unit2:")).length;
}

export function unit2StarSum() {
  return Object.entries(getStars()).filter(([k]) => k.startsWith("unit2:")).reduce((a, [, v]) => a + (Number(v) || 0), 0);
}

/* ---------------- wrongbook ---------------- */

export function getWrongbook() {
  const arr = readJSON(KEYS.wrongbook, []);
  return Array.isArray(arr) ? arr : [];
}

export function addWrong(item) {
  const arr = getWrongbook();
  const now = Date.now();
  const i = arr.findIndex((x) => x.id === item.id);
  if (i >= 0) {
    arr[i] = { ...arr[i], ...item, ts: now };
  } else {
    arr.push({ ...item, ts: now });
  }
  writeJSON(KEYS.wrongbook, arr);
  updateWrongBadge();
}

export function removeWrong(id) {
  const arr = getWrongbook().filter((x) => x.id !== id);
  writeJSON(KEYS.wrongbook, arr);
  updateWrongBadge();
}

export function clearWrong() {
  writeJSON(KEYS.wrongbook, []);
  updateWrongBadge();
}

export function updateWrongBadge() {
  const n = getWrongbook().length;
  document.querySelectorAll("[data-wrong-count]").forEach((el) => {
    el.textContent = String(n);
    el.hidden = n === 0;
  });
}

/* ---------------- data ---------------- */

export async function loadData() {
  if (dataCache) return dataCache;
  const res = await fetch("data/franglais.json", { cache: "no-cache" });
  if (!res.ok) throw new Error(`franglais.json: ${res.status}`);
  dataCache = await res.json();
  return dataCache;
}

export async function loadRegions() {
  if (regionsCache) return regionsCache;
  const res = await fetch("data/regions.json", { cache: "no-cache" });
  if (!res.ok) throw new Error(`regions.json: ${res.status}`);
  regionsCache = await res.json();
  return regionsCache;
}

/* ---------------- chrome ---------------- */

const ICONS = {
  home: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
  learn: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5A2.5 2.5 0 0 1 4 20.5z" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>`,
  wrong: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h12a1 1 0 0 1 1 1v15l-7-4-7 4V5a1 1 0 0 1 1-1z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="m9.5 9.5 5 5m0-5-5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`,
  about: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 10.5V17m0-9.8v.2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
};

export function renderChrome(activeTab = "home") {
  const lang = getLang();
  document.documentElement.lang = lang === "zh" ? "zh-CN" : lang;
  const header = document.getElementById("site-header");
  if (header) {
    header.innerHTML = `
      <div class="topbar">
        <a class="brand" href="index.html" aria-label="FRANGLAIS">
          <span class="brand-mark" aria-hidden="true">F</span>
          <span class="brand-text">
            <span class="brand-name">FRANGLAIS</span>
          </span>
        </a>
        <div class="topbar-actions">
          <div class="lang-switch" role="group" aria-label="${escapeHtml(t("header.lang"))}">
            ${LANGS.map((l) => `<button type="button" class="lang-btn${l.code === lang ? " is-active" : ""}" data-lang="${l.code}" aria-pressed="${l.code === lang}" title="${escapeHtml(l.name)}">${escapeHtml(l.label)}</button>`).join("")}
          </div>
          <a class="star-pill" href="index.html#timeline" aria-label="${escapeHtml(t("header.starsAria"))}">
            <span class="star-ico" aria-hidden="true">★</span><span id="star-total">${totalStars()}</span>
          </a>
        </div>
      </div>`;
    header.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.dataset.lang === getLang()) return;
        setLang(btn.dataset.lang);
        window.location.reload();
      });
    });
  }

  const nav = document.getElementById("bottom-nav");
  if (nav) {
    const tabs = [
      { id: "home", href: "index.html", icon: ICONS.home, label: t("nav.home") },
      { id: "learn", href: "index.html#timeline", icon: ICONS.learn, label: t("nav.learn") },
      { id: "wrongbook", href: "wrongbook.html", icon: ICONS.wrong, label: t("nav.wrongbook") },
      { id: "about", href: "about.html", icon: ICONS.about, label: t("nav.about") },
    ];
    const n = getWrongbook().length;
    nav.setAttribute("aria-label", t("nav.aria"));
    nav.innerHTML = `
      <div class="bottom-nav-inner">
        ${tabs.map((tab) => {
          const active = activeTab === tab.id || (activeTab === "learn" && tab.id === "learn");
          const badge = tab.id === "wrongbook"
            ? `<span class="nav-badge" data-wrong-count ${n === 0 ? "hidden" : ""}>${n}</span>`
            : "";
          return `<a class="nav-item${active ? " is-active" : ""}" href="${tab.href}" ${active ? 'aria-current="page"' : ""}>
            <span class="nav-ico">${tab.icon}</span>
            <span class="nav-label">${escapeHtml(tab.label)}</span>${badge}
          </a>`;
        }).join("")}
      </div>`;
  }
}

export function setTitle(key, vars) {
  document.title = `FRANGLAIS · ${t(key, vars)}`;
}

export async function boot(tab) {
  renderChrome(tab || document.body.dataset.tab || "home");
  try {
    return await loadData();
  } catch (err) {
    console.error(err);
    const main = document.getElementById("main");
    if (main) {
      main.innerHTML = `<section class="panel error-panel"><h1>${escapeHtml(t("common.error"))}</h1><p>${escapeHtml(t("common.error"))}</p><button class="btn btn-primary" type="button" onclick="location.reload()">${escapeHtml(t("common.retry"))}</button></section>`;
    }
    throw err;
  }
}

/* ---------------- helpers ---------------- */

export function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function letterCount(word) {
  return [...String(word || "").replace(/[^A-Za-zÀ-ÖØ-öø-ÿ]/g, "")].length;
}

export function domainName(domain) {
  const lang = getLang();
  if (lang === "zh") return domain.name;
  if (lang === "en") return domain.nameEn || domain.name;
  return DOMAIN_FR[domain.id] || domain.nameEn || domain.name;
}

export function sourceLabel(source) {
  return t(`source.${source}`);
}

export function pickN(arr, n, exclude = []) {
  const ex = new Set(exclude);
  return shuffle(arr.filter((x) => !ex.has(x))).slice(0, n);
}

export function printStars(n) {
  return "★".repeat(n) + "☆".repeat(Math.max(0, 3 - n));
}

export function formatDate(ts) {
  try {
    return new Date(ts).toLocaleDateString(getLang() === "zh" ? "zh-CN" : getLang() === "fr" ? "fr-FR" : "en-GB", { month: "short", day: "numeric" });
  } catch {
    return "";
  }
}

/* ---------------- toast ---------------- */

let toastTimer = null;
export function toast(msg) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("is-show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("is-show"), 2400);
}

/* ---------------- bottom sheet ---------------- */

let sheetEl = null;
export function openSheet({ title = "", body = "", footer = "", onClose = null }) {
  closeSheet(true);
  sheetEl = document.createElement("div");
  sheetEl.className = "sheet-wrap";
  sheetEl.innerHTML = `
    <div class="sheet-backdrop" data-close="1"></div>
    <section class="sheet" role="dialog" aria-modal="true" aria-label="${escapeHtml(title || "Info")}">
      <div class="sheet-head">
        <h2 class="sheet-title">${escapeHtml(title)}</h2>
        <button class="sheet-close" type="button" data-close="1" aria-label="${escapeHtml(t("common.close"))}">×</button>
      </div>
      <div class="sheet-body">${body}</div>
      ${footer ? `<div class="sheet-foot">${footer}</div>` : ""}
    </section>`;
  document.body.appendChild(sheetEl);
  document.body.classList.add("sheet-open");
  sheetEl.querySelectorAll("[data-close]").forEach((el) => el.addEventListener("click", () => closeSheet()));
  document.addEventListener("keydown", escClose);
  sheetEl._onClose = onClose;
  requestAnimationFrame(() => sheetEl.classList.add("is-open"));
  return sheetEl;
}

export function closeSheet(silent = false) {
  if (!sheetEl) return;
  const node = sheetEl;
  const cb = node._onClose;
  sheetEl = null;
  document.removeEventListener("keydown", escClose);
  document.body.classList.remove("sheet-open");
  node.classList.remove("is-open");
  setTimeout(() => node.remove(), 220);
  if (!silent && typeof cb === "function") cb();
}

function escClose(e) {
  if (e.key === "Escape") closeSheet();
}

/* ---------------- speech ---------------- */

export function speak(text, lang = "fr") {
  if (!text) return;
  if (!("speechSynthesis" in window)) {
    toast(t("modern.speakUnsupported"));
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang === "fr" ? "fr-FR" : lang === "en" ? "en-GB" : "zh-CN";
    u.rate = 0.92;
    const voices = window.speechSynthesis.getVoices?.() || [];
    const match = voices.find((v) => (v.lang || "").toLowerCase().startsWith(lang === "fr" ? "fr" : lang === "en" ? "en" : "zh"));
    if (match) u.voice = match;
    u.onerror = () => toast(t("modern.speakUnsupported"));
    window.speechSynthesis.speak(u);
  } catch {
    toast(t("modern.speakUnsupported"));
  }
}

export function cleanSpeak(text, lang) {
  let s = String(text || "").split(/[、/,;（(]/)[0].trim();
  if (lang === "en") s = s.replace(/^(le|la|les|l')\s*/i, "");
  return s.trim();
}

/* ---------------- small DOM ---------------- */

export function setMain(html) {
  const main = document.getElementById("main");
  if (main) main.innerHTML = html;
  return main;
}

export function scrollTop() {
  window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
}
