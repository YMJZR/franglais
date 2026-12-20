/* FRANGLAIS · 彩蛋书信
   Three imagined letters unlocked when a chapter's learning activities are all cleared.
   Chapter ids match the narrative ids: n1 (1066), n2 (Hundred Years' War), n3 (modern world). */
import { KEYS, readJSON, writeJSON, getStars, getLang, t, escapeHtml } from "./app.js";

export const LETTER_IDS = ["n1", "n2", "n3"];

const LETTERS = {
  n1: {
    seal: "W",
    tone: "blue",
    frSignature: "Guillaume, duc de Normandie et roi d'Angleterre",
    title: {
      zh: "来自威廉的信",
      en: "A letter from William",
      fr: "Lettre de Guillaume",
    },
    subtitle: {
      zh: "1066 · 诺曼征服之后",
      en: "1066 · After the Norman Conquest",
      fr: "1066 · Après la conquête normande",
    },
    greeting: {
      zh: "致完成诺曼征服的你：",
      en: "To you who have crossed 1066:",
      fr: "À toi qui as franchi l'année 1066 :",
    },
    body: {
      zh: "恭喜你渡过了 1066 年的海峡。你已看见：宫廷与法庭说法语，教会用拉丁语，平民仍讲英语——词语的分布，就是权力的分布。往后几百年，法语词源源不断进入英语：crown、castle、justice……语言不是中立的，它记下谁统治、谁被统治。",
      en: "Congratulations — you have crossed the Channel of 1066. You have seen it: the court and the courts of law spoke French, the Church used Latin, and ordinary people still spoke English. Where words are distributed, power is distributed. Over the centuries that followed, French words poured into English: crown, castle, justice… Language is never neutral; it records who rules and who is ruled.",
      fr: "Félicitations : tu as traversé la Manche de 1066. Tu l'as vu : la cour et les tribunaux parlaient français, l'Église usait du latin, le peuple continuait de parler anglais — la répartition des mots est la carte du pouvoir. Pendant les siècles suivants, les mots français affluèrent en anglais : crown, castle, justice… La langue n'est jamais neutre : elle retient qui gouverne et qui est gouverné.",
    },
    signName: {
      zh: "——征服者威廉",
      en: "— William the Conqueror",
      fr: "— Guillaume le Conquérant",
    },
    note: {
      zh: "想象书信 · 以征服者威廉的口吻写成",
      en: "Imagined letter · written in the voice of William the Conqueror",
      fr: "Lettre imaginaire · écrite dans la voix de Guillaume le Conquérant",
    },
  },
  n2: {
    seal: "J",
    tone: "red",
    frSignature: "Jeanne d'Arc, la Pucelle d'Orléans",
    title: {
      zh: "来自贞德的信",
      en: "A letter from Joan of Arc",
      fr: "Lettre de Jeanne d'Arc",
    },
    subtitle: {
      zh: "1429 · 百年战争",
      en: "1429 · The Hundred Years' War",
      fr: "1429 · La guerre de Cent Ans",
    },
    greeting: {
      zh: "致走完百年战争的你：",
      en: "To you who have walked through the Hundred Years' War:",
      fr: "À toi qui as traversé la guerre de Cent Ans :",
    },
    body: {
      zh: "恭喜你走到这里。1429 年，我们在兰斯为查理七世加冕。战争让英格兰退回海峡对岸，也让“法兰西”从国王的领地变成法国人共同的名字；两种语言各自前行，才有了那些形近而义异的“假兄弟”。",
      en: "Congratulations on making it this far. In 1429 we crowned Charles VII at Reims. The war pushed England back across the Channel, and turned “France” from a king's domain into a name shared by a people. The two languages went their separate ways — and that is how those look-alike words with different meanings, the “false friends”, came to be.",
      fr: "Félicitations pour être arrivé jusqu'ici. En 1429, nous avons sacré Charles VII à Reims. La guerre a repoussé l'Angleterre au-delà de la Manche et a fait de la « France » le nom partagé d'un peuple plutôt que le domaine d'un roi ; les deux langues ont suivi leur propre chemin, et c'est ainsi que sont nés ces « faux amis » qui se ressemblent tant.",
    },
    signName: {
      zh: "——圣女贞德",
      en: "— Joan of Arc",
      fr: "— Jeanne d'Arc",
    },
    note: {
      zh: "想象书信 · 贞德于 1431 年殉难，百年战争至 1453 年结束；此信为文学化虚构。",
      en: "Imagined letter · Joan died in 1431, while the Hundred Years' War ended in 1453; this letter is literary fiction.",
      fr: "Lettre imaginaire · Jeanne meurt en 1431, la guerre de Cent Ans s'achève en 1453 ; cette lettre est une fiction littéraire.",
    },
  },
  n3: {
    seal: "A",
    tone: "gold",
    frSignature: "Académie française",
    title: {
      zh: "来自法兰西学士院的信",
      en: "A letter from the Académie française",
      fr: "Lettre de l'Académie française",
    },
    subtitle: {
      zh: "现代世界 · 1945—今",
      en: "The modern world · 1945–today",
      fr: "Le monde contemporain · 1945–aujourd'hui",
    },
    greeting: {
      zh: "致完成现代世界的你：",
      en: "To you who have reached the modern world:",
      fr: "À toi qui as atteint le monde contemporain :",
    },
    body: {
      zh: "恭喜你走到今天。英语词随着屏幕与街头进入法语：email、week-end、shopping……我们为它们取过 courriel、ordinateur、logiciel 这样的法语名字：有的留了下来，有的无人再提。语言会变，也会有人为它取名；词的去留，正写着时代的样子。",
      en: "Congratulations on making it to today. English words enter French through screens and streets: email, week-end, shopping… We have given them French names — courriel, ordinateur, logiciel: some stayed, and some are no longer remembered. Language changes, and some people keep naming things; which words stay and which disappear records the shape of an age.",
      fr: "Félicitations pour être arrivé jusqu'à aujourd'hui. Les mots anglais entrent en français par les écrans et par la rue : email, week-end, shopping… Nous leur avons donné des noms français — courriel, ordinateur, logiciel : certains sont restés, d'autres ne disent plus rien à personne. La langue change, et certains s'obstinent à la nommer ; le sort des mots écrit l'époque.",
    },
    signName: {
      zh: "——法兰西学士院",
      en: "— The Académie française",
      fr: "— Académie française",
    },
    note: {
      zh: "想象书信 · 以法兰西学士院的口吻写成",
      en: "Imagined letter · written in the voice of the Académie française",
      fr: "Lettre imaginaire · écrite dans la voix de l'Académie française",
    },
  },
};

function pick(obj) {
  const lang = getLang();
  return obj[lang] || obj.zh;
}

export function letterMeta(id) {
  const l = LETTERS[id];
  if (!l) return null;
  return {
    id,
    seal: l.seal,
    tone: l.tone,
    title: pick(l.title),
    subtitle: pick(l.subtitle),
    frSignature: l.frSignature,
  };
}

/* ---------------- completion & storage ---------------- */

function done(stars, key) {
  return Number(stars[key] || 0) > 0;
}

export function chapterComplete(id) {
  const s = getStars();
  if (id === "n1") {
    const u1 = Object.keys(s).filter((k) => k.startsWith("unit1:") && done(s, k)).length;
    const u2 = Object.keys(s).filter((k) => k.startsWith("unit2:") && done(s, k)).length;
    return u1 >= 9 && u2 >= 21;
  }
  if (id === "n2") return Array.from({ length: 8 }, (_, i) => done(s, `faux:l${i + 1}`)).every(Boolean);
  if (id === "n3") return Array.from({ length: 8 }, (_, i) => done(s, `modern:l${i + 1}`)).every(Boolean);
  return false;
}

function getSeen() {
  const v = readJSON(KEYS.letters, {});
  return v && typeof v === "object" && !Array.isArray(v) ? v : {};
}

export function isLetterSeen(id) {
  return Boolean(getSeen()[id]);
}

function markSeen(id) {
  const s = getSeen();
  if (!s[id]) {
    s[id] = Date.now();
    writeJSON(KEYS.letters, s);
  }
}

export function unlockedCount() {
  return LETTER_IDS.filter((id) => chapterComplete(id)).length;
}

export function letterState(id) {
  if (!chapterComplete(id)) return "locked";
  return isLetterSeen(id) ? "seen" : "new";
}

/* ---------------- fireworks ---------------- */

function startFireworks(canvas, { duration = 4300 } = {}) {
  const ctx = canvas.getContext && canvas.getContext("2d");
  if (!ctx) return () => {};
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let w = 0;
  let h = 0;
  const resize = () => {
    w = window.innerWidth || 390;
    h = window.innerHeight || 700;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener("resize", resize);

  const PALETTE = ["#FFD166", "#E63946", "#FFFFFF", "#7FB3FF", "#F4A261", "#8CE99A", "#FF9EC4"];
  const bursts = [0, 240, 480, 740, 1000, 1280, 1600, 1950, 2350, 2800, 3250];
  let bi = 0;
  let particles = [];
  let last = performance.now();
  const start = last;
  let raf = 0;
  let stopped = false;

  function burst() {
    const cx = w * (0.16 + Math.random() * 0.68);
    const cy = h * (0.16 + Math.random() * 0.3);
    const c1 = PALETTE[(Math.random() * PALETTE.length) | 0];
    let c2 = PALETTE[(Math.random() * PALETTE.length) | 0];
    if (c2 === c1) c2 = "#FFFFFF";
    const count = 46 + ((Math.random() * 18) | 0);
    const ring = Math.random() < 0.35;
    const baseSpeed = ring ? 150 + Math.random() * 40 : 90 + Math.random() * 130;
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + Math.random() * 0.18;
      const sp = ring ? baseSpeed + (Math.random() - 0.5) * 26 : baseSpeed * (0.35 + Math.random() * 0.85);
      const life = 0.85 + Math.random() * 0.75;
      const r0 = 8 + Math.random() * 16;
      particles.push({
        x: cx + Math.cos(a) * r0, y: cy + Math.sin(a) * r0, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        life, max: life, r: 1.3 + Math.random() * 1.7,
        color: i % 2 ? c1 : c2,
      });
    }
  }

  function frame(now) {
    if (stopped) return;
    const t = now - start;
    const dt = Math.min(0.04, Math.max(0.001, (now - last) / 1000));
    last = now;
    while (bi < bursts.length && t >= bursts[bi]) { burst(); bi++; }

    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = "rgba(0,0,0,0.24)";
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";
    for (const p of particles) {
      p.vy += 92 * dt;
      p.vx *= 0.986;
      p.vy *= 0.986;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) continue;
      const k = Math.max(0, p.life / p.max);
      ctx.globalAlpha = k * 0.88;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * (0.6 + k * 0.6), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    particles = particles.filter((p) => p.life > 0);

    if (t < duration) {
      raf = requestAnimationFrame(frame);
    } else {
      stopped = true;
      ctx.clearRect(0, 0, w, h);
    }
  }
  raf = requestAnimationFrame(frame);

  return () => {
    stopped = true;
    cancelAnimationFrame(raf);
    window.removeEventListener("resize", resize);
    ctx.clearRect(0, 0, w, h);
  };
}

/* ---------------- letter overlay ---------------- */

export function openLetter(id, { onClose } = {}) {
  const l = LETTERS[id];
  if (!l || !chapterComplete(id)) return false;
  const lang = getLang();
  const firstTime = !isLetterSeen(id);
  const reduced = Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const prevFocus = document.activeElement;

  const overlay = document.createElement("div");
  overlay.className = "letter-overlay";
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.setAttribute("aria-labelledby", "letter-title");
  overlay.innerHTML = `
    <canvas class="fireworks-canvas" aria-hidden="true"></canvas>
    <div class="letter-fire-banner" aria-hidden="true">
      <span class="lfb-kicker">${escapeHtml(t("letter.bannerKicker"))}</span>
      <span class="lfb-title">${escapeHtml(t("letter.bannerTitle"))}</span>
      <span class="lfb-sub">${escapeHtml(t("letter.bannerSub"))}</span>
    </div>
    <div class="letter-stage">
      <article class="letter-paper">
        <div class="letter-top">
          <span class="letter-seal ${escapeHtml(l.tone)}" aria-hidden="true">${escapeHtml(l.seal)}</span>
          <span class="letter-imagined">${escapeHtml(t("letter.imagined"))}</span>
        </div>
        <p class="letter-eyebrow">${escapeHtml(t("letter.eyebrow"))}</p>
        <h2 class="letter-title" id="letter-title">${escapeHtml(pick(l.title))}</h2>
        <p class="letter-date">${escapeHtml(pick(l.subtitle))}</p>
        <div class="letter-rule" aria-hidden="true"><span></span></div>
        <p class="letter-greeting">${escapeHtml(pick(l.greeting))}</p>
        <p class="letter-body">${escapeHtml(pick(l.body))}</p>
        <div class="letter-sign">
          <span class="letter-sign-name">${escapeHtml(pick(l.signName))}</span>
          <span class="letter-sign-fr">${escapeHtml(l.frSignature)}</span>
        </div>
        <p class="letter-note">${escapeHtml(pick(l.note))}</p>
      </article>
      <button type="button" class="btn btn-primary btn-block letter-close-btn">${escapeHtml(t("letter.close"))}</button>
    </div>`;

  document.body.appendChild(overlay);
  document.body.classList.add("letter-open");
  requestAnimationFrame(() => overlay.classList.add("is-open"));

  let cancelFw = () => {};
  let revealTimer = 0;
  let revealed = false;
  let closed = false;

  const reveal = () => {
    if (revealed || closed) return;
    revealed = true;
    overlay.classList.add("is-letter");
    if (!isLetterSeen(id)) markSeen(id);
    const btn = overlay.querySelector(".letter-close-btn");
    if (btn) btn.focus({ preventScroll: true });
  };

  const close = () => {
    if (closed) return;
    closed = true;
    clearTimeout(revealTimer);
    cancelFw();
    document.removeEventListener("keydown", onKey);
    overlay.classList.remove("is-open");
    document.body.classList.remove("letter-open");
    setTimeout(() => overlay.remove(), 280);
    if (prevFocus && typeof prevFocus.focus === "function") {
      try { prevFocus.focus({ preventScroll: true }); } catch { /* ignore */ }
    }
    if (typeof onClose === "function") onClose();
  };

  const onKey = (e) => { if (e.key === "Escape" && revealed) close(); };
  document.addEventListener("keydown", onKey);
  overlay.querySelector(".letter-close-btn").addEventListener("click", close);
  overlay.addEventListener("click", (e) => { if (e.target === overlay && revealed) close(); });

  if (firstTime && !reduced) {
    const canvas = overlay.querySelector(".fireworks-canvas");
    cancelFw = startFireworks(canvas, { duration: 4300 });
    revealTimer = window.setTimeout(reveal, 2050);
  } else {
    reveal();
  }
  return true;
}

/** Show the fireworks + letter if this chapter has just been completed and the letter is still unread. */
export function maybeCelebrateLetter(id, opts = {}) {
  if (!chapterComplete(id) || isLetterSeen(id)) return false;
  return openLetter(id, opts);
}
