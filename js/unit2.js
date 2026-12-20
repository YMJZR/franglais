import {
  boot, t, escapeHtml, shuffle, pickN, printStars, bestStar, getStar, addWrong,
  toast, setMain, scrollTop, starsForMistakes,
} from "./app.js";
import { maybeCelebrateLetter } from "./letters.js";

const data = await boot("learn");
document.title = `FRANGLAIS · ${t("unit2.title")}`;

const S = {
  view: "list",
  affix: null,
  quiz: null,
};

function currentAffixIndex() {
  return data.affixes.findIndex((a) => a.id === S.affix.id);
}

function renderList() {
  S.view = "list";
  S.affix = null;
  const prefixes = data.affixes.filter((a) => a.type === "prefix");
  const suffixes = data.affixes.filter((a) => a.type === "suffix");
  const card = (a) => {
    const st = getStar(`unit2:${a.id}`);
    return `<button type="button" class="affix-card ${a.type}" data-action="open-affix" data-id="${escapeHtml(a.id)}">
      <span class="a-name">${escapeHtml(a.affix)}</span>
      <span class="a-meaning">${escapeHtml(a.meaning)}</span>
      <span class="a-foot">
        <span class="a-stars" aria-label="${st} / 3">${printStars(st)}</span>
        <span class="a-best">${st ? escapeHtml(t("unit2.best", { n: st })) : ""}</span>
      </span>
    </button>`;
  };
  setMain(`
    <div class="page-head">
      <p class="eyebrow">${escapeHtml(t("unit2.eyebrow"))}</p>
      <h1>${escapeHtml(t("unit2.title"))}</h1>
      <p class="lead">${escapeHtml(t("unit2.subtitle"))}</p>
    </div>
    <button type="button" class="btn btn-soft btn-block" data-action="random-affix">🎲 ${escapeHtml(t("unit2.random"))}</button>
    <h2 class="affix-group-title">${escapeHtml(t("unit2.prefixes"))}</h2>
    <div class="affix-grid">${prefixes.map(card).join("")}</div>
    <h2 class="affix-group-title">${escapeHtml(t("unit2.suffixes"))}</h2>
    <div class="affix-grid">${suffixes.map(card).join("")}</div>
    <p class="footnote">${escapeHtml(t("unit2.subtitle"))}</p>
  `);
  scrollTop();
}

function openLearn(id) {
  const a = data.affixes.find((x) => x.id === id);
  if (!a) return;
  S.affix = a;
  S.view = "learn";
  const st = getStar(`unit2:${a.id}`);
  const examples = a.examples.map((ex) => `
    <div class="example-item">
      <div class="example-line">
        <span class="ex-en">${escapeHtml(ex.en)}</span>
        <span class="ex-arrow">→</span>
        <span class="ex-fr">${escapeHtml(ex.fr)}</span>
        <span class="ex-cn">${escapeHtml(ex.cn)}</span>
      </div>
      ${ex.note ? `<div class="example-note">${escapeHtml(ex.note)}</div>` : ""}
    </div>`).join("");
  setMain(`
    <div class="crumbs"><a href="#" data-action="back-list">← ${escapeHtml(t("unit2.backList"))}</a></div>
    <div class="page-head">
      <p class="eyebrow">${escapeHtml(t("unit2.eyebrow"))} · ${escapeHtml(t("unit2.learnTitle"))}</p>
      <h1>${escapeHtml(t("unit2.learnTitle"))}</h1>
    </div>
    <section class="panel affix-head-card ${a.type}">
      <div class="affix-big">${escapeHtml(a.affix)}</div>
      <div class="affix-fr">${escapeHtml(t("unit2.meaning"))}：${escapeHtml(a.meaning)}</div>
      <div class="affix-intro">${escapeHtml(a.intro)}</div>
      ${st ? `<div class="mt-8"><span class="pill gold">${escapeHtml(t("unit2.best", { n: st }))}</span></div>` : ""}
    </section>
    <div class="section-head mt-16" style="margin-bottom:6px">
      <h2 style="font-size:19px">${escapeHtml(t("unit2.examples"))}</h2>
    </div>
    <div class="example-list">${examples}</div>
    <div class="btn-row mt-12">
      <button type="button" class="btn btn-primary" data-action="start-quiz">${escapeHtml(t("unit2.startQuiz"))}</button>
      <button type="button" class="btn btn-ghost" data-action="back-list">${escapeHtml(t("unit2.backList"))}</button>
    </div>
  `);
  scrollTop();
}

/* ---------------- quiz ---------------- */

function buildQuiz(a) {
  const ex = a.examples;
  const meaning = (i) => ({
    type: "meaning",
    exIndex: i,
    options: shuffle([ex[i].cn, ...pickN(ex.filter((_, j) => j !== i).map((e) => e.cn), 3)]),
  });
  const reverse = (i) => ({
    type: "reverse",
    exIndex: i,
    options: shuffle([ex[i].fr, ...pickN(ex.filter((_, j) => j !== i).map((e) => e.fr), 3)]),
  });
  return [meaning(0), reverse(1), meaning(2), reverse(3), { type: "match", options: null }];
}

function startQuiz() {
  const a = S.affix;
  S.quiz = {
    items: buildQuiz(a),
    idx: 0,
    answered: false,
    chosen: null,
    mistakes: 0,
    match: null,
  };
  S.view = "quiz";
  renderQuiz();
}

function renderQuiz() {
  const a = S.affix;
  const q = S.quiz;
  if (!q) return;
  const item = q.items[q.idx];
  if (!item) { finishQuiz(); return; }
  const header = `
    <div class="crumbs"><a href="#" data-action="back-learn">← ${escapeHtml(t("unit2.learnTitle"))}</a></div>
    <div class="round-bar">
      <span class="round-label">${escapeHtml(a.affix)} · ${escapeHtml(t("unit2.quizTitle"))}</span>
      <span class="round-count">${escapeHtml(t("unit2.question", { cur: q.idx + 1, total: q.items.length }))}</span>
    </div>
    <div class="progress-track"><div class="progress-fill" style="width:${((q.idx + (q.answered || item.type === "match" && q.match?.matched.size === 5 ? 1 : 0)) / q.items.length) * 100}%"></div></div>`;
  if (item.type === "match") {
    renderMatchQuiz(header, item);
  } else {
    renderMcq(header, item);
  }
}

function typeLabel(item) {
  return item.type === "meaning" ? t("unit2.qMeaning") : item.type === "reverse" ? t("unit2.qReverse") : t("unit2.qMatch");
}

function renderMcq(header, item) {
  const a = S.affix;
  const q = S.quiz;
  const ex = a.examples[item.exIndex];
  const isMeaning = item.type === "meaning";
  const prompt = isMeaning ? ex.fr : ex.cn;
  const ask = isMeaning ? t("unit2.chooseMeaning") : t("unit2.chooseWord");
  const opts = item.options;
  const correct = isMeaning ? ex.cn : ex.fr;
  const chosenVal = q.chosen != null ? opts[q.chosen] : null;
  const ok = q.answered && chosenVal === correct;
  const optsHtml = opts.map((val, i) => {
    let cls = `opt-btn${isMeaning ? "" : " fr-opt"}`;
    if (q.answered) {
      if (val === correct) cls += " is-correct";
      else if (q.chosen === i) cls += " is-wrong";
      else cls += " is-dim";
    }
    return `<button type="button" class="${cls}" data-quiz-option="${i}" ${q.answered ? "disabled" : ""}>${escapeHtml(val)}</button>`;
  }).join("");
  const feedback = q.answered
    ? `<div class="feedback ${ok ? "ok" : "bad"}"><strong>${escapeHtml(ok ? t("unit2.correct") : t("unit2.wrong"))}</strong> · ${escapeHtml(isMeaning ? `${ex.fr} = ${ex.cn}` : `${ex.cn} = ${ex.fr}`)}</div>
       <div class="explain-box"><b>${escapeHtml(t("unit2.explanation"))}：</b>${escapeHtml(a.affix)} = ${escapeHtml(a.meaning)} · ${escapeHtml(ex.note || "")}</div>`
    : "";
  const footer = q.answered
    ? `<button type="button" class="btn btn-primary btn-block" data-action="quiz-next">${escapeHtml(q.idx + 1 < q.items.length ? t("unit2.next") : t("unit2.finish"))} →</button>`
    : "";
  setMain(`
    ${header}
    <section class="quiz-card">
      <div class="quiz-topline">
        <span class="pill blue">${escapeHtml(typeLabel(item))}</span>
        <span class="small muted">${escapeHtml(a.affix)} · ${escapeHtml(a.meaning)}</span>
      </div>
      <div class="quiz-prompt ${isMeaning ? "fr" : "zh"}">${escapeHtml(prompt)}</div>
      <div class="quiz-ask">${escapeHtml(ask)}</div>
      <div class="quiz-options">${optsHtml}</div>
      ${feedback}
    </section>
    <div id="step-footer" class="mt-12">${footer}</div>
  `);
  scrollTop();
}

function renderMatchQuiz(header, item) {
  const a = S.affix;
  const q = S.quiz;
  if (!q.match) q.match = { selectedEn: null, matched: new Set(), busy: false };
  const state = q.match;
  const left = shuffle(a.examples.map((e, i) => ({ ...e, i })));
  const right = shuffle(a.examples.map((e, i) => ({ ...e, i })));
  const done = state.matched.size;
  const card = (e, side) => `
    <button type="button" class="match-card ${side} lang-label" data-u2-match="${side}" data-ex-index="${e.i}" data-lang="${side === "en" ? "EN" : "FR"}" ${state.matched.has(e.i) ? "disabled" : ""}>
      ${escapeHtml(side === "en" ? e.en : e.fr)}
    </button>`;
  const footer = done === a.examples.length
    ? `<button type="button" class="btn btn-primary btn-block" data-action="quiz-next">${escapeHtml(t("unit2.finish"))} →</button>`
    : "";
  setMain(`
    ${header}
    <section class="quiz-card">
      <div class="quiz-topline">
        <span class="pill red">${escapeHtml(t("unit2.qMatch"))}</span>
        <span class="small muted">${escapeHtml(a.affix)} · ${escapeHtml(a.meaning)}</span>
      </div>
      <div class="quiz-ask">${escapeHtml(t("unit2.matchPairs"))} · ${escapeHtml(t("unit2.pairHint"))}</div>
      <div class="match-board mini-match" id="match-board">
        <div class="match-col">${left.map((e) => card(e, "en")).join("")}</div>
        <div class="match-col">${right.map((e) => card(e, "fr")).join("")}</div>
      </div>
      <div class="feedback ok mt-12" id="u2-match-feedback">${escapeHtml(t("unit2.pairHint"))} (${done}/${a.examples.length})</div>
      <div class="explain-box" id="u2-match-explain" hidden></div>
    </section>
    <div id="step-footer" class="mt-12">${footer}</div>
  `);
  scrollTop();
}

function handleMcqOption(i) {
  const q = S.quiz;
  const item = q.items[q.idx];
  if (!q || q.answered || !item || item.type === "match") return;
  const a = S.affix;
  const ex = a.examples[item.exIndex];
  const isMeaning = item.type === "meaning";
  const chosenVal = item.options[i];
  const correct = isMeaning ? ex.cn : ex.fr;
  q.answered = true;
  q.chosen = i;
  if (chosenVal !== correct) {
    q.mistakes += 1;
    addWrong({
      id: `u2:${a.id}:${ex.en}`,
      source: "unit2",
      affixId: a.id,
      question: isMeaning ? `${ex.fr} → ?` : `${ex.cn} → ?`,
      correct,
      mine: chosenVal,
      options: item.options,
      note: `${a.affix} = ${a.meaning} · ${ex.note || ""}`,
    });
  }
  renderQuiz();
}

function recordMatchWrong(ex, mine) {
  const a = S.affix;
  const options = shuffle([ex.fr, ...pickN(a.examples.filter((e) => e.en !== ex.en).map((e) => e.fr), 3)]);
  addWrong({
    id: `u2:${a.id}:${ex.en}`,
    source: "unit2",
    affixId: a.id,
    question: `${ex.en} → ?`,
    correct: ex.fr,
    mine,
    options,
    note: `${a.affix} = ${a.meaning} · ${ex.note || ""}`,
  });
}

function handleMatchClick(el) {
  const q = S.quiz;
  const state = q?.match;
  if (!state || state.busy || el.disabled) return;
  const side = el.dataset.u2Match;
  const idx = Number(el.dataset.exIndex);
  const a = S.affix;
  if (side === "en") {
    state.selectedEn = state.selectedEn === idx ? null : idx;
    document.querySelectorAll(".mini-match .match-card.en").forEach((c) => c.classList.remove("is-selected"));
    if (state.selectedEn != null) el.classList.add("is-selected");
    return;
  }
  if (state.selectedEn == null) {
    toast(t("unit2.pairHint"));
    return;
  }
  const enIdx = state.selectedEn;
  if (enIdx === idx) {
    state.matched.add(idx);
    state.selectedEn = null;
    document.querySelectorAll(`.mini-match .match-card[data-ex-index="${idx}"]`).forEach((c) => {
      c.classList.remove("is-selected");
      c.classList.add("is-matched");
      c.disabled = true;
    });
    const done = state.matched.size;
    const bar = document.querySelector(".progress-fill");
    if (bar) bar.style.width = `${(done / a.examples.length) * 100}%`;
    const fb = document.getElementById("u2-match-feedback");
    if (fb) fb.textContent = `${t("unit2.pairHint")} (${done}/${a.examples.length})`;
    const exBox = document.getElementById("u2-match-explain");
    if (exBox) exBox.hidden = true;
    if (done === a.examples.length) {
      const footer = document.getElementById("step-footer");
      if (footer) footer.innerHTML = `<button type="button" class="btn btn-primary btn-block" data-action="quiz-next">${escapeHtml(t("unit2.finish"))} →</button>`;
    }
    return;
  }
  // wrong pair
  state.busy = true;
  q.mistakes += 1;
  const enEx = a.examples[enIdx];
  const frEx = a.examples[idx];
  recordMatchWrong(enEx, frEx.fr);
  const exBox = document.getElementById("u2-match-explain");
  if (exBox) {
    exBox.hidden = false;
    exBox.innerHTML = `<b>${escapeHtml(t("unit2.explanation"))}：</b>${escapeHtml(enEx.en)} = ${escapeHtml(enEx.fr)} · ${escapeHtml(enEx.note || "")}`;
  }
  const enEl = [...document.querySelectorAll(".mini-match .match-card.en")].find((c) => Number(c.dataset.exIndex) === enIdx);
  enEl?.classList.add("is-wrong");
  el.classList.add("is-wrong");
  setTimeout(() => {
    if (q.match) {
      q.match.selectedEn = null;
      q.match.busy = false;
    }
    enEl?.classList.remove("is-wrong", "is-selected");
    el.classList.remove("is-wrong");
  }, 560);
}

function quizNext() {
  const q = S.quiz;
  if (!q) return;
  const item = q.items[q.idx];
  if (item.type !== "match" && !q.answered) return;
  if (item.type === "match" && q.match?.matched.size !== S.affix.examples.length) return;
  if (q.idx + 1 < q.items.length) {
    q.idx += 1;
    q.answered = false;
    q.chosen = null;
    q.match = null;
    renderQuiz();
  } else {
    finishQuiz();
  }
}

function finishQuiz() {
  const a = S.affix;
  const stars = starsForMistakes(S.quiz.mistakes);
  bestStar(`unit2:${a.id}`, stars);
  S.view = "summary";
  const examples = a.examples.map((ex) => `
    <div class="example-item">
      <div class="example-line">
        <span class="ex-en">${escapeHtml(ex.en)}</span>
        <span class="ex-arrow">→</span>
        <span class="ex-fr">${escapeHtml(ex.fr)}</span>
        <span class="ex-cn">${escapeHtml(ex.cn)}</span>
      </div>
      ${ex.note ? `<div class="example-note">${escapeHtml(ex.note)}</div>` : ""}
    </div>`).join("");
  setMain(`
    <section class="summary-card">
      <div class="sum-head">
        <div class="sum-affix">${escapeHtml(a.affix)}</div>
        <div class="sum-stars" aria-label="${stars} / 3">${printStars(stars)}</div>
        <p class="small muted">${escapeHtml(t("unit2.starsEarned", { n: stars }))} · ${escapeHtml(t("unit2.mistakes", { n: S.quiz.mistakes }))}</p>
      </div>
      <div class="summary-rule"><b>${escapeHtml(t("unit2.rule"))}：</b>${escapeHtml(a.affix)} = ${escapeHtml(a.meaning)}。<br>${escapeHtml(a.intro)}</div>
      <div class="section-head mt-16" style="margin-bottom:6px"><h2 style="font-size:19px">${escapeHtml(t("unit2.review"))}</h2></div>
      <div class="example-list">${examples}</div>
      <div class="result-actions mt-12">
        <button type="button" class="btn btn-primary" data-action="again">${escapeHtml(t("unit2.again"))}</button>
        <button type="button" class="btn btn-soft" data-action="next-affix">${escapeHtml(t("unit2.nextAffix"))} →</button>
        <button type="button" class="btn btn-ghost" data-action="back-list">${escapeHtml(t("unit2.backList"))}</button>
      </div>
    </section>
  `);
  scrollTop();
  maybeCelebrateLetter("n1");
}

/* ---------------- events ---------------- */

document.getElementById("main").addEventListener("click", (e) => {
  const actionEl = e.target.closest("[data-action]");
  if (actionEl) {
    const action = actionEl.dataset.action;
    if (action === "open-affix") { openLearn(actionEl.dataset.id); return; }
    if (action === "random-affix") {
      const pool = S.affix ? data.affixes.filter((a) => a.id !== S.affix.id) : data.affixes;
      const a = pool[Math.floor(Math.random() * pool.length)];
      openLearn(a.id);
      return;
    }
    if (action === "back-list") { e.preventDefault(); renderList(); return; }
    if (action === "back-learn") { e.preventDefault(); if (S.affix) openLearn(S.affix.id); else renderList(); return; }
    if (action === "start-quiz") { startQuiz(); return; }
    if (action === "quiz-next") { quizNext(); return; }
    if (action === "again") { startQuiz(); return; }
    if (action === "next-affix") {
      const i = currentAffixIndex();
      const next = data.affixes[(i + 1) % data.affixes.length];
      openLearn(next.id);
      return;
    }
  }
  const opt = e.target.closest("[data-quiz-option]");
  if (opt) { handleMcqOption(Number(opt.dataset.quizOption)); return; }
  const matchEl = e.target.closest("[data-u2-match]");
  if (matchEl) { handleMatchClick(matchEl); return; }
});

renderList();
