import { boot, t, escapeHtml, setMain, scrollTop, getWrongbook, getLang, loadRegions } from "./app.js";
import { LETTER_IDS, chapterComplete, isLetterSeen, letterMeta, openLetter, unlockedCount } from "./letters.js";

const data = await boot("about");
const regionsData = await loadRegions();
const regions = regionsData.regions || [];
const lang = getLang();
document.title = `FRANGLAIS · ${t("about.title")}`;

const refs = data.references || {};
const papers = refs.papers || [];
const further = refs.furtherReading || [];
const online = refs.online || [];

const triplets = [
  ["king", "royal", "regal", "国王 / 王室的 / 王者的（拉丁语层）"],
  ["ask", "question", "interrogate", "问 / 询问 / 审问"],
  ["rise", "mount", "ascend", "升起 / 登上 / 上升"],
  ["house", "mansion", "residence", "房子 / 宅邸 / 住所"],
  ["holy", "sacred", "consecrated", "神圣的 / 神圣的（宗教） / 祝圣的"],
  ["time", "age", "epoch", "时间 / 时代 / 纪元"],
];

const doublets = [
  ["catch", "chase", "同源，均来自拉丁语 captiare“抓”"],
  ["cattle", "chattel", "均来自古法语 catel“财产”：牲畜 / 动产"],
  ["warranty", "guarantee", "均与“担保”有关；诺曼 w- 对巴黎 g-"],
  ["warden", "guardian", "均来自“看守”；w- / g- 对应"],
  ["real", "royal", "均来自拉丁语 regalis“王的”"],
];
const statLabels = getLang() === "zh"
  ? ["法语", "拉丁语", "日耳曼语", "其他"]
  : getLang() === "fr"
    ? ["Français", "Latin", "Germanique", "Autre"]
    : ["French", "Latin", "Germanic", "Other"];

function letterBoxHTML() {
  const cards = LETTER_IDS.map((id) => {
    const lm = letterMeta(id);
    const state = chapterComplete(id) ? (isLetterSeen(id) ? "seen" : "new") : "locked";
    const status = state === "locked" ? t("letter.statusLocked") : state === "new" ? t("letter.statusNew") : t("letter.statusSeen");
    const inner = `
      <span class="letter-entry-seal ${escapeHtml(lm.tone)}" aria-hidden="true">${state === "locked" ? "?" : escapeHtml(lm.seal)}</span>
      <span class="letter-entry-body">
        <strong>${escapeHtml(state === "locked" ? t("letter.storyLockedTitle") : lm.title)}</strong>
        <small>${escapeHtml(lm.subtitle)}</small>
        <span class="letter-entry-status ${state}">${escapeHtml(status)}</span>
      </span>`;
    return state === "locked"
      ? `<div class="letter-entry locked" aria-disabled="true">${inner}</div>`
      : `<button type="button" class="letter-entry ${state}" data-open-letter="${escapeHtml(id)}">${inner}</button>`;
  }).join("");
  return `
    <section class="prose-section letter-box-section" aria-labelledby="letter-box-title">
      <h2 id="letter-box-title">${escapeHtml(t("letter.archiveTitle"))} <span class="letter-box-count">${escapeHtml(t("letter.boxCount", { n: unlockedCount() }))}</span></h2>
      <p>${escapeHtml(t("letter.archiveSub"))}</p>
      <div class="letter-box-list">${cards}</div>
    </section>`;
}

function refreshLetterBox() {
  const box = document.querySelector(".letter-box-section");
  if (box) box.outerHTML = letterBoxHTML();
}

setMain(`
  <div class="page-head">
    <p class="eyebrow">${escapeHtml(t("about.eyebrow"))}</p>
    <h1>${escapeHtml(t("about.title"))}</h1>
    <p class="lead">${escapeHtml(t("about.subtitle"))}</p>
  </div>

  <div class="prose">
    ${letterBoxHTML()}

    <section class="prose-section">
      <h2>${escapeHtml(t("about.whatTitle"))}</h2>
      <p>${escapeHtml(t("about.whatBody"))}</p>
      <h3>${escapeHtml(t("about.howTitle"))}</h3>
      <p>${escapeHtml(t("about.howBody"))}</p>
      <div class="btn-row mt-12">
        <a class="btn btn-primary btn-sm" href="index.html#timeline">${escapeHtml(t("home.ctaLearn"))}</a>
        <a class="btn btn-ghost btn-sm" href="wrongbook.html">${escapeHtml(t("nav.wrongbook"))}${getWrongbook().length ? ` (${getWrongbook().length})` : ""}</a>
      </div>
    </section>

    <section class="prose-section">
      <h2>${escapeHtml(t("about.whyTitle"))}</h2>
      <p>${escapeHtml(t("about.whyBody"))}</p>
      <div class="stat-bar" role="img" aria-label="French 28%, Latin 28%, Germanic 25%, other 19%">
        <span style="width:28%;background:#1D3557" title="French 28%"></span>
        <span style="width:28%;background:#C98A12" title="Latin 28%"></span>
        <span style="width:25%;background:#2A9D8F" title="Germanic 25%"></span>
        <span style="width:19%;background:#A8A8A8" title="Other 19%"></span>
      </div>
      <div class="stat-legend">
        <span><i style="background:#1D3557"></i>${escapeHtml(statLabels[0])} 28%</span>
        <span><i style="background:#C98A12"></i>${escapeHtml(statLabels[1])} 28%</span>
        <span><i style="background:#2A9D8F"></i>${escapeHtml(statLabels[2])} 25%</span>
        <span><i style="background:#A8A8A8"></i>${escapeHtml(statLabels[3])} 19%</span>
      </div>

      <h3>${escapeHtml(t("about.tripletsTitle"))}</h3>
      <p>${escapeHtml(t("about.tripletsBody"))}</p>
      <table class="data-table">
        <thead><tr><th>${escapeHtml(t("about.tripletNative"))}</th><th>${escapeHtml(t("about.tripletFrench"))}</th><th>${escapeHtml(t("about.tripletLatin"))}</th></tr></thead>
        <tbody>
          ${triplets.map(([a, b, c]) => `<tr><td>${escapeHtml(a)}</td><td>${escapeHtml(b)}</td><td>${escapeHtml(c)}</td></tr>`).join("")}
        </tbody>
      </table>
      <p class="small muted mt-8">king / royal / regal · ask / question / interrogate · rise / mount / ascend</p>

      <h3>${escapeHtml(t("about.doubletsTitle"))}</h3>
      <p>${escapeHtml(t("about.doubletsBody"))}</p>
      <table class="data-table">
        <thead><tr><th>${escapeHtml(t("about.doubletNorman"))}</th><th>${escapeHtml(t("about.doubletParis"))}</th><th>${escapeHtml(t("about.doubletNote"))}</th></tr></thead>
        <tbody>
          ${doublets.map(([a, b, c]) => `<tr><td>${escapeHtml(a)}</td><td>${escapeHtml(b)}</td><td style="font-family:var(--sans);font-style:normal;color:var(--muted)">${escapeHtml(c)}</td></tr>`).join("")}
        </tbody>
      </table>
    </section>

    <section class="prose-section">
      <h2>${escapeHtml(t("about.franglaisTitle"))}</h2>
      <p>${escapeHtml(t("about.franglaisBody"))}</p>
    </section>

    <section class="prose-section">
      <h2>${escapeHtml(t("about.refsTitle"))}</h2>
      <p>${escapeHtml(t("about.refsBody"))}</p>
      <ol class="ref-list mt-12">
        ${papers.map((p) => `<li>${escapeHtml(p.citation)}</li>`).join("")}
      </ol>

      <h3>${escapeHtml(t("about.furtherTitle"))}</h3>
      <ol class="ref-list">
        ${further.map((p) => `<li>${escapeHtml(p.citation)}</li>`).join("")}
      </ol>

      <h3>${escapeHtml(t("about.onlineTitle"))}</h3>
      <ul class="link-list">
        ${online.map((o) => `<li><a href="${escapeHtml(o.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(o.name)}</a><span class="lk-note">${escapeHtml(o.use || "")}</span></li>`).join("")}
      </ul>
    </section>

    <section class="prose-section">
      <h2>${escapeHtml(t("about.sourcesTitle"))}</h2>
      <p>${escapeHtml(t("about.sourcesBody"))}</p>
      <h3>${escapeHtml(t("about.mapSourcesTitle"))}</h3>
      <ul class="link-list">
        <li><a href="https://github.com/gregoiredavid/france-geojson" target="_blank" rel="noopener noreferrer">France regions — gregoiredavid/france-geojson</a><span class="lk-note">regions.geojson（13 个本土大区）</span></li>
        <li><a href="https://github.com/georgique/world-geojson" target="_blank" rel="noopener noreferrer">UK countries — georgique/world-geojson</a><span class="lk-note">England / Scotland / Wales / Northern Ireland</span></li>
        <li><a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener noreferrer">Natural Earth 1:50m Admin 0 Countries</a><span class="lk-note">邻国边界 · public domain</span></li>
      </ul>
      <h3>${escapeHtml(t("about.photoTitle"))}</h3>
      <ul class="link-list">
        ${regions.filter((r) => r.image).map((r) => `<li>${r.imageSource ? `<a href="${escapeHtml(r.imageSource)}" target="_blank" rel="noopener noreferrer">${escapeHtml(lang === "zh" ? r.name_cn : r.name_fr)}</a>` : escapeHtml(r.name_cn)}<span class="lk-note">${escapeHtml(r.imageFile || r.imageCredit || "")}${r.imageCredit ? ` · ${escapeHtml(r.imageCredit)}` : ""}</span></li>`).join("")}
      </ul>
      <h3>${escapeHtml(t("about.aiTitle"))}</h3>
      <p>${escapeHtml(t("about.aiBody"))}</p>
      <p class="small muted">${escapeHtml(t("about.version"))}</p>
    </section>
  </div>

  <p class="about-version">FRANGLAIS · ${escapeHtml(t("about.version"))}</p>
`);

scrollTop();

document.getElementById("main").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-open-letter]");
  if (!btn) return;
  openLetter(btn.dataset.openLetter, { onClose: refreshLetterBox });
});
