import {
  boot, t, escapeHtml, getWrongbook, removeWrong, clearWrong, sourceLabel, formatDate,
  toast, setMain, scrollTop, shuffle,
} from "./app.js";

await boot("wrongbook");
document.title = `FRANGLAIS · ${t("wrong.title")}`;

const S = {
  view: "list",
  retest: null,
};

const main = document.getElementById("main");

function renderList() {
  S.view = "list";
  S.retest = null;
  const items = getWrongbook();
  if (!items.length) {
    setMain(`
      <div class="page-head">
        <p class="eyebrow">${escapeHtml(t("wrong.eyebrow"))}</p>
        <h1>${escapeHtml(t("wrong.title"))}</h1>
        <p class="lead">${escapeHtml(t("wrong.subtitle"))}</p>
      </div>
      <section class="empty-state">
        <div class="empty-ico" aria-hidden="true">✓</div>
        <h2>${escapeHtml(t("wrong.empty"))}</h2>
        <p>${escapeHtml(t("wrong.emptyHint"))}</p>
        <div class="btn-row">
          <a class="btn btn-primary" href="index.html#timeline">${escapeHtml(t("wrong.goLearn"))}</a>
          <a class="btn btn-ghost" href="index.html">${escapeHtml(t("wrong.backHome"))}</a>
        </div>
      </section>`);
    scrollTop();
    return;
  }
  setMain(`
    <div class="page-head">
      <p class="eyebrow">${escapeHtml(t("wrong.eyebrow"))}</p>
      <h1>${escapeHtml(t("wrong.title"))}</h1>
      <p class="lead">${escapeHtml(t("wrong.subtitle"))}</p>
    </div>
    <div class="section-head" style="margin-bottom:8px">
      <span class="pill red">${escapeHtml(t("wrong.count", { n: items.length }))}</span>
    </div>
    <div class="wrong-toolbar">
      <button type="button" class="btn btn-primary" data-action="retest">${escapeHtml(t("wrong.retest", { n: items.length }))}</button>
      <button type="button" class="btn btn-ghost" data-action="clear">${escapeHtml(t("wrong.clear"))}</button>
    </div>
    <div class="wrong-list">
      ${items.map((it) => `
        <article class="wrong-item">
          <div class="wrong-item-head">
            <span class="pill blue">${escapeHtml(sourceLabel(it.source || "unit1"))}</span>
            <span class="small muted">${escapeHtml(formatDate(it.ts))}</span>
          </div>
          <div class="wrong-q">${escapeHtml(it.question || "")}</div>
          <div class="wrong-line"><span class="k">${escapeHtml(t("wrong.correct"))}</span><span class="v correct">${escapeHtml(it.correct || "")}</span></div>
          <div class="wrong-line"><span class="k">${escapeHtml(t("wrong.mine"))}</span><span class="v mine">${escapeHtml(it.mine || "")}</span></div>
          ${it.note ? `<div class="wrong-meta"><span>${escapeHtml(it.note)}</span></div>` : ""}
        </article>`).join("")}
    </div>
  `);
  scrollTop();
}

function startRetest() {
  const items = getWrongbook();
  if (!items.length) { renderList(); return; }
  S.view = "retest";
  S.retest = {
    items: items.map((x) => ({ ...x })),
    idx: 0,
    right: 0,
    removed: 0,
    answered: false,
    chosen: null,
    options: null,
  };
  renderRetest();
}

function renderRetest() {
  const r = S.retest;
  if (!r) { renderList(); return; }
  const it = r.items[r.idx];
  if (!it) { finishRetest(); return; }
  if (!r.options) {
    const base = Array.isArray(it.options) && it.options.includes(it.correct)
      ? [...new Set(it.options)]
      : [...new Set([it.correct, it.mine].filter(Boolean))];
    if (!base.includes(it.correct)) base.push(it.correct);
    while (base.length < Math.min(4, base.length + 1) && base.length < 2 && it.mine) base.push(it.mine);
    r.options = shuffle(base);
  }
  const opts = r.options;
  const ok = r.answered && r.chosen != null && opts[r.chosen] === it.correct;
  const optHtml = opts.map((val, i) => {
    let cls = "opt-btn";
    if (r.answered) {
      if (val === it.correct) cls += " is-correct";
      else if (r.chosen === i) cls += " is-wrong";
      else cls += " is-dim";
    }
    return `<button type="button" class="${cls}" data-retest-option="${i}" ${r.answered ? "disabled" : ""}>${escapeHtml(val)}</button>`;
  }).join("");
  const feedback = r.answered
    ? `<div class="feedback ${ok ? "ok" : "bad"} retest-result"><strong>${escapeHtml(ok ? t("wrong.retestCorrect") : t("wrong.retestWrong"))}</strong>${it.note ? ` · ${escapeHtml(it.note)}` : ""}</div>`
    : "";
  const footer = r.answered
    ? `<button type="button" class="btn btn-primary btn-block" data-action="retest-next">${escapeHtml(r.idx + 1 < r.items.length ? t("wrong.next") : t("wrong.finish"))} →</button>`
    : "";
  setMain(`
    <div class="crumbs"><a href="#" data-action="back-list">← ${escapeHtml(t("wrong.title"))}</a></div>
    <div class="quiz-progress-row">
      <span>${escapeHtml(t("wrong.retestTitle"))}</span>
      <span>${escapeHtml(t("wrong.retestProgress", { cur: r.idx + 1, total: r.items.length }))}</span>
    </div>
    <div class="progress-track"><div class="progress-fill" style="width:${((r.idx + (r.answered ? 1 : 0)) / r.items.length) * 100}%"></div></div>
    <section class="retest-card">
      <div class="wrong-item-head" style="justify-content:center">
        <span class="pill blue">${escapeHtml(sourceLabel(it.source || "unit1"))}</span>
      </div>
      <div class="retest-q">${escapeHtml(it.question || "")}</div>
      <div class="retest-sub">${escapeHtml(t("wrong.retestHint"))}</div>
      <div class="quiz-options">${optHtml}</div>
      ${feedback}
    </section>
    <div id="step-footer" class="mt-12">${footer}</div>
  `);
  scrollTop();
}

function chooseRetest(i) {
  const r = S.retest;
  if (!r || r.answered) return;
  const it = r.items[r.idx];
  const val = r.options[i];
  r.answered = true;
  r.chosen = i;
  if (val === it.correct) {
    r.right += 1;
    r.removed += 1;
    removeWrong(it.id);
  }
  renderRetest();
}

function nextRetest() {
  const r = S.retest;
  if (!r || !r.answered) return;
  if (r.idx + 1 < r.items.length) {
    r.idx += 1;
    r.answered = false;
    r.chosen = null;
    r.options = null;
    renderRetest();
  } else {
    finishRetest();
  }
}

function finishRetest() {
  const r = S.retest;
  const remaining = getWrongbook().length;
  setMain(`
    <section class="panel result-card">
      <p class="eyebrow" style="margin-bottom:2px">${escapeHtml(t("wrong.eyebrow"))}</p>
      <h2>${escapeHtml(t("wrong.done"))}</h2>
      <div class="result-stars" aria-hidden="true">${remaining === 0 ? "★★★" : "✓"}</div>
      <p class="result-sub">${escapeHtml(t("wrong.result", { right: r.right, total: r.items.length, removed: r.removed }))}</p>
      <div class="result-stats"><span class="pill blue">${escapeHtml(t("wrong.remaining", { n: remaining }))}</span></div>
      <div class="result-actions mt-12">
        <button type="button" class="btn btn-primary" data-action="back-list">${escapeHtml(t("wrong.title"))}</button>
        <a class="btn btn-ghost" href="index.html#timeline">${escapeHtml(t("wrong.goLearn"))}</a>
        <a class="btn btn-ghost" href="index.html">${escapeHtml(t("wrong.backHome"))}</a>
      </div>
    </section>
  `);
  scrollTop();
}

main.addEventListener("click", (e) => {
  const actionEl = e.target.closest("[data-action]");
  if (actionEl) {
    const action = actionEl.dataset.action;
    if (action === "retest") { startRetest(); return; }
    if (action === "clear") {
      if (window.confirm(t("wrong.clearConfirm"))) {
        clearWrong();
        toast(t("wrong.clearDone"));
        renderList();
      }
      return;
    }
    if (action === "back-list") { e.preventDefault(); renderList(); return; }
    if (action === "retest-next") { nextRetest(); return; }
  }
  const opt = e.target.closest("[data-retest-option]");
  if (opt) chooseRetest(Number(opt.dataset.retestOption));
});

renderList();
