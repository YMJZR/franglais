import {
  boot, t, escapeHtml, shuffle, printStars, bestStar, getStar, addWrong,
  setMain, scrollTop, starsForMistakes,
} from "./app.js";
import { maybeCelebrateLetter } from "./letters.js";

const data = await boot("learn");
document.title = `FRANGLAIS · ${t("faux.title")}`;

const items = data.fauxAmis || [];
const TOTAL_LEVELS = Math.max(...items.map((x) => x.level || 1), 1);
const S = {
  view: "list",
  level: 1,
  levelItems: [],
  idx: 0,
  score: 0,
  mistakes: 0,
  answered: false,
  chosen: null,
  options: [],
};

function cleanOpt(s) {
  return String(s || "").replace(/（[^）]*）/g, "").replace(/\([^)]*\)/g, "").trim() || String(s || "").trim();
}

function levelItems(level) {
  return items.filter((x) => (x.level || 1) === level);
}

function buildOptions(item, poolItems) {
  const correct = cleanOpt(item.fr_meaning);
  const trap = cleanOpt(item.en_meaning);
  const opts = [correct];
  if (trap && trap !== correct) opts.push(trap);
  const local = shuffle(poolItems.filter((x) => x.id !== item.id).map((x) => cleanOpt(x.fr_meaning)))
    .filter((x) => x && !opts.includes(x));
  for (const o of local) { if (opts.length >= 4) break; opts.push(o); }
  if (opts.length < 4) {
    const all = shuffle(items.map((x) => cleanOpt(x.fr_meaning))).filter((x) => x && !opts.includes(x));
    for (const o of all) { if (opts.length >= 4) break; opts.push(o); }
  }
  return shuffle(opts.slice(0, 4));
}

/* ---------------- level list ---------------- */

function renderList() {
  S.view = "list";
  const cards = [];
  for (let lv = 1; lv <= TOTAL_LEVELS; lv++) {
    const list = levelItems(lv);
    const st = getStar(`faux:l${lv}`);
    cards.push(`<button type="button" class="level-card" data-action="open-level" data-level="${lv}">
      <span class="level-no">${String(lv).padStart(2, "0")}</span>
      <span class="level-body">
        <strong>${escapeHtml(t("faux.level", { n: lv }))}</strong>
        <small>${escapeHtml(t("faux.levelDesc"))} · ${escapeHtml(list.slice(0, 2).map((x) => x.fr).join(" / "))}…</small>
      </span>
      <span class="level-right">
        <span class="level-stars">${printStars(st)}</span>
        <span class="level-go">${st ? escapeHtml(t("faux.best", { n: st })) : escapeHtml(t("faux.start"))} →</span>
      </span>
    </button>`);
  }
  setMain(`
    <div class="page-head">
      <p class="eyebrow">${escapeHtml(t("faux.eyebrow"))}</p>
      <h1>${escapeHtml(t("faux.title"))}</h1>
      <p class="lead">${escapeHtml(t("faux.subtitle"))}</p>
    </div>
    <p class="learn-intro">${escapeHtml(t("faux.endNote"))}</p>
    <div class="section-head" style="margin-bottom:8px"><h2 style="font-size:20px">${escapeHtml(t("faux.levels"))}</h2></div>
    <div class="level-list">${cards.join("")}</div>
    <p class="footnote">${escapeHtml(t("faux.subtitle"))}</p>
    <p class="footnote">${escapeHtml(t("faux.sourceNote"))}</p>
  `);
  scrollTop();
}

/* ---------------- quiz ---------------- */

function startLevel(level) {
  S.level = level;
  S.levelItems = levelItems(level);
  S.idx = 0;
  S.score = 0;
  S.mistakes = 0;
  S.answered = false;
  S.chosen = null;
  S.options = [];
  S.view = "quiz";
  renderQuestion();
}

function renderQuestion() {
  const item = S.levelItems[S.idx];
  if (!item) { finishLevel(); return; }
  if (!S.options.length) S.options = buildOptions(item, S.levelItems);
  const correct = cleanOpt(item.fr_meaning);
  const chosenVal = S.chosen != null ? S.options[S.chosen] : null;
  const ok = S.answered && chosenVal === correct;
  const optHtml = S.options.map((val, i) => {
    let cls = "opt-btn";
    if (S.answered) {
      if (val === correct) cls += " is-correct";
      else if (S.chosen === i) cls += " is-wrong";
      else cls += " is-dim";
    }
    return `<button type="button" class="${cls}" data-faux-option="${i}" ${S.answered ? "disabled" : ""}>${escapeHtml(val)}</button>`;
  }).join("");
  const reveal = S.answered ? `
    <div class="reveal-card">
      <div class="reveal-title">${escapeHtml(t("faux.revealTitle"))}</div>
      <div class="reveal-grid">
        <div class="reveal-side fr">
          <div class="rs-label">${escapeHtml(t("faux.frSide"))} · ${escapeHtml(t("faux.frMeaning"))}</div>
          <div class="rs-word">${escapeHtml(item.fr)}</div>
          <div class="rs-meaning">${escapeHtml(item.fr_meaning)}</div>
        </div>
        <div class="reveal-side en">
          <div class="rs-label">${escapeHtml(t("faux.enSide"))} · ${escapeHtml(t("faux.enMeaning"))}</div>
          <div class="rs-word">${escapeHtml(item.en)}</div>
          <div class="rs-meaning">${escapeHtml(item.en_meaning)}</div>
        </div>
      </div>
      <div class="reveal-note"><b>${escapeHtml(t("faux.note"))}：</b>${escapeHtml(item.note || t("faux.trap", { m: cleanOpt(item.en_meaning) }))}</div>
      <div class="example-block">
        <div class="ex-label">${escapeHtml(t("faux.example"))}</div>
        <div class="ex-fr">${escapeHtml(item.example_fr || "")}</div>
        <div class="ex-zh">${escapeHtml(item.example_zh || "")}</div>
      </div>
    </div>` : "";
  const feedback = S.answered
    ? `<div class="feedback ${ok ? "ok" : "bad"}"><strong>${escapeHtml(ok ? t("faux.correct") : t("faux.wrong"))}</strong> · ${escapeHtml(ok ? t("faux.correctAnswer", { a: item.fr_meaning }) : t("faux.yourAnswer", { a: chosenVal }) + " · " + t("faux.correctAnswer", { a: item.fr_meaning }))}</div>`
    : "";
  const footer = S.answered
    ? `<button type="button" class="btn btn-primary btn-block" data-action="next">${escapeHtml(S.idx + 1 < S.levelItems.length ? t("faux.next") : t("faux.finish"))} →</button>`
    : "";
  setMain(`
    <div class="crumbs"><a href="#" data-action="back-levels">← ${escapeHtml(t("faux.backLevels"))}</a></div>
    <div class="quiz-progress-row">
      <span>${escapeHtml(t("faux.quizTitle", { n: S.level }))}</span>
      <span>${escapeHtml(t("faux.progress", { cur: S.idx + 1, total: S.levelItems.length }))} · ${escapeHtml(t("faux.score", { n: S.score }))}</span>
    </div>
    <div class="progress-track"><div class="progress-fill" style="width:${((S.idx + (S.answered ? 1 : 0)) / S.levelItems.length) * 100}%"></div></div>
    <section class="quiz-card faux-word-card">
      <div class="pill red">${escapeHtml(t("faux.eyebrow"))}</div>
      <div class="faux-word mt-8">${escapeHtml(item.fr)}</div>
      <div class="faux-ask">${escapeHtml(t("faux.hint"))}</div>
      <div class="faux-options">${optHtml}</div>
      ${feedback}
      ${reveal}
    </section>
    <div id="step-footer" class="mt-12">${footer}</div>
  `);
  scrollTop();
}

function choose(i) {
  if (S.answered) return;
  const item = S.levelItems[S.idx];
  const val = S.options[i];
  const correct = cleanOpt(item.fr_meaning);
  S.answered = true;
  S.chosen = i;
  if (val === correct) {
    S.score += 1;
  } else {
    S.mistakes += 1;
    addWrong({
      id: item.id,
      source: "faux",
      question: `« ${item.fr} » 的含义？`,
      correct,
      mine: val,
      options: S.options,
      note: `${item.note || ""} 例句：${item.example_fr}（${item.example_zh}）`,
    });
  }
  renderQuestion();
}

function next() {
  if (!S.answered) return;
  if (S.idx + 1 < S.levelItems.length) {
    S.idx += 1;
    S.answered = false;
    S.chosen = null;
    S.options = [];
    renderQuestion();
  } else {
    finishLevel();
  }
}

function finishLevel() {
  S.view = "result";
  const stars = starsForMistakes(S.mistakes);
  bestStar(`faux:l${S.level}`, stars);
  const hasNext = S.level < TOTAL_LEVELS;
  setMain(`
    <section class="panel result-card">
      <p class="eyebrow" style="margin-bottom:2px">${escapeHtml(t("faux.eyebrow"))}</p>
      <h2>${escapeHtml(t("faux.levelDone", { n: S.level }))}</h2>
      <p class="result-sub">${escapeHtml(t("faux.finished"))}</p>
      <div class="result-stars" aria-label="${stars} / 3">${printStars(stars)}</div>
      <p class="result-sub">${escapeHtml(t("faux.result", { score: S.score, total: S.levelItems.length, n: stars }))}</p>
      <div class="result-stats">
        <span class="pill blue">${escapeHtml(t("faux.score", { n: S.score }))}</span>
        <span class="pill gold">${escapeHtml(t("unit1.mistakes", { n: S.mistakes }))}</span>
      </div>
      <div class="result-actions mt-12">
        ${hasNext ? `<button type="button" class="btn btn-red" data-action="next-level">${escapeHtml(t("faux.nextLevel"))} →</button>` : ""}
        <button type="button" class="btn ${hasNext ? "btn-primary" : "btn-red"}" data-action="restart">${escapeHtml(t("faux.restart"))}</button>
        <button type="button" class="btn btn-ghost" data-action="back-levels">${escapeHtml(t("faux.backLevels"))}</button>
        <a class="btn btn-ghost" href="wrongbook.html">${escapeHtml(t("faux.goWrongbook"))}</a>
        <a class="btn btn-ghost" href="index.html">${escapeHtml(t("faux.backHome"))}</a>
      </div>
    </section>
  `);
  scrollTop();
  maybeCelebrateLetter("n2");
}

document.getElementById("main").addEventListener("click", (e) => {
  const actionEl = e.target.closest("[data-action]");
  if (actionEl) {
    const action = actionEl.dataset.action;
    if (action === "open-level") { startLevel(Number(actionEl.dataset.level)); return; }
    if (action === "back-levels") { e.preventDefault(); renderList(); return; }
    if (action === "next") { next(); return; }
    if (action === "next-level") { startLevel(Math.min(TOTAL_LEVELS, S.level + 1)); return; }
    if (action === "restart") { startLevel(S.level); return; }
  }
  const opt = e.target.closest("[data-faux-option]");
  if (opt) choose(Number(opt.dataset.fauxOption));
});

renderList();
