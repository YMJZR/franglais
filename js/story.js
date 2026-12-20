import {
  boot, t, escapeHtml, openSheet, readJSON, writeJSON, KEYS, setMain,
} from "./app.js";
import { openLetter, chapterComplete, isLetterSeen, letterMeta } from "./letters.js";

const data = await boot("learn");
const id = document.body.dataset.story || "n1";
const idx = Number(id.replace("n", "")) - 1;
const n = data.narratives.find((x) => x.id === id) || data.narratives[idx];
if (!n) throw new Error("Narrative not found");

document.title = `FRANGLAIS · ${n.title}`;

const readMap = readJSON(KEYS.read, {});
if (!readMap[id]) {
  readMap[id] = true;
  writeJSON(KEYS.read, readMap);
}

function escapeRegExp(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function highlight(text, keywords) {
  const list = (keywords || []).filter((k) => k && k.word);
  if (!list.length) return escapeHtml(text);
  const byLower = new Map(list.map((k) => [k.word.toLowerCase(), k]));
  const words = [...byLower.keys()].sort((a, b) => b.length - a.length).map(escapeRegExp);
  const re = new RegExp(`(${words.join("|")})`, "gi");
  let out = "";
  let last = 0;
  let m;
  while ((m = re.exec(text)) !== null) {
    if (!m[0]) { re.lastIndex++; continue; }
    out += escapeHtml(text.slice(last, m.index));
    const key = byLower.get(m[0].toLowerCase())?.word || m[0];
    out += `<button type="button" class="kw" data-kw="${escapeHtml(key)}">${escapeHtml(m[0])}</button>`;
    last = m.index + m[0].length;
  }
  out += escapeHtml(text.slice(last));
  return out;
}

const activities = {
  n1: [
    { href: "unit1.html", icon: "Aa", cls: "act-1", title: "home.cardUnit1", desc: "story.activityUnit1Desc" },
    { href: "unit2.html", icon: "re-", cls: "act-2", title: "home.cardUnit2", desc: "story.activityUnit2Desc" },
  ],
  n2: [
    { href: "faux-amis.html", icon: "≠", cls: "act-3", title: "home.cardFaux", desc: "story.activityFauxDesc" },
  ],
  n3: [
    { href: "modern.html", icon: "⇄", cls: "act-4", title: "home.cardModern", desc: "story.activityModernDesc" },
  ],
}[id] || [];

const prev = idx > 0 ? `story-${idx}.html` : null;
const next = idx < data.narratives.length - 1 ? `story-${idx + 2}.html` : null;

setMain(`
  <div class="story-head">
    <p class="eyebrow">${escapeHtml(t("story.eyebrow", { n: idx + 1 }))}</p>
    <h1>${escapeHtml(n.title)}</h1>
    ${n.subtitle ? `<p class="story-subtitle">${escapeHtml(n.subtitle)}</p>` : ""}
    <div class="story-meta">
      <span class="pill red">${escapeHtml(n.stage)}</span>
      <span class="pill blue">${escapeHtml(n.year)}</span>
      <span class="pill green">${escapeHtml(t("story.read"))}</span>
    </div>
  </div>

  <article class="story-card">
    <div class="story-text" id="story-text">
      ${n.text.split(/\n+/).map((p) => `<p>${highlight(p, n.keywords)}</p>`).join("")}
    </div>
    <div class="story-hint"><span aria-hidden="true">☞</span>${escapeHtml(t("story.keywordsHint"))}</div>
  </article>

  <section class="section activity-section" aria-labelledby="act-title">
    <div class="section-head">
      <div>
        <h2 id="act-title">${escapeHtml(t("story.activityTitle"))}</h2>
        <p class="section-sub">${escapeHtml(t("story.activityHint"))}</p>
      </div>
    </div>
    <div class="activity-list">
      ${activities.map((a) => `
        <a class="activity-card ${a.cls}" href="${a.href}">
          <span class="activity-ico" aria-hidden="true">${escapeHtml(a.icon)}</span>
          <span class="activity-body">
            <strong>${escapeHtml(t(a.title))}</strong>
            <small>${escapeHtml(t(a.desc))}</small>
          </span>
          <span class="activity-go" aria-hidden="true">→</span>
        </a>`).join("")}
    </div>
  </section>

  <div id="letter-entry-slot"></div>

  <div class="story-nav">
    ${prev ? `<a class="btn btn-soft btn-sm" href="${prev}">← ${escapeHtml(t("story.prev"))}</a>` : `<span></span>`}
    ${next ? `<a class="btn btn-soft btn-sm" href="${next}">${escapeHtml(t("story.next"))} →</a>` : `<span></span>`}
  </div>
  <div class="mt-8">
    <a class="btn btn-ghost btn-block" href="index.html">${escapeHtml(t("story.backHome"))}</a>
  </div>
`);

function renderLetterEntry() {
  const slot = document.getElementById("letter-entry-slot");
  const lm = letterMeta(id);
  if (!slot || !lm) return;
  const state = chapterComplete(id) ? (isLetterSeen(id) ? "seen" : "new") : "locked";
  const sub = state === "locked" ? t("letter.storyLocked") : state === "new" ? t("letter.storyNew") : t("letter.storySeen");
  slot.innerHTML = `
    <section class="section letter-entry-section" aria-labelledby="letter-entry-title">
      <div class="section-head">
        <div>
          <h2 id="letter-entry-title">${escapeHtml(t("letter.archiveTitle"))}</h2>
          <p class="section-sub">${escapeHtml(sub)}</p>
        </div>
      </div>
      <button type="button" class="letter-entry ${state}" data-open-letter="${escapeHtml(id)}" ${state === "locked" ? "disabled" : ""}>
        <span class="letter-entry-seal ${escapeHtml(lm.tone)}" aria-hidden="true">${state === "locked" ? "?" : escapeHtml(lm.seal)}</span>
        <span class="letter-entry-body">
          <strong>${escapeHtml(state === "locked" ? t("letter.storyLockedTitle") : lm.title)}</strong>
          <small>${escapeHtml(state === "locked" ? t("letter.lockedShort") : lm.subtitle)}</small>
        </span>
        <span class="letter-entry-go" aria-hidden="true">${state === "locked" ? "…" : "→"}</span>
      </button>
    </section>`;
}
renderLetterEntry();

document.getElementById("main").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-open-letter]");
  if (!btn || btn.disabled) return;
  openLetter(btn.dataset.openLetter, { onClose: renderLetterEntry });
});

document.getElementById("story-text")?.addEventListener("click", (e) => {
  const btn = e.target.closest(".kw");
  if (!btn) return;
  const key = btn.dataset.kw;
  const kw = (n.keywords || []).find((k) => k.word === key);
  if (!kw) return;
  const body = `
    <div class="kw-card">
      <div class="kw-row"><span class="k">${escapeHtml(t("story.kwEn"))}</span><span class="v">${escapeHtml(kw.en || kw.word)}</span></div>
      <div class="kw-row"><span class="k">${escapeHtml(t("story.kwFr"))}</span><span class="v">${escapeHtml(kw.fr || "")}</span></div>
      ${kw.note ? `<div class="kw-note">${escapeHtml(kw.note)}</div>` : ""}
    </div>`;
  openSheet({ title: t("story.kwTitle"), body });
});
