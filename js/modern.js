import {
  boot, t, escapeHtml, shuffle, printStars, bestStar, getStar, addWrong, speak, cleanSpeak,
  setMain, scrollTop, starsForMistakes, getLang,
} from "./app.js";
import { maybeCelebrateLetter } from "./letters.js";

const data = await boot("learn");
document.title = `FRANGLAIS · ${t("modern.title")}`;

const allWords = data.modern || [];
const levels = data.modernLevels || [];
const fauxAnglicismes = data.fauxAnglicismes || [];
const TOTAL_LEVELS = levels.length;

const S = {
  view: "list",
  level: 1,
  levelObj: null,
  levelItems: [],
  flipped: new Set(),
  quiz: null,
};

const main = document.getElementById("main");

function levelTitle(lv) {
  const lang = getLang();
  if (lang === "zh") return lv.title;
  if (lang === "fr") return lv.titleFr || lv.title;
  return lv.titleEn || lv.title;
}

function levelItems(level) {
  return allWords.filter((w) => w.level === level);
}

function catLabel(cat) {
  return cat === "official_coinage" ? t("modern.categoryOfficial") : cat === "brand" ? t("modern.categoryBrand") : t("modern.categoryLoan");
}
function catClass(cat) {
  return cat === "official_coinage" ? "official" : cat === "brand" ? "brand" : "loan";
}

function cardHTML(w) {
  const isFlipped = S.flipped.has(w.id);
  const pronText = w.pron || (w.pronFr ? `法 ${w.pronFr}` : "");
  const hasAudio = Boolean(w.pron || w.pronFr);
  return `<div class="flip-card${isFlipped ? " is-flipped" : ""}" data-flip="${escapeHtml(w.id)}" role="button" tabindex="0" aria-pressed="${isFlipped}" aria-label="${escapeHtml(w.en)} — ${escapeHtml(t("modern.flip"))}">
    <div class="flip-inner">
      <div class="flip-face flip-front">
        <div>
          <div class="flip-cat ${catClass(w.category)}">${escapeHtml(catLabel(w.category))}</div>
          <div class="flip-en">${escapeHtml(w.en)}</div>
          <div class="flip-cn">${escapeHtml(w.cn)}</div>
        </div>
        <div class="flip-tap">${escapeHtml(t("modern.flip"))}</div>
      </div>
      <div class="flip-face flip-back">
        <div class="fb-off">${escapeHtml(t("modern.tapBack"))}</div>
        <div class="fb-block">
          <div class="fb-k">${escapeHtml(t("modern.official"))}</div>
          <div class="fb-v">${escapeHtml(w.frOfficial)}</div>
        </div>
        <div class="fb-block">
          <div class="fb-k">${escapeHtml(t("modern.common"))}</div>
          <div class="fb-v common">${escapeHtml(w.frCommon)}</div>
        </div>
        ${w.note ? `<div class="fb-note"><b>${escapeHtml(t("modern.note"))}：</b>${escapeHtml(w.note)}</div>` : ""}
        ${pronText ? `<div class="fb-pron">${escapeHtml(t("modern.pron"))}：${escapeHtml(pronText)}</div>` : ""}
        ${hasAudio ? `<div class="fb-speakers">
          <button type="button" class="icon-btn speaker" data-speak="en" data-id="${escapeHtml(w.id)}" aria-label="${escapeHtml(t("modern.playEn"))}" title="${escapeHtml(t("modern.playEn"))}">EN</button>
          <button type="button" class="icon-btn speaker fr" data-speak="fr" data-id="${escapeHtml(w.id)}" aria-label="${escapeHtml(t("modern.playFr"))}" title="${escapeHtml(t("modern.playFr"))}">FR</button>
        </div>` : ""}
      </div>
    </div>
  </div>`;
}

/* ---------------- level list ---------------- */

function renderList() {
  S.view = "list";
  S.quiz = null;
  const cards = levels.map((lv) => {
    const st = getStar(`modern:l${lv.level}`);
    const list = levelItems(lv.level);
    return `<button type="button" class="level-card" data-action="open-level" data-level="${lv.level}">
      <span class="level-no">${String(lv.level).padStart(2, "0")}</span>
      <span class="level-body">
        <strong>${escapeHtml(t("modern.level", { n: lv.level }))} · ${escapeHtml(levelTitle(lv))}</strong>
        <small>${escapeHtml(t("modern.levelDesc"))} · ${escapeHtml(list.slice(0, 2).map((x) => x.en).join(" / "))}…</small>
      </span>
      <span class="level-right">
        <span class="level-stars">${printStars(st)}</span>
        <span class="level-go">${st ? escapeHtml(t("modern.best", { n: st })) : escapeHtml(t("modern.startLearn"))} →</span>
      </span>
    </button>`;
  }).join("");
  setMain(`
    <div class="page-head">
      <p class="eyebrow">${escapeHtml(t("modern.eyebrow"))}</p>
      <h1>${escapeHtml(t("modern.title"))}</h1>
      <p class="lead">${escapeHtml(t("modern.subtitle"))}</p>
    </div>
    <p class="learn-intro">${escapeHtml(t("modern.hint"))}</p>
    <div class="section-head" style="margin-bottom:8px"><h2 style="font-size:20px">${escapeHtml(t("modern.levels"))}</h2></div>
    <div class="level-list">${cards}</div>
    <details class="bonus-details">
      <summary>${escapeHtml(t("modern.fauxTitle"))}</summary>
      <p class="small muted">${escapeHtml(t("modern.fauxHint"))}</p>
      <div class="faux-english-list mt-8">
        ${fauxAnglicismes.map((x) => `
          <div class="fe-item">
            <div class="fe-top"><span class="fe-fr">${escapeHtml(x.fr)}</span><span class="fe-mean">${escapeHtml(x.fr_meaning)}</span></div>
            <div class="fe-bottom">${escapeHtml(x.note || "")} · <b>${escapeHtml(x.en)}</b>：${escapeHtml(x.en_meaning)}</div>
          </div>`).join("")}
      </div>
    </details>
    <p class="footnote">${escapeHtml(t("modern.pronNote"))}</p>
    <p class="footnote">${escapeHtml(t("modern.sourceNote"))}</p>
  `);
  scrollTop();
}

/* ---------------- learn (10 flip cards) ---------------- */

function openLevel(level) {
  const lv = levels.find((x) => x.level === level);
  if (!lv) return;
  S.level = level;
  S.levelObj = lv;
  S.levelItems = levelItems(level);
  S.flipped = new Set();
  S.quiz = null;
  S.view = "learn";
  renderLearn();
}

function renderLearn() {
  const lv = S.levelObj;
  setMain(`
    <div class="crumbs"><a href="#" data-action="back-levels">← ${escapeHtml(t("modern.backLevels"))}</a></div>
    <div class="page-head">
      <p class="eyebrow">${escapeHtml(t("modern.eyebrow"))} · ${escapeHtml(t("modern.level", { n: S.level }))}</p>
      <h1>${escapeHtml(t("modern.learnTitle", { n: S.level }))}</h1>
      <p class="lead">${escapeHtml(levelTitle(lv))} · ${escapeHtml(t("modern.levelDesc"))}</p>
    </div>
    <p class="learn-intro">${escapeHtml(t("modern.hint"))}</p>
    <div class="flip-grid" id="modern-grid">${S.levelItems.map(cardHTML).join("")}</div>
    <p class="footnote" style="text-align:left;margin:10px 2px 0">${escapeHtml(t("modern.pronNote"))}</p>
    <div class="btn-row mt-12">
      <button type="button" class="btn btn-primary" data-action="start-quiz">${escapeHtml(t("modern.startQuiz"))}</button>
      <button type="button" class="btn btn-ghost" data-action="back-levels">${escapeHtml(t("modern.backLevels"))}</button>
    </div>
  `);
  scrollTop();
}

/* ---------------- quiz ---------------- */

function hasOfficial(x) {
  const s = String(typeof x === "string" ? x : (x && x.frOfficial) || "").trim();
  return Boolean(s) && !s.startsWith("（无") && !s.startsWith("(无");
}

function normalizeText(s) {
  return String(s || "").toLowerCase().replace(/[\s'’·,，、/（）()]/g, "");
}

/* Would showing `prompt` give away `answer` (one contains the other)? */
function leaks(prompt, answer) {
  const p = normalizeText(prompt);
  const a = normalizeText(answer);
  if (!p || !a) return true;
  return p.includes(a) || a.includes(p);
}

function englishPrompt(item) {
  if (item.id === "modern:iphone") return "iPhone";
  return item.en;
}

function uniqueOptions(correct, poolValues) {
  const opts = [correct];
  const pool = shuffle(poolValues).filter((v) => v && !opts.includes(v) && !String(v).startsWith("（无") && !String(v).startsWith("(无"));
  for (const v of pool) { if (opts.length >= 4) break; opts.push(v); }
  if (opts.length < 4) {
    const all = shuffle(allWords.map((w) => w.frCommon).concat(allWords.map((w) => w.en)));
    for (const v of all) { if (opts.length >= 4) break; if (v && !opts.includes(v)) opts.push(v); }
  }
  return shuffle(opts.slice(0, 4));
}

/* Two-way quiz:
   - official: show the everyday word  → ask for the official / recommended word
   - common:   show the official word  → ask what people actually say
   - english:  English word / loan (or a term whose official and everyday forms coincide)
               → ask for the French term
   The prompt never contains its own answer. */
function buildQuiz(lv) {
  const list = levelItems(lv.level);
  const offPool = list.map((x) => x.frOfficial).filter(hasOfficial);
  const comPool = list.map((x) => x.frCommon);
  const enPool = list.map((x) => x.en);
  const qs = [];
  list.forEach((item, i) => {
    const off = hasOfficial(item) ? item.frOfficial : "";
    const com = item.frCommon || "";
    const canOfficial = Boolean(off && com && !leaks(com, off));
    const canCommon = Boolean(off && com && !leaks(off, com));
    const same = !off || normalizeText(off) === normalizeText(com);
    let type;
    if (same) {
      type = "english";
    } else if (i % 2 === 0) {
      type = canOfficial ? "official" : (canCommon ? "common" : "english");
    } else {
      type = canCommon ? "common" : (canOfficial ? "official" : "english");
    }
    if (type === "official") {
      qs.push({
        type, item, prompt: com, promptLabel: t("modern.promptCommon"), promptClass: "", ask: t("modern.askOfficial"),
        correct: off, options: uniqueOptions(off, offPool),
      });
    } else if (type === "common") {
      qs.push({
        type, item, prompt: off, promptLabel: t("modern.promptOfficial"), promptClass: "", ask: t("modern.askCommon"),
        correct: com, options: uniqueOptions(com, comPool),
      });
    } else if (type === "english") {
      const target = off || com;
      qs.push({
        type, item, prompt: englishPrompt(item), promptLabel: t("modern.promptEnglish"), promptClass: "", ask: t("modern.askFrench"),
        correct: target, options: uniqueOptions(target, off ? offPool : comPool),
      });
    } else {
      qs.push({
        type: "reverse", item, prompt: com, promptLabel: t("modern.promptCommon"), promptClass: "fr", ask: t("modern.askReverse"),
        correct: item.en, options: uniqueOptions(item.en, enPool),
      });
    }
  });
  return qs;
}

function startQuiz() {
  S.view = "quiz";
  S.quiz = { items: buildQuiz(S.levelObj), idx: 0, score: 0, mistakes: 0, answered: false, chosen: null };
  renderQuiz();
}

function typeLabel(type) {
  if (type === "official") return t("modern.qOfficial");
  if (type === "common") return t("modern.qCommon");
  if (type === "english") return t("modern.qEnglish");
  return t("modern.qReverse");
}

function renderQuiz() {
  const q = S.quiz;
  if (!q) return;
  const item = q.items[q.idx];
  if (!item) { finishQuiz(); return; }
  const chosenVal = q.chosen != null ? item.options[q.chosen] : null;
  const ok = q.answered && chosenVal === item.correct;
  const optsHtml = item.options.map((val, i) => {
    let cls = "opt-btn";
    if (item.type === "common" || item.type === "official" || item.type === "english") cls += " fr-opt";
    if (q.answered) {
      if (val === item.correct) cls += " is-correct";
      else if (q.chosen === i) cls += " is-wrong";
      else cls += " is-dim";
    }
    return `<button type="button" class="${cls}" data-quiz-option="${i}" ${q.answered ? "disabled" : ""}>${escapeHtml(val)}</button>`;
  }).join("");
  const w = item.item;
  const feedback = q.answered ? `
    <div class="feedback ${ok ? "ok" : "bad"}"><strong>${escapeHtml(ok ? t("modern.correct") : t("modern.wrong"))}</strong> · ${escapeHtml(t("faux.correctAnswer", { a: item.correct }))}</div>
    <div class="word-info">
      <div class="wi-row"><span class="k">${escapeHtml(t("modern.infoOfficial"))}</span><span class="v">${escapeHtml(w.frOfficial)}</span></div>
      <div class="wi-row"><span class="k">${escapeHtml(t("modern.infoCommon"))}</span><span class="v">${escapeHtml(w.frCommon)}</span></div>
      ${w.note ? `<div class="wi-note">${escapeHtml(t("modern.infoNote"))}：${escapeHtml(w.note)}</div>` : ""}
    </div>` : "";
  const footer = q.answered
    ? `<button type="button" class="btn btn-primary btn-block" data-action="quiz-next">${escapeHtml(q.idx + 1 < q.items.length ? t("modern.next") : t("modern.finish"))} →</button>`
    : "";
  setMain(`
    <div class="crumbs"><a href="#" data-action="back-learn">← ${escapeHtml(t("modern.learnTitle", { n: S.level }))}</a></div>
    <div class="round-bar">
      <span class="round-label">${escapeHtml(t("modern.quizTitle", { n: S.level }))}</span>
      <span class="round-count">${escapeHtml(t("modern.question", { cur: q.idx + 1, total: q.items.length }))}</span>
    </div>
    <div class="progress-track"><div class="progress-fill" style="width:${((q.idx + (q.answered ? 1 : 0)) / q.items.length) * 100}%"></div></div>
    <section class="quiz-card">
      <div class="quiz-topline">
        <span class="pill blue">${escapeHtml(typeLabel(item.type))}</span>
        <span class="small muted">${escapeHtml(w.cn)}</span>
      </div>
      <div class="quiz-prompt-label">${escapeHtml(item.promptLabel)}</div>
      <div class="quiz-prompt ${item.promptClass}">${escapeHtml(item.prompt)}</div>
      <div class="quiz-ask">${escapeHtml(item.ask)}</div>
      <div class="quiz-options">${optsHtml}</div>
      ${feedback}
    </section>
    <div id="step-footer" class="mt-12">${footer}</div>
  `);
  scrollTop();
}

function choose(i) {
  const q = S.quiz;
  if (!q || q.answered) return;
  const item = q.items[q.idx];
  const val = item.options[i];
  q.answered = true;
  q.chosen = i;
  if (val === item.correct) {
    q.score += 1;
  } else {
    q.mistakes += 1;
    const w = item.item;
    addWrong({
      id: w.id,
      source: "modern",
      question: `${item.prompt} → ${item.ask}`,
      correct: item.correct,
      mine: val,
      options: item.options,
      note: `官方：${w.frOfficial}；民间：${w.frCommon}。${w.note || ""}`,
    });
  }
  renderQuiz();
}

function nextQuestion() {
  const q = S.quiz;
  if (!q || !q.answered) return;
  if (q.idx + 1 < q.items.length) {
    q.idx += 1;
    q.answered = false;
    q.chosen = null;
    renderQuiz();
  } else {
    finishQuiz();
  }
}

function finishQuiz() {
  const q = S.quiz;
  const stars = starsForMistakes(q.mistakes);
  bestStar(`modern:l${S.level}`, stars);
  S.view = "result";
  const hasNext = S.level < TOTAL_LEVELS;
  setMain(`
    <section class="panel result-card">
      <p class="eyebrow" style="margin-bottom:2px">${escapeHtml(t("modern.eyebrow"))}</p>
      <h2>${escapeHtml(t("modern.resultTitle"))}</h2>
      <p class="result-sub">${escapeHtml(t("modern.resultSub", { n: S.level, title: levelTitle(S.levelObj) }))}</p>
      <div class="result-stars" aria-label="${stars} / 3">${printStars(stars)}</div>
      <p class="result-sub">${escapeHtml(t("modern.starsEarned", { n: stars }))}</p>
      <div class="result-stats">
        <span class="pill blue">${escapeHtml(t("faux.score", { n: q.score }))} / ${q.items.length}</span>
        <span class="pill gold">${escapeHtml(t("modern.mistakes", { n: q.mistakes }))}</span>
      </div>
      <div class="result-actions mt-12">
        ${hasNext ? `<button type="button" class="btn btn-primary" data-action="next-level">${escapeHtml(t("modern.nextLevel"))} →</button>` : `<p class="small ok">${escapeHtml(t("modern.allDone"))}</p>`}
        <button type="button" class="btn btn-soft" data-action="retry-quiz">${escapeHtml(t("modern.retry"))}</button>
        <button type="button" class="btn btn-ghost" data-action="back-learn">${escapeHtml(t("modern.learnTitle", { n: S.level }))}</button>
        <button type="button" class="btn btn-ghost" data-action="back-levels">${escapeHtml(t("modern.backLevels"))}</button>
        <a class="btn btn-ghost" href="wrongbook.html">${escapeHtml(t("faux.goWrongbook"))}</a>
        <a class="btn btn-ghost" href="index.html">${escapeHtml(t("faux.backHome"))}</a>
      </div>
    </section>
  `);
  scrollTop();
  maybeCelebrateLetter("n3");
}

/* ---------------- flip & speech ---------------- */

function flipCard(el) {
  const id = el.dataset.flip;
  const on = el.classList.toggle("is-flipped");
  el.setAttribute("aria-pressed", String(on));
  if (on) S.flipped.add(id); else S.flipped.delete(id);
}

function speakCard(id, lang) {
  const w = allWords.find((x) => x.id === id);
  if (!w) return;
  if (lang === "en") speak(cleanSpeak(w.key || w.en, "en"), "en");
  else speak(cleanSpeak(w.frCommon || w.frOfficial, "fr"), "fr");
}

main.addEventListener("click", (e) => {
  const actionEl = e.target.closest("[data-action]");
  if (actionEl) {
    const action = actionEl.dataset.action;
    if (action === "open-level") { openLevel(Number(actionEl.dataset.level)); return; }
    if (action === "back-levels") { e.preventDefault(); renderList(); return; }
    if (action === "back-learn") { e.preventDefault(); if (S.levelObj) { S.flipped = new Set(); renderLearn(); } else renderList(); return; }
    if (action === "start-quiz") { startQuiz(); return; }
    if (action === "quiz-next") { nextQuestion(); return; }
    if (action === "next-level") { openLevel(Math.min(TOTAL_LEVELS, S.level + 1)); return; }
    if (action === "retry-quiz") { startQuiz(); return; }
  }
  const speakBtn = e.target.closest("[data-speak]");
  if (speakBtn) {
    e.stopPropagation();
    speakCard(speakBtn.dataset.id, speakBtn.dataset.speak);
    return;
  }
  const opt = e.target.closest("[data-quiz-option]");
  if (opt) { choose(Number(opt.dataset.quizOption)); return; }
  const card = e.target.closest("[data-flip]");
  if (card) flipCard(card);
});

main.addEventListener("keydown", (e) => {
  if (e.key !== "Enter" && e.key !== " ") return;
  if (e.target.closest("[data-speak]")) return;
  const card = e.target.closest("[data-flip]");
  if (card) {
    e.preventDefault();
    flipCard(card);
  }
});

renderList();
