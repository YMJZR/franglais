import {
  boot, loadRegions, t, escapeHtml, openSheet, readJSON, writeJSON, KEYS,
  getStars, getStar, getLang, setTitle,
} from "./app.js";
import { modernMapSVG, historyMapSVG, REGION_ORDER } from "./map.js";
import { chapterComplete } from "./letters.js";

const data = await boot("home");
const regionsData = await loadRegions();
const regions = regionsData.regions || [];
setTitle("nav.home");

let mapState = readJSON(KEYS.map, { view: "modern", year: "1066_pre" });
if (!mapState || !["modern", "history"].includes(mapState.view)) mapState = { view: "modern", year: "1066_pre" };
if (!["1066_pre", "1066_post", "1337", "1453"].includes(mapState.year)) mapState.year = "1066_pre";

const YEARS = [
  { id: "1066_pre", key: "home.yearPre" },
  { id: "1066_post", key: "home.yearPost" },
  { id: "1337", key: "home.year1337" },
  { id: "1453", key: "home.year1453" },
];

const main = document.getElementById("main");
main.innerHTML = `
  <section class="hero" aria-labelledby="hero-title">
    <div class="tricolore" aria-hidden="true"><i></i><i></i><i></i></div>
    <p class="eyebrow">${escapeHtml(t("home.eyebrow"))}</p>
    <h1 id="hero-title">${escapeHtml(t("home.title"))}</h1>
    <p>${escapeHtml(t("home.subtitle"))}</p>
    <div class="btn-row">
      <a class="btn btn-primary" href="story-1.html">${escapeHtml(t("home.ctaStory"))}</a>
      <a class="btn btn-ghost" href="#timeline">${escapeHtml(t("home.ctaLearn"))}</a>
    </div>
  </section>

  <section class="section" id="map" aria-labelledby="map-title">
    <div class="section-head">
      <div>
        <h2 id="map-title">${escapeHtml(t("home.mapTitle"))}</h2>
        <p class="section-sub">${escapeHtml(t("home.mapHint"))}</p>
      </div>
    </div>
    <div class="panel map-card">
      <div class="seg" role="tablist" aria-label="${escapeHtml(t("home.mapTitle"))}">
        <button type="button" role="tab" data-view="modern" class="${mapState.view === "modern" ? "is-active" : ""}" aria-selected="${mapState.view === "modern"}">${escapeHtml(t("home.modern"))}</button>
        <button type="button" role="tab" data-view="history" class="${mapState.view === "history" ? "is-active" : ""}" aria-selected="${mapState.view === "history"}">${escapeHtml(t("home.history"))}</button>
      </div>
      <div id="map-stage" class="map-stage"></div>
    </div>
  </section>

  <section class="section" id="timeline" aria-labelledby="tl-title">
    <div class="section-head">
      <div>
        <h2 id="tl-title">${escapeHtml(t("home.timelineTitle"))}</h2>
        <p class="section-sub">${escapeHtml(t("home.timelineHint"))}</p>
      </div>
    </div>
    <div class="timeline" id="timeline-list"></div>
  </section>

  <p class="footnote">${escapeHtml(t("home.footnote"))}</p>
`;

const mapStage = document.getElementById("map-stage");

function renderMap() {
  document.querySelectorAll(".seg [data-view]").forEach((b) => {
    const on = b.dataset.view === mapState.view;
    b.classList.toggle("is-active", on);
    b.setAttribute("aria-selected", String(on));
  });
  const lang = getLang();
  if (mapState.view === "modern") {
    const ordered = REGION_ORDER.map((id) => regions.find((r) => r.id === id)).filter(Boolean);
    mapStage.innerHTML = `
      ${modernMapSVG(regions, lang)}
      <div class="map-legend">
        <span class="legend-item">${escapeHtml(t("home.mapSourceNote"))}</span>
      </div>
      <div class="region-strip" id="region-strip" aria-label="${escapeHtml(t("home.franceLabel"))}">
        ${ordered.map((r) => `<button type="button" data-region="${escapeHtml(r.id)}">${escapeHtml(lang === "zh" ? r.name_cn : r.name_fr)}</button>`).join("")}
      </div>`;
  } else {
    const year = mapState.year;
    const noteKey = year === "1066_pre" ? "home.notePre" : year === "1066_post" ? "home.notePost" : year === "1337" ? "home.note1337" : "home.note1453";
    mapStage.innerHTML = `
      <div class="year-chips" role="group" aria-label="${escapeHtml(t("home.history"))}">
        ${YEARS.map((y) => `<button type="button" class="chip${year === y.id ? " is-active" : ""}" data-year="${y.id}" aria-pressed="${year === y.id}">${escapeHtml(t(y.key))}</button>`).join("")}
      </div>
      <input type="range" class="year-range" id="year-range" min="0" max="${YEARS.length - 1}" step="1" value="${Math.max(0, YEARS.findIndex((y) => y.id === year))}" aria-label="${escapeHtml(t("home.history"))}">
      ${historyMapSVG(year, lang)}
      <div class="map-note" id="map-note">${escapeHtml(t(noteKey))}</div>
      <div class="map-legend">${legendFor(year)}</div>
      <div class="map-legend"><span class="legend-item">${escapeHtml(t("home.historyApprox"))}</span></div>
      <div class="map-hint-row">
        <button type="button" class="chip" data-fief="normandy">${escapeHtml(t("home.tapNormandy"))}</button>
        <button type="button" class="chip" data-fief="alsace">${escapeHtml(t("home.tapAlsace"))}</button>
      </div>`;
  }
}

function legendFor(year) {
  const dot = (color) => `<span class="legend-dot" style="background:${color}"></span>`;
  const items = [];
  if (year === "1066_pre") {
    items.push(`${dot("#1D3557")}${escapeHtml(t("home.legendEngland"))}`);
    items.push(`${dot("#4F77A8")}${escapeHtml(t("home.legendNormandy"))}`);
    items.push(`${dot("#E9DFCB")}${escapeHtml(t("home.legendFrance"))}`);
    items.push(`${dot("#A8A8A8")}${escapeHtml(t("home.legendHRE"))}`);
  } else if (year === "1066_post") {
    items.push(`${dot("#1D3557")}${escapeHtml(t("home.legendEngland"))} + ${escapeHtml(t("home.legendNormandy"))}`);
    items.push(`${dot("#E9DFCB")}${escapeHtml(t("home.legendFrance"))}`);
    items.push(`${dot("#A8A8A8")}${escapeHtml(t("home.legendHRE"))}`);
  } else if (year === "1337") {
    items.push(`${dot("#6E93BD")}${escapeHtml(t("home.legendEnglandHeld"))}`);
    items.push(`${dot("#E9DFCB")}${escapeHtml(t("home.legendFrance"))}`);
    items.push(`${dot("#A8A8A8")}${escapeHtml(t("home.legendHRE"))}`);
  } else {
    items.push(`${dot("#1D3557")}${getLang() === "zh" ? "加莱" : "Calais"}`);
    items.push(`${dot("#E9DFCB")}${escapeHtml(t("home.legendFrance"))}`);
    items.push(`${dot("#A8A8A8")}${escapeHtml(t("home.legendHRE"))}`);
  }
  return items.map((x) => `<span class="legend-item">${x}</span>`).join("");
}

function saveMap() { writeJSON(KEYS.map, mapState); }

function openRegion(id) {
  const r = regions.find((x) => x.id === id);
  if (!r) return;
  const lang = getLang();
  const highlights = (r.highlights || []).map((h) => `
    <li>
      <span>
        <span class="hl-cn">${escapeHtml(h.cn)}</span>
        <span class="hl-fr"> ${escapeHtml(h.fr)}</span>
        ${h.note ? `<div class="small muted">${escapeHtml(h.note)}</div>` : ""}
      </span>
    </li>`).join("");
  const body = `
    <div class="region-sheet-head">
      <div class="region-badge" aria-hidden="true">FR</div>
      <div>
        <div class="region-title-fr">${escapeHtml(r.name_fr)}</div>
        <div class="region-title-cn">${escapeHtml(r.name_cn)} · ${escapeHtml(r.capital_cn)}</div>
        <p class="region-meta">${escapeHtml(t("region.capital"))}：${escapeHtml(r.capital_fr)}（${escapeHtml(r.capital_cn)}）</p>
      </div>
    </div>
    ${r.image ? `<figure class="region-photo"><img src="${escapeHtml(r.image)}" alt="${escapeHtml(lang === "zh" ? r.name_cn : r.name_fr)}" loading="lazy"><figcaption>${escapeHtml(r.image_desc || r.name_cn)} · ${escapeHtml(t("region.photoCredit"))}${r.imageCredit ? ` · ${escapeHtml(r.imageCredit.replace(/^Wikimedia Commons\s*·\s*/, ""))}` : ""}</figcaption></figure>` : ""}
    <ul class="region-highlights">${highlights}</ul>`;
  openSheet({ title: lang === "zh" ? r.name_cn : r.name_fr, body });
}

function openNormandy() {
  openSheet({
    title: t("home.normandyTitle"),
    body: `<p class="small" style="font-size:13.5px;line-height:1.75">${escapeHtml(t("home.normandyBody"))}</p>`,
  });
}
function openAlsace() {
  openSheet({
    title: t("home.alsaceTitle"),
    body: `<p class="small" style="font-size:13.5px;line-height:1.75">${escapeHtml(t("home.alsaceBody"))}</p>`,
  });
}
function openUK() {
  openSheet({
    title: t("home.ukInfoTitle"),
    body: `<p class="small" style="font-size:13.5px;line-height:1.75">${escapeHtml(t("home.ukInfoBody"))}</p>`,
  });
}

document.querySelectorAll(".seg [data-view]").forEach((btn) => {
  btn.addEventListener("click", () => {
    mapState.view = btn.dataset.view;
    saveMap();
    renderMap();
  });
});

function handleMapActivate(target) {
  const fief = target.closest("[data-fief]");
  if (fief) {
    if (fief.dataset.fief === "normandy") openNormandy();
    if (fief.dataset.fief === "alsace") openAlsace();
    return;
  }
  if (mapState.view === "history") {
    const region = target.closest("[data-region]");
    void region;
    return;
  }
  const uk = target.closest("[data-uk]");
  if (uk) { openUK(); return; }
  const region = target.closest("[data-region]");
  if (region) openRegion(region.dataset.region);
}

mapStage.addEventListener("click", (e) => {
  const yearBtn = e.target.closest("[data-year]");
  if (yearBtn) {
    mapState.year = yearBtn.dataset.year;
    saveMap();
    renderMap();
    return;
  }
  handleMapActivate(e.target);
});

mapStage.addEventListener("keydown", (e) => {
  if (e.key !== "Enter" && e.key !== " ") return;
  if (e.target.closest("[data-region], [data-fief], [data-uk]")) {
    e.preventDefault();
    handleMapActivate(e.target);
  }
});

mapStage.addEventListener("change", (e) => {
  if (e.target && e.target.id === "year-range") {
    const y = YEARS[Number(e.target.value)];
    if (y) {
      mapState.year = y.id;
      saveMap();
      renderMap();
    }
  }
});

renderMap();

/* ---------------- timeline (entry to narratives → learning) ---------------- */

function sumKeys(prefix) {
  const s = getStars();
  const entries = Object.entries(s).filter(([k]) => k.startsWith(prefix));
  return { done: entries.length, stars: entries.reduce((a, [, v]) => a + (Number(v) || 0), 0) };
}

const u1 = sumKeys("unit1:");
const u2 = sumKeys("unit2:");
const fx = sumKeys("faux:");
const md = sumKeys("modern:");

const nodes = [
  {
    n: "01", cls: "tl-1", href: "story-1.html",
    title: "home.node1Title", sub: "home.node1Sub",
    done: u1.done + u2.done, total: 9 + 21, stars: u1.stars + u2.stars,
    activities: [t("home.cardUnit1"), t("home.cardUnit2")],
  },
  {
    n: "02", cls: "tl-2", href: "story-2.html",
    title: "home.node2Title", sub: "home.node2Sub",
    done: fx.done, total: 8, stars: fx.stars,
    activities: [t("home.cardFaux")],
  },
  {
    n: "03", cls: "tl-3", href: "story-3.html",
    title: "home.node3Title", sub: "home.node3Sub",
    done: md.done, total: 8, stars: md.stars,
    activities: [t("home.cardModern")],
  },
];
document.getElementById("timeline-list").innerHTML = nodes.map((node) => {
  const letterOn = chapterComplete("n" + Number(node.n));
  return `
  <div class="tl-item ${node.cls}">
    <div class="tl-num" aria-hidden="true">${node.n}</div>
    <a class="tl-card" href="${node.href}">
      <h3>${escapeHtml(t(node.title))}</h3>
      <p>${escapeHtml(t(node.sub))}</p>
      <div class="tl-activities">${node.activities.map((a) => `<span class="pill">${escapeHtml(a)}</span>`).join("")}${letterOn ? `<span class="pill gold">✉ ${escapeHtml(t("letter.pill"))}</span>` : ""}</div>
      <div class="tl-foot">
        <span class="tl-stars">${escapeHtml(t("home.nodeStars"))} · ${node.done}/${node.total} · ${node.stars}★</span>
        <span class="tl-go">${escapeHtml(t("home.nodeRead"))} →</span>
      </div>
    </a>
  </div>`;
}).join("");
