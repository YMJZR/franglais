import {
  boot, t, escapeHtml, shuffle, letterCount, domainName, printStars, bestStar, getStar,
  addWrong, toast, setMain, scrollTop, starsForMistakes, pickN,
} from "./app.js";
import { maybeCelebrateLetter } from "./letters.js";

const data = await boot("learn");
document.title = `FRANGLAIS · ${t("unit1.title")}`;

const S = {
  view: "list",
  domain: null,
  practice: false,
  rounds: [],
  roundIndex: 0,
  steps: [],
  stepIndex: 0,
  mistakes: 0,
  sessionWrong: {},
  resultStars: 0,
  choice: null,
  match: null,
};

function isChoiceWord(w) {
  return Boolean(w.sameSpelling) || letterCount(w.en) > 9 || letterCount(w.fr) > 9;
}

function balancedChunks(arr, max = 8) {
  const n = arr.length;
  if (!n) return [];
  const count = Math.ceil(n / max);
  const base = Math.floor(n / count);
  const extra = n % count;
  const out = [];
  let cur = 0;
  for (let i = 0; i < count; i++) {
    const size = base + (i < extra ? 1 : 0);
    out.push(arr.slice(cur, cur + size));
    cur += size;
  }
  return out;
}

function buildSteps(roundWords) {
  const matchItems = [];
  const choiceItems = [];
  for (const w of roundWords) {
    if (isChoiceWord(w)) choiceItems.push(w);
    else matchItems.push(w);
  }
  // A single match item cannot form a matching board: fold it into four-choice.
  if (matchItems.length === 1) choiceItems.unshift(matchItems.pop());
  const steps = [];
  if (matchItems.length >= 2) steps.push({ type: "match", items: matchItems });
  if (choiceItems.length) steps.push({ type: "choice", items: choiceItems });
  return steps;
}

function choiceOptions(word, domain) {
  const pool = domain.words.filter((w) => w.id !== word.id);
  const distractors = pickN(pool, 3);
  return shuffle([word, ...distractors]);
}

function clearStateForStep() {
  S.match = null;
  S.choice = null;
}

function enterStep() {
  clearStateForStep();
  const step = S.steps[S.stepIndex];
  if (!step) return;
  if (step.type === "match") {
    S.match = { selectedEn: null, matched: new Set(), busy: false };
  } else if (step.type === "choice") {
    S.choice = { idx: 0, answered: false, chosen: null, options: null, dir: null };
  }
}

/* ---------------- render: list ---------------- */

function renderList() {
  S.view = "list";
  const intro = t("unit1.intro");
  setMain(`
    <div class="page-head">
      <p class="eyebrow">${escapeHtml(t("unit1.eyebrow"))}</p>
      <h1>${escapeHtml(t("unit1.title"))}</h1>
      <p class="lead">${escapeHtml(t("unit1.subtitle"))}</p>
    </div>
    <p class="learn-intro">${escapeHtml(intro)}</p>
    <div class="domain-list" id="domain-list">
      ${data.domains.map((d, i) => {
        const st = getStar(`unit1:${d.id}`);
        const snippet = `${d.words.length} ${t("unit1.words")} · ${d.words.slice(0, 3).map((w) => w.en).join(" / ")}…`;
        return `<button type="button" class="domain-card" data-action="open-domain" data-id="${escapeHtml(d.id)}">
          <span class="domain-index" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span>
          <span class="domain-body">
            <h3>${escapeHtml(domainName(d))}</h3>
            <p>${escapeHtml(snippet)}</p>
          </span>
          <span class="domain-right">
            <span class="domain-stars" aria-label="${st} / 3">${printStars(st).split("").map((c) => c === "★" ? "★" : `<span class="off">☆</span>`).join("")}</span>
            <span class="domain-best">${st ? escapeHtml(t("unit1.stars", { n: st })) : escapeHtml(t("unit1.notStarted"))}</span>
          </span>
        </button>`;
      }).join("")}
    </div>
    <p class="footnote">${escapeHtml(t("unit1.intro"))}</p>
  `);
  scrollTop();
}

function openLearn(id) {
  const d = data.domains.find((x) => x.id === id);
  if (!d) return;
  S.domain = d;
  S.view = "learn";
  const lang = document.documentElement.lang;
  const rows = d.words.map((w) => {
    const tags = [];
    if (w.sameSpelling) tags.push(`<span class="mini-tag same">${escapeHtml(t("unit1.sameTag"))}</span>`);
    if (letterCount(w.en) > 9 || letterCount(w.fr) > 9) tags.push(`<span class="mini-tag">${escapeHtml(t("unit1.longTag"))}</span>`);
    if (w.era) tags.push(`<span class="mini-tag era">${escapeHtml(t("unit1.eraTag", { era: w.era }))}</span>`);
    const extras = [];
    const informativeNote = w.note && w.note !== w.cn && !w.note.startsWith("英法同形");
    if (informativeNote) extras.push(w.note);
    else if (w.frModern) extras.push(`今：${w.frModern}`);
    else if (w.frSource) extras.push(`源：${w.frSource}`);
    return `<div class="word-row">
      <span class="w-en">${escapeHtml(w.en)}${tags.length ? `<span class="word-tags">${tags.join("")}</span>` : ""}</span>
      <span class="w-fr">${escapeHtml(w.fr)}</span>
      <span class="w-cn">${escapeHtml(w.cn)}</span>
      ${extras.length ? `<span class="w-note">${escapeHtml(extras.join(" · "))}</span>` : ""}
    </div>`;
  }).join("");

  setMain(`
    <div class="crumbs"><a href="#" data-action="back-list">← ${escapeHtml(t("unit1.backDomains"))}</a></div>
    <div class="page-head">
      <p class="eyebrow">${escapeHtml(t("unit1.eyebrow"))}</p>
      <h1>${escapeHtml(domainName(d))}</h1>
      <p class="lead">${escapeHtml(t("unit1.learnHint"))}</p>
    </div>
    <section class="learn-card-panel">
      <p class="learn-intro">${escapeHtml(d.intro)}</p>
      <div class="word-table">
        <div class="word-row head"><span>EN</span><span>FR</span><span>中文</span></div>
        ${rows}
      </div>
    </section>
    <div class="btn-row mt-12">
      <button type="button" class="btn btn-primary" data-action="start-domain">${escapeHtml(t("unit1.start"))}</button>
      <button type="button" class="btn btn-ghost" data-action="back-list">${escapeHtml(t("unit1.backDomains"))}</button>
    </div>
  `);
  scrollTop();
}

/* ---------------- session ---------------- */

function startSession(words, { practice = false } = {}) {
  const d = S.domain;
  S.practice = practice;
  S.mistakes = 0;
  S.sessionWrong = {};
  S.rounds = balancedChunks([...words], 8);
  S.roundIndex = 0;
  S.stepIndex = 0;
  S.steps = buildSteps(S.rounds[0] || []);
  S.view = "play";
  S.resultStars = 0;
  enterStep();
  renderPlay();
}

function nextLabel() {
  if (S.stepIndex + 1 < S.steps.length) return t("common.next");
  if (S.roundIndex + 1 < S.rounds.length) return t("unit1.nextRound");
  return t("unit1.finish");
}

function renderPlay() {
  S.view = "play";
  const d = S.domain;
  const step = S.steps[S.stepIndex];
  const roundLabel = t("unit1.round", { cur: S.roundIndex + 1, total: S.rounds.length });
  const header = `
    <div class="crumbs"><a href="#" data-action="back-learn">← ${escapeHtml(t("unit1.backToLearn"))}</a></div>
    <div class="round-bar">
      <span class="round-label">${escapeHtml(domainName(d))} · ${escapeHtml(roundLabel)}</span>
      <span class="round-count">${escapeHtml(t("unit1.mistakes", { n: S.mistakes }))}</span>
    </div>`;
  if (!step) {
    finishSession();
    return;
  }
  if (step.type === "match") renderMatchStep(header, step);
  else renderChoiceStep(header, step);
  scrollTop();
}

function renderMatchStep(header, step) {
  const left = shuffle(step.items);
  const right = shuffle(step.items);
  const card = (w, side) => `
    <button type="button" class="match-card ${side} lang-label" data-match="${side}" data-id="${escapeHtml(w.id)}" data-lang="${side === "en" ? "EN" : "FR"}">
      ${escapeHtml(side === "en" ? w.en : w.fr)}
    </button>`;
  setMain(`
    ${header}
    <div class="progress-track"><div class="progress-fill" id="step-progress" style="width:0%"></div></div>
    <p class="section-sub" style="margin:0 2px 10px">${escapeHtml(t("unit1.matchHint"))}</p>
    <div class="match-board" id="match-board">
      <svg class="match-lines" id="match-lines" aria-hidden="true"></svg>
      <div class="match-col">${left.map((w) => card(w, "en")).join("")}</div>
      <div class="match-col">${right.map((w) => card(w, "fr")).join("")}</div>
    </div>
    <div id="step-footer" class="mt-12"></div>
  `);
}

function renderChoiceStep(header, step) {
  const item = step.items[S.choice.idx];
  if (!S.choice.options) {
    S.choice.options = choiceOptions(item, S.domain);
    S.choice.dir = (S.choice.idx + S.roundIndex) % 2 === 0 ? "fr-en" : "en-fr";
  }
  const opts = S.choice.options;
  const dir = S.choice.dir;
  const isFrToEn = dir === "fr-en";
  const prog = ((S.choice.idx + (S.choice.answered ? 1 : 0)) / step.items.length) * 100;
  const correctVal = isFrToEn ? item.en : item.fr;
  const optVal = (w) => (isFrToEn ? w.en : w.fr);
  const optHtml = opts.map((w, i) => {
    const val = optVal(w);
    let cls = `opt-btn${isFrToEn ? "" : " fr-opt"}`;
    if (S.choice.answered) {
      if (val === correctVal) cls += " is-correct";
      else if (S.choice.chosen === i) cls += " is-wrong";
      else cls += " is-dim";
    }
    const showCn = isFrToEn || S.choice.answered;
    return `<button type="button" class="${cls}" data-choice-option="${i}" ${S.choice.answered ? "disabled" : ""}>
      <span class="opt-main">${escapeHtml(val)}</span>${showCn ? `<span class="opt-cn">${escapeHtml(w.cn)}</span>` : ""}
    </button>`;
  }).join("");
  const chosenVal = S.choice.chosen != null ? optVal(opts[S.choice.chosen]) : "";
  const ok = S.choice.answered && chosenVal === correctVal;
  const noteParts = [];
  if (item.note && item.note !== item.cn) noteParts.push(item.note);
  if (item.frModern) noteParts.push(`今：${item.frModern}`);
  if (item.frSource) noteParts.push(`源：${item.frSource}`);
  const feedback = S.choice.answered
    ? `<div class="feedback ${ok ? "ok" : "bad"}"><strong>${escapeHtml(ok ? t("common.correct") : t("common.wrong"))}</strong>${noteParts.length ? ` · ${escapeHtml(noteParts.join(" · "))}` : ""}</div>`
    : "";
  const footer = S.choice.answered
    ? `<button type="button" class="btn btn-primary btn-block" data-action="next-choice">${escapeHtml(S.choice.idx + 1 < step.items.length ? t("common.next") : nextLabel())} →</button>`
    : "";
  const prompt = isFrToEn ? item.fr : item.en;
  setMain(`
    ${header}
    <div class="progress-track"><div class="progress-fill" style="width:${Math.min(100, Math.max(0, prog))}%"></div></div>
    <section class="choice-box">
      <div class="choice-sub">${escapeHtml(isFrToEn ? t("unit1.choiceQuestionFr") : t("unit1.choiceQuestionEn"))} · ${S.choice.idx + 1} / ${step.items.length}</div>
      <div class="choice-prompt">${escapeHtml(prompt)}</div>
      ${isFrToEn ? "" : `<div class="choice-sub choice-cn">${escapeHtml(item.cn)}</div>`}
      <div class="choice-sub">${escapeHtml(isFrToEn ? t("unit1.choiceHintFr") : t("unit1.choiceHintEn"))}</div>
      <div class="choice-options">${optHtml}</div>
      ${feedback}
    </section>
    <div id="step-footer" class="mt-12">${footer}</div>
  `);
}

/* ---------------- matching logic ---------------- */

function findCard(id, side) {
  return [...document.querySelectorAll(".match-card")].find((el) => el.dataset.id === id && el.dataset.match === side);
}

function drawLine(a, b, cls) {
  const board = document.getElementById("match-board");
  const svg = document.getElementById("match-lines");
  if (!board || !svg || !a || !b) return;
  const br = board.getBoundingClientRect();
  const ar = a.getBoundingClientRect();
  const cr = b.getBoundingClientRect();
  const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
  line.setAttribute("x1", String(ar.right - br.left));
  line.setAttribute("y1", String(ar.top + ar.height / 2 - br.top));
  line.setAttribute("x2", String(cr.left - br.left));
  line.setAttribute("y2", String(cr.top + cr.height / 2 - br.top));
  line.setAttribute("class", cls);
  svg.appendChild(line);
  if (cls === "line-fail") setTimeout(() => line.remove(), 700);
}

function handleMatchClick(el) {
  const side = el.dataset.match;
  const id = el.dataset.id;
  const state = S.match;
  if (!state || state.busy || el.classList.contains("is-matched")) return;
  const step = S.steps[S.stepIndex];
  const word = step.items.find((w) => w.id === id);

  if (side === "en") {
    if (state.selectedEn === id) {
      state.selectedEn = null;
      el.classList.remove("is-selected");
      return;
    }
    state.selectedEn = id;
    document.querySelectorAll(".match-card.en").forEach((c) => c.classList.remove("is-selected"));
    el.classList.add("is-selected");
    return;
  }

  if (!state.selectedEn) {
    toast(t("unit1.matchHint"));
    return;
  }
  const enId = state.selectedEn;
  const enWord = step.items.find((w) => w.id === enId);
  const enCard = findCard(enId, "en");
  const frCard = el;

  if (enId === id) {
    state.matched.add(id);
    state.selectedEn = null;
    enCard?.classList.remove("is-selected");
    enCard?.classList.add("is-matched");
    frCard.classList.remove("is-selected");
    frCard.classList.add("is-matched");
    drawLine(enCard, frCard, "line-ok");
    const pct = (state.matched.size / step.items.length) * 100;
    const bar = document.getElementById("step-progress");
    if (bar) bar.style.width = `${pct}%`;
    if (state.matched.size === step.items.length) {
      const footer = document.getElementById("step-footer");
      if (footer) footer.innerHTML = `<button type="button" class="btn btn-primary btn-block" data-action="advance">${escapeHtml(nextLabel())} →</button>`;
    }
    return;
  }

  // wrong
  state.busy = true;
  S.mistakes += 1;
  const mineFr = el.textContent.trim();
  recordWrong(enWord, mineFr, choiceOptions(enWord, S.domain).map((w) => w.fr));
  enCard?.classList.add("is-wrong");
  frCard.classList.add("is-wrong");
  drawLine(enCard, frCard, "line-fail");
  const roundCount = document.querySelector(".round-count");
  if (roundCount) roundCount.textContent = t("unit1.mistakes", { n: S.mistakes });
  setTimeout(() => {
    enCard?.classList.remove("is-wrong", "is-selected");
    frCard.classList.remove("is-wrong");
    if (state) {
      state.selectedEn = null;
      state.busy = false;
    }
  }, 560);
}

/* ---------------- wrongbook ---------------- */

function recordWrong(word, mine, options, meta = {}) {
  const key = word.id;
  S.sessionWrong[key] = { word, mine };
  addWrong({
    id: `u1:${S.domain.id}:${word.en}`,
    source: "unit1",
    domain: S.domain.id,
    question: meta.question || `${word.en} → ?`,
    correct: meta.correct || word.fr,
    mine,
    options,
    note: word.note && word.note !== word.cn ? word.note : word.cn,
  });
}

/* ---------------- choice logic ---------------- */

function handleChoiceOption(index) {
  const state = S.choice;
  const step = S.steps[S.stepIndex];
  if (!state || state.answered) return;
  const item = step.items[state.idx];
  const isFrToEn = state.dir === "fr-en";
  const chosenWord = state.options[index];
  const chosenVal = isFrToEn ? chosenWord.en : chosenWord.fr;
  const correctVal = isFrToEn ? item.en : item.fr;
  state.answered = true;
  state.chosen = index;
  if (chosenVal !== correctVal) {
    S.mistakes += 1;
    recordWrong(item, chosenVal, state.options.map((w) => (isFrToEn ? w.en : w.fr)), {
      question: `${isFrToEn ? item.fr : item.en} → ?`,
      correct: correctVal,
    });
  }
  renderChoiceStep(
    `<div class="crumbs"><a href="#" data-action="back-learn">← ${escapeHtml(t("unit1.backToLearn"))}</a></div>
     <div class="round-bar"><span class="round-label">${escapeHtml(domainName(S.domain))} · ${escapeHtml(t("unit1.round", { cur: S.roundIndex + 1, total: S.rounds.length }))}</span><span class="round-count">${escapeHtml(t("unit1.mistakes", { n: S.mistakes }))}</span></div>`,
    step,
  );
}

function nextChoice() {
  const state = S.choice;
  const step = S.steps[S.stepIndex];
  if (!state || !state.answered) return;
  if (state.idx + 1 < step.items.length) {
    state.idx += 1;
    state.answered = false;
    state.chosen = null;
    state.options = null;
    state.dir = null;
    renderChoiceStep(
      `<div class="crumbs"><a href="#" data-action="back-learn">← ${escapeHtml(t("unit1.backToLearn"))}</a></div>
       <div class="round-bar"><span class="round-label">${escapeHtml(domainName(S.domain))} · ${escapeHtml(t("unit1.round", { cur: S.roundIndex + 1, total: S.rounds.length }))}</span><span class="round-count">${escapeHtml(t("unit1.mistakes", { n: S.mistakes }))}</span></div>`,
      step,
    );
  } else {
    advance();
  }
}

/* ---------------- flow ---------------- */

function advance() {
  if (S.stepIndex + 1 < S.steps.length) {
    S.stepIndex += 1;
    enterStep();
    renderPlay();
    return;
  }
  if (S.roundIndex + 1 < S.rounds.length) {
    S.roundIndex += 1;
    S.stepIndex = 0;
    S.steps = buildSteps(S.rounds[S.roundIndex]);
    enterStep();
    renderPlay();
    return;
  }
  finishSession();
}

function finishSession() {
  S.view = "result";
  const stars = starsForMistakes(S.mistakes);
  S.resultStars = stars;
  if (!S.practice) bestStar(`unit1:${S.domain.id}`, stars);
  renderResult();
  if (!S.practice) maybeCelebrateLetter("n1");
}

function renderResult() {
  const d = S.domain;
  const wrongWords = Object.values(S.sessionWrong);
  const best = getStar(`unit1:${d.id}`);
  const stars = S.resultStars;
  setMain(`
    <section class="panel result-card">
      <p class="eyebrow" style="margin-bottom:2px">${escapeHtml(t("unit1.eyebrow"))}</p>
      <h2>${escapeHtml(t("unit1.resultTitle"))}</h2>
      <p class="result-sub">${escapeHtml(t("unit1.resultSub", { name: domainName(d) }))}</p>
      <div class="result-stars" aria-label="${stars} / 3">${printStars(stars)}</div>
      <p class="result-sub">${escapeHtml(t("unit1.resultStars", { n: stars }))}</p>
      <div class="result-stats">
        <span class="pill blue">${escapeHtml(t("unit1.mistakes", { n: S.mistakes }))}</span>
        <span class="pill gold">${escapeHtml(t("unit1.best", { n: best }))}</span>
      </div>
      ${S.practice ? "" : `
      <div class="quote-card">
        <div class="q-label">${escapeHtml(t("unit1.quote"))}</div>
        <div class="q-fr">${escapeHtml(d.quote.fr)}</div>
        <div class="q-cn">${escapeHtml(d.quote.cn)}</div>
        <div class="q-author">${escapeHtml(t("unit1.quoteSource", { author: d.quote.author }))}</div>
      </div>`}
      ${wrongWords.length ? `<p class="small muted">${escapeHtml(t("unit1.wrongAdded"))} · ${wrongWords.length}</p>` : `<p class="small ok">${escapeHtml(t("unit1.noWrong"))}</p>`}
      <div class="result-actions mt-12">
        ${wrongWords.length ? `<button type="button" class="btn btn-red" data-action="practice-wrong">${escapeHtml(t("unit1.practiceWrong", { n: wrongWords.length }))}</button>` : ""}
        <button type="button" class="btn btn-primary" data-action="restart-domain">${escapeHtml(t("unit1.startAgain"))}</button>
        <button type="button" class="btn btn-ghost" data-action="back-list">${escapeHtml(t("unit1.backDomains"))}</button>
      </div>
    </section>
  `);
  scrollTop();
}

/* ---------------- events ---------------- */

document.getElementById("main").addEventListener("click", (e) => {
  const actionEl = e.target.closest("[data-action]");
  if (actionEl) {
    const action = actionEl.dataset.action;
    if (action === "open-domain") { openLearn(actionEl.dataset.id); return; }
    if (action === "back-list") { e.preventDefault(); renderList(); return; }
    if (action === "back-learn") { e.preventDefault(); if (S.domain) openLearn(S.domain.id); else renderList(); return; }
    if (action === "start-domain") { startSession(S.domain.words); return; }
    if (action === "restart-domain") { startSession(S.domain.words); return; }
    if (action === "advance") { advance(); return; }
    if (action === "next-choice") { nextChoice(); return; }
    if (action === "practice-wrong") {
      const words = Object.values(S.sessionWrong).map((x) => x.word);
      if (!words.length) { toast(t("unit1.noWrong")); return; }
      startSession(words, { practice: true });
      return;
    }
  }
  const matchEl = e.target.closest("[data-match]");
  if (matchEl) { handleMatchClick(matchEl); return; }
  const choiceEl = e.target.closest("[data-choice-option]");
  if (choiceEl) { handleChoiceOption(Number(choiceEl.dataset.choiceOption)); return; }
});

renderList();
