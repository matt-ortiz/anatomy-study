// AP Business Unit 2: Marketing. A guided course rather than a quiz configurator:
// short lessons (read a little, then get checked on it), a mixed daily review that
// brings items back on a schedule, a practice exam, and free-response practice.
// Data comes from content.js and lessons.js.
(() => {
  "use strict";

  const app = document.getElementById("app");
  const UNIT = window.UNIT;
  const G = window.GLOSSARY;
  const ALIASES = window.ALIASES || {};
  const LESSONS = window.LESSONS;
  const NOTES = window.SLIDE_NOTES;
  const MATCH_SETS = window.MATCH_SETS;
  const FRQS = window.FRQS;
  const SECTIONS = UNIT.sections;
  const SEC_NAME = Object.fromEntries(SECTIONS.map(s => [s.id, s.name]));
  const SEC = Object.fromEntries(SECTIONS.map(s => [s.id, s]));
  const secStyle = id => `style="--sec:${SEC[id].color}"`;
  // A progress ring: percentage in the middle, optional small label under it.
  const ring = (pct, label = "") => `<div class="c-ring" role="img" aria-label="${pct}%${label ? ` ${label}` : ""}">
      <svg viewBox="0 0 120 120"><circle class="track" cx="60" cy="60" r="50"/>
        ${pct ? `<circle class="fill" cx="60" cy="60" r="50" pathLength="100" stroke-dasharray="${pct} 100" transform="rotate(-90 60 60)"/>` : ""}</svg>
      <div class="c-ring-text"><b>${pct}%</b>${label ? `<span>${label}</span>` : ""}</div></div>`;

  // ---------- Helpers ----------
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const shuffle = arr => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const sample = (arr, n) => shuffle(arr).slice(0, n);
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const missText = n => `${n} miss${n === 1 ? "" : "es"}`;
  const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
  const store = {
    get(key, fallback) {
      try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
      catch { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode etc. */ }
    },
  };

  // ---------- Items ----------
  // Two kinds of thing get tracked: written questions (q) and vocabulary terms (v).
  const QS = window.CONCEPT_QUESTIONS.map(c => ({ kind: "q", key: `Q:${c.id}`, sec: c.topic, c }));
  const VS = Object.keys(G).map(term => ({ kind: "v", key: `V:${term}`, sec: G[term].topic, term }));
  const ITEMS = [...QS, ...VS];
  const Q_BY_ID = Object.fromEntries(QS.map(it => [it.c.id, it]));
  const V_BY_TERM = Object.fromEntries(VS.map(it => [it.term, it]));
  const itemsIn = sec => ITEMS.filter(it => it.sec === sec);

  // ---------- Progress ----------
  // Each item sits in a box. A right answer moves it up a box and pushes its next review
  // further out; a miss sends it back to box 0, due now. Box 2 or higher counts as mastered.
  const SRS_KEY = `${UNIT.storageKey}.srs.v1`;
  const PROG_KEY = `${UNIT.storageKey}.progress.v1`;
  const GAP_DAYS = [0, 1, 2, 4, 7];
  let srs = store.get(SRS_KEY, {});
  let prog = Object.assign({ lessons: {}, exams: [], all: false }, store.get(PROG_KEY, {}));
  const saveProg = () => store.set(PROG_KEY, prog);
  const today = () => { const d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 864e5); };

  function record(key, correct) {
    const s = srs[key] || { box: 0, right: 0, wrong: 0 };
    if (correct) { s.right++; s.box = Math.min(s.box + 1, GAP_DAYS.length - 1); } else { s.wrong++; s.box = 0; }
    s.due = today() + GAP_DAYS[s.box];
    srs[key] = s;
    store.set(SRS_KEY, srs);
  }
  const boxOf = key => (srs[key] ? srs[key].box : -1); // -1 = never seen
  const isMastered = key => boxOf(key) >= 2;
  const unlocked = it => prog.all || prog.lessons[it.sec] || srs[it.key];
  const isDue = it => unlocked(it) && (!srs[it.key] || srs[it.key].due <= today());
  const dueItems = () => ITEMS.filter(isDue);
  // Missed items first, then other items that are due, then ones never seen.
  const byNeed = items => {
    const rank = it => { const b = boxOf(it.key); return b === 0 ? 0 : b === -1 ? 2 : srs[it.key].due <= today() ? 1 : 3 + b; };
    return shuffle(items).sort((a, b) => rank(a) - rank(b));
  };

  // ---------- Typed answers ----------
  const lit = s => s.toLowerCase().replace(/^\s*(the|a|an)\s+/, "").replace(/[^a-z0-9]/g, "");
  function editDistance(a, b) {
    const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
    for (let j = 1; j <= b.length; j++) dp[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
    }
    return dp[a.length][b.length];
  }
  // Returns "exact", "close" (small typo) or false. Words in parentheses are optional.
  function matchTyped(input, answers) {
    const n = lit(input);
    if (!n) return false;
    const forms = [...new Set(answers.flatMap(a => [lit(a), lit(a.replace(/\(.*?\)/g, " "))]))].filter(Boolean);
    if (forms.includes(n)) return "exact";
    for (const f of forms) {
      const allowed = f.length >= 9 ? 2 : f.length >= 5 ? 1 : 0;
      if (allowed && editDistance(n, f) <= allowed) return "close";
    }
    return false;
  }

  // ---------- Fill-in-the-blank notes ----------
  // "{answer|alt}" in a line is a blank. Punctuation right after a blank stays glued to it.
  const parseLine = line => {
    const parts = line.split(/(\{[^}]+\})/).filter(Boolean).map(part =>
      part.startsWith("{") ? { answers: part.slice(1, -1).split("|"), after: "" } : { text: part });
    parts.forEach((p, i) => {
      const next = parts[i + 1];
      if (p.answers && next && next.text) {
        p.after = next.text.match(/^[.,;:!?)%]*/)[0];
        next.text = next.text.slice(p.after.length);
      }
    });
    return parts.filter(p => p.answers || p.text);
  };
  const glue = (html, after) => (after ? `<span class="nowrap">${html}${esc(after)}</span>` : html);
  const FILLS = [];
  NOTES.forEach(deck => deck.slides.forEach((slide, si) => {
    slide.parsed = slide.lines.map(parseLine);
    slide.parsed.forEach((parts, li) => {
      let bi = 0;
      parts.forEach(part => {
        if (part.answers) FILLS.push({ kind: "f", key: `S:${deck.id}:${si}:${li}:${bi}`, deck, slide, li, bi: bi++, sec: slide.topic || deck.topic });
      });
    });
  }));
  const fillBlank = it => it.slide.parsed[it.li].filter(p => p.answers)[it.bi];
  function fillSentence(it, blank) {
    let bi = 0;
    return it.slide.parsed[it.li].map(p => {
      if (!p.answers) return esc(p.text);
      return glue(bi++ === it.bi ? blank : `<strong>${esc(p.answers[0])}</strong>`, p.after);
    }).join("");
  }

  // ---------- Charts ----------
  const COLORS = ["var(--accent)", "#f59e0b", "#10b981", "#ef4444"];
  const num = v => v.toLocaleString("en-US");
  function niceMax(m) {
    const p = 10 ** Math.floor(Math.log10(m));
    return [1, 2, 2.5, 5, 10].map(s => s * p).find(v => v >= m);
  }
  function chartSVG(f) {
    const W = 360, H = 200;
    if (f.type === "pie") {
      const total = f.values.reduce((a, b) => a + b, 0), cx = 100, cy = 100, r = 84;
      let angle = -Math.PI / 2;
      const slices = f.values.map((v, i) => {
        const a0 = angle, a1 = (angle += v / total * 2 * Math.PI);
        const pt = a => `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
        const mid = (a0 + a1) / 2;
        return `<path d="M${cx} ${cy} L${pt(a0)} A${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${pt(a1)} Z" fill="${COLORS[i % COLORS.length]}" stroke="var(--surface)" stroke-width="2"/>
          <text class="on-slice" x="${(cx + r * .6 * Math.cos(mid)).toFixed(1)}" y="${(cy + r * .6 * Math.sin(mid) + 4).toFixed(1)}" text-anchor="middle">${Math.round(v / total * 100)}%</text>`;
      }).join("");
      const legend = f.labels.map((l, i) => `<rect x="212" y="${58 + i * 26}" width="14" height="14" rx="3" fill="${COLORS[i % COLORS.length]}"/>
        <text class="key" x="234" y="${70 + i * 26}">${esc(l)}</text>`).join("");
      return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(f.title || "Pie chart")}">${slices}${legend}</svg>`;
    }
    const n = f.labels.length, stacked = f.type === "stacked";
    const totals = stacked ? f.labels.map((_, i) => f.series.reduce((s, x) => s + x.values[i], 0)) : f.values;
    const max = niceMax(Math.max(...totals));
    const x0 = f.noValues ? 14 : 46, x1 = W - 12, y0 = H - 26, y1 = stacked ? 34 : 18;
    const y = v => y0 - v / max * (y0 - y1);
    const band = (x1 - x0) / n, xc = i => x0 + band * (i + .5);
    const grid = f.noValues ? "" : [0, 1, 2, 3, 4].map(k => {
      const v = max * k / 4;
      return `<line class="grid" x1="${x0}" x2="${x1}" y1="${y(v)}" y2="${y(v)}"/><text x="${x0 - 6}" y="${y(v) + 4}" text-anchor="end">${num(v)}</text>`;
    }).join("");
    const xLabels = f.labels.map((l, i) => `<text x="${xc(i)}" y="${H - 8}" text-anchor="middle">${esc(l)}</text>`).join("");
    let marks;
    if (f.type === "line") {
      const pts = f.values.map((v, i) => `${xc(i).toFixed(1)},${y(v).toFixed(1)}`);
      marks = `<polyline class="line" points="${pts.join(" ")}"/>` + f.values.map((v, i) =>
        `<circle class="dot" cx="${xc(i).toFixed(1)}" cy="${y(v).toFixed(1)}" r="4"/>${f.noValues ? "" : `<text class="val" x="${xc(i).toFixed(1)}" y="${(y(v) - 9).toFixed(1)}" text-anchor="middle">${num(v)}</text>`}`).join("");
    } else {
      const bw = Math.min(band * .56, 64);
      marks = f.labels.map((_, i) => {
        let base = 0;
        const parts = (stacked ? f.series.map(s => s.values[i]) : [f.values[i]]).map((v, k) => {
          const top = y(base + v), h = y(base) - top;
          base += v;
          return `<rect x="${(xc(i) - bw / 2).toFixed(1)}" y="${top.toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" fill="${COLORS[k]}"/>
            ${stacked ? `<text class="on-slice" x="${xc(i).toFixed(1)}" y="${(top + h / 2 + 4).toFixed(1)}" text-anchor="middle">${num(v)}</text>` : ""}`;
        }).join("");
        return parts + (stacked ? "" : `<text class="val" x="${xc(i).toFixed(1)}" y="${(y(base) - 6).toFixed(1)}" text-anchor="middle">${num(base)}</text>`);
      }).join("");
    }
    const legend = stacked ? f.series.map((s, k) => `<rect x="${x0 + k * 96}" y="6" width="12" height="12" rx="3" fill="${COLORS[k]}"/>
      <text class="key" x="${x0 + k * 96 + 18}" y="17">${esc(s.name)}</text>`).join("") : "";
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(f.title || "Chart")}">
      ${grid}<line class="axis" x1="${x0}" x2="${x1}" y1="${y0}" y2="${y0}"/>${marks}${xLabels}${legend}</svg>`;
  }
  const tableHTML = t => `<div class="table-wrap"><table class="data-table">
    <thead><tr>${t.head.map(h => `<th>${esc(h)}</th>`).join("")}</tr></thead>
    <tbody>${t.rows.map(r => `<tr>${r.map((c, i) => (i ? `<td>${esc(c)}</td>` : `<th>${esc(c)}</th>`)).join("")}</tr>`).join("")}</tbody>
  </table></div>`;
  const figHTML = f => (f.type === "table" ? tableHTML(f)
    : `<figure class="fig">${f.title ? `<figcaption>${esc(f.title)}</figcaption>` : ""}${chartSVG(f)}</figure>`);

  // ---------- Lesson content ----------
  function partsHTML(parts) {
    return parts.map(p => {
      if (p.p) return `<p>${esc(p.p)}</p>`;
      if (p.terms) return `<dl class="g-terms">${p.terms.map(t => `<div><dt>${esc(t)}</dt>
        <dd>${esc(cap(G[t].meaning))}.${G[t].ex ? ` <span class="muted">${esc(G[t].ex)}.</span>` : ""}</dd></div>`).join("")}</dl>`;
      if (p.table) return tableHTML(p.table);
      if (p.formula) return `<div class="g-formula"><div class="g-label">Formula to know: ${esc(p.formula.name)}</div>
        <div class="g-math">${esc(p.formula.text)}</div><div class="muted">Example: ${esc(p.formula.ex)}</div></div>`;
      if (p.tip) return `<div class="g-tip" data-icon="${TIP_ICON[p.label] || "💡"}"><div class="g-label">${esc(p.label || "Tip")}</div>${esc(p.tip)}</div>`;
      if (p.flow) return `${p.title ? `<p class="g-list-title">${esc(p.title)}</p>` : ""}<ol class="g-flow">${p.flow.map(s => `<li>${esc(s)}</li>`).join("")}</ol>`;
      if (p.list) return `${p.title ? `<p class="g-list-title">${esc(p.title)}</p>` : ""}<ul class="g-list">${p.list.map(s => `<li>${esc(s)}</li>`).join("")}</ul>`;
      if (p.fig) return figHTML(p.fig);
      return "";
    }).join("");
  }
  const TIP_ICON = { "Memory trick": "💡", "Watch out": "⚠️", "AP exam tip": "🎯", "AP data rule": "🎯", "Good news": "🎉" };
  const lessonFor = sec => LESSONS.find(l => l.sec === sec);

  // ---------- Router ----------
  let S = null;         // active question session
  let keyHandler = null; // keyboard handler for the current screen
  const SCREENS = {};
  function go(screen, arg) {
    S = null;
    keyHandler = null;
    app.onclick = null;
    app.oninput = null;
    (SCREENS[screen] || SCREENS.home)(arg);
    window.scrollTo(0, 0);
    enter();
  }
  // Plays the slide-in once; later redraws of the same screen don't replay it.
  let enterTimer;
  function enter() {
    app.classList.remove("enter");
    void app.offsetWidth;
    app.classList.add("enter");
    clearTimeout(enterTimer);
    enterTimer = setTimeout(() => app.classList.remove("enter"), 600);
  }
  document.addEventListener("click", e => { if (e.target.closest('[data-action="home"]')) go("home"); });
  document.addEventListener("keydown", e => {
    if (keyHandler && !e.metaKey && !e.ctrlKey && !e.altKey) keyHandler(e);
  });

  // ---------- Home ----------
  SCREENS.home = () => {
    const due = dueItems().length;
    const next = SECTIONS.find(s => !prog.lessons[s.id]);
    const started = prog.all || Object.keys(prog.lessons).length || Object.keys(srs).length;
    const mastered = ITEMS.filter(it => isMastered(it.key)).length;
    const lastExam = prog.exams[prog.exams.length - 1];

    const lessonsDone = SECTIONS.filter(s => prog.lessons[s.id]).length;
    let today;
    if (!started) {
      today = `<section class="c-today">
          <div class="c-today-text">
            <div class="c-eyebrow">Start here</div>
            <h2>Learn it one small piece at a time</h2>
            <p>Each lesson teaches a little, then checks it right away. What you learn goes into a daily review so it sticks.</p>
          </div>
          <div class="c-today-actions">
            <button class="btn btn-primary btn-big" data-lesson="${next.id}">Start lesson ${esc(next.num)} →</button>
            <button class="link" data-unlock>Already covered this in class? Quiz me on everything</button>
          </div>
        </section>`;
    } else {
      today = `<section class="c-today">
          <div class="c-today-text">
            <div class="c-eyebrow">Today's review</div>
            ${due ? `<h2>${plural(due, "question")} ready</h2>
              <p>A mix of everything you've learned, starting with what you missed. A short review every day beats one long cram.</p>`
              : `<h2>You're caught up 🎉</h2><p>Come back tomorrow, or keep going with a lesson or a practice exam.</p>`}
          </div>
          <div class="c-today-actions">
            ${due ? `<button class="btn btn-primary btn-big" data-review>Start review · ${plural(Math.min(due, 15), "question")}</button>` : ""}
            ${next ? `<button class="btn${due ? "" : " btn-primary btn-big"}" data-lesson="${next.id}">Next lesson: ${esc(next.num)} ${esc(next.short)}</button>` : ""}
          </div>
        </section>`;
    }

    const cards = SECTIONS.map(s => {
      const items = itemsIn(s.id), done = items.filter(it => isMastered(it.key)).length;
      const learned = prog.lessons[s.id], isNext = next && next.id === s.id;
      return `<article class="c-lesson${isNext ? " next" : ""}" ${secStyle(s.id)}>
          <div class="c-lesson-top">
            <span class="c-badge" aria-hidden="true">${s.icon}</span>
            <div><div class="c-lesson-num">${esc(s.num)}</div><h3>${esc(s.short)}</h3></div>
            ${learned ? `<span class="c-pill done">✓ Lesson done</span>` : isNext ? `<span class="c-pill up">Up next</span>` : ""}
          </div>
          <p class="c-blurb">${esc(s.blurb)}</p>
          <div class="bar"><span style="width:${done / items.length * 100}%"></span></div>
          <div class="c-meta">${done} of ${items.length} mastered</div>
          <div class="c-lesson-btns">
            <button class="btn${isNext ? " btn-sec" : ""}" data-lesson="${s.id}">${learned ? "Redo lesson" : "Start lesson"}</button>
            <button class="btn" data-practice="${s.id}">Practice</button>
          </div>
        </article>`;
    }).join("");

    const tool = ([id, icon, name, desc, color]) => `<button class="tool" data-tool="${id}" style="--sec:${color}">
        <span class="tool-icon" aria-hidden="true">${icon}</span>
        <span><span class="tool-name">${name}</span><span class="tool-desc">${desc}</span></span></button>`;
    const examTools = [
      ["exam", "📝", "Practice exam", `25 multiple-choice questions, scored like Part I of the real exam.${lastExam ? ` Last score: ${lastExam.right} of ${lastExam.total}.` : ""}`, "#5b45f5"],
      ["frq", "✍️", "Free-response practice", `${FRQS.length} practice FRQs. Write your answer, then grade it against a model answer.`, "#d0329c"],
    ];
    const moreTools = [
      ["guide", "📖", "Study guide", "The whole unit on one page, to read or print.", "#0ea5a4"],
      ["cards", "🃏", "Flashcards", `${VS.length} terms. Flip, then sort into "Got it" or "Still learning."`, "#f97316"],
      ["match", "🧩", "Matching game", `${MATCH_SETS.length} sets. Pair each term with its example or definition.`, "#10b981"],
      ["math", "🧮", "Math drill", "Customer acquisition cost and per-unit profit calculations.", "#3b82f6"],
      ["notes", "🖊️", "Fill in the blanks", "The review packet with its key words blanked out.", "#8b5cf6"],
    ];

    app.innerHTML = `
      <section class="c-hero">
        <div class="c-hero-main">
          <div class="c-eyebrow">AP Business with Personal Finance · Unit 2</div>
          <h1>Marketing</h1>
          <p>${esc(UNIT.intro)}</p>
          <div class="c-stats">
            <div><b>${lessonsDone}<i> / ${SECTIONS.length}</i></b><span>lessons done</span></div>
            <div><b>${mastered}<i> / ${ITEMS.length}</i></b><span>items mastered</span></div>
            <div><b>${lastExam ? `${lastExam.right}<i> / ${lastExam.total}</i>` : "–"}</b><span>last practice exam</span></div>
          </div>
        </div>
        ${ring(Math.round(mastered / ITEMS.length * 100), "mastered")}
      </section>
      ${today}
      <div class="c-h"><h2>Lessons</h2><span>Go in order the first time. "Practice" asks 10 questions, starting with the ones you've missed.</span></div>
      <div class="c-lessons">${cards}</div>
      <div class="c-h"><h2>Exam practice</h2><span>The real thing is half multiple choice, half free response.</span></div>
      <div class="c-features">${examTools.map(tool).join("")}</div>
      <div class="c-h"><h2>More ways to study</h2></div>
      <div class="c-tools">${moreTools.map(tool).join("")}</div>
      <p class="c-foot"><button class="link" data-reset>Reset my progress</button></p>`;

    app.onclick = e => {
      const t = e.target.closest("button");
      if (!t) return;
      if (t.dataset.lesson) return go("lesson", { sec: t.dataset.lesson, step: 0 });
      if (t.dataset.practice) return startPractice(t.dataset.practice);
      if (t.hasAttribute("data-review")) return startReview();
      if (t.dataset.tool === "exam") return startExam();
      if (t.dataset.tool === "math") {
        return startSession(byNeed(QS.filter(it => (it.c.also || []).includes("math"))), { title: "Math drill" });
      }
      if (t.dataset.tool) return go(t.dataset.tool);
      if (t.hasAttribute("data-unlock")) { prog.all = true; saveProg(); return go("home"); }
      if (t.hasAttribute("data-reset") && confirm("Clear all saved progress for this unit on this device?")) {
        srs = {}; prog = { lessons: {}, exams: [], all: false };
        store.set(SRS_KEY, srs); saveProg(); store.set(CARDS_KEY, []);
        go("home");
      }
    };
  };

  function startReview() {
    const due = byNeed(dueItems()).slice(0, 15);
    startSession(shuffle(due), { title: "Today's review", review: true });
  }
  function startPractice(sec) {
    startSession(shuffle(byNeed(itemsIn(sec)).slice(0, 10)), { title: `${SEC_NAME[sec]} practice`, practice: sec });
  }
  // A mix across every section, like Part I of the exam. No feedback until the end.
  function startExam() {
    const piles = SECTIONS.map(s => shuffle(QS.filter(it => it.sec === s.id)));
    const picked = [];
    while (picked.length < 25 && piles.some(p => p.length)) {
      for (const p of piles) if (p.length && picked.length < 25) picked.push(p.pop());
    }
    startSession(shuffle(picked), { title: "Practice exam", exam: true });
  }

  // ---------- Lessons ----------
  // Each step is a short read followed by a quick check on exactly what was just read.
  SCREENS.lesson = ({ sec, step }) => {
    const lesson = lessonFor(sec);
    if (step >= lesson.steps.length) {
      const first = !prog.lessons[sec];
      prog.lessons[sec] = true;
      saveProg();
      const next = SECTIONS.find(s => !prog.lessons[s.id]);
      const count = itemsIn(sec).length;
      app.innerHTML = `<div class="quiz-layout"><section class="card" ${secStyle(sec)}>
          <div class="c-done-emoji" aria-hidden="true">${SEC[sec].icon}</div>
          <h2>Lesson done: ${esc(SEC_NAME[sec])} ✓</h2>
          <p>${first ? `${count} questions and terms from this section are now part of your daily review.` : "Nice refresher."} Seeing them again over the next few days is what makes them stick.</p>
          <div class="btn-row">
            ${next ? `<button class="btn btn-primary" data-next="${next.id}">Next lesson: ${esc(next.name)} →</button>` : `<button class="btn btn-primary" data-exam>Try a practice exam</button>`}
            <button class="btn" data-more>Practice this section</button>
            <button class="btn" data-action="home">Back to home</button>
          </div>
        </section></div>`;
      app.onclick = e => {
        const t = e.target.closest("button");
        if (!t) return;
        if (t.dataset.next) go("lesson", { sec: t.dataset.next, step: 0 });
        else if (t.hasAttribute("data-exam")) startExam();
        else if (t.hasAttribute("data-more")) startPractice(sec);
      };
      return;
    }
    const s = lesson.steps[step];
    const checks = [...s.check.map(id => Q_BY_ID[id]), ...sample(s.terms || [], 2).map(t => ({ ...V_BY_TERM[t], easy: true }))];
    app.innerHTML = `
      <div class="quiz-head">
        <div class="progress">
          <div class="progress-text"><span>${esc(SEC_NAME[sec])} · Part ${step + 1} of ${lesson.steps.length}</span></div>
          <div class="bar"><span style="width:${step / lesson.steps.length * 100}%"></span></div>
        </div>
        <button class="btn btn-ghost" data-action="home">Exit</button>
      </div>
      <div class="read-layout" ${secStyle(sec)}>
        <section class="card guide">
          <div class="c-read-head">
            <span class="c-badge" aria-hidden="true">${SEC[sec].icon}</span>
            <div><div class="c-lesson-num">${esc(SEC_NAME[sec])}</div><h2>${esc(s.title)}</h2></div>
          </div>
          ${partsHTML(s.parts)}
        </section>
        <button class="btn btn-sec btn-big btn-block c-check-btn" data-check>I've read it. Check me (${plural(checks.length, "question")}) →</button>
      </div>`;
    app.onclick = e => {
      if (!e.target.closest("[data-check]")) return;
      startSession(checks, {
        title: `${SEC_NAME[sec]} · Quick check`,
        onDone: () => go("lesson", { sec, step: step + 1 }),
        back: () => go("lesson", { sec, step }),
      });
    };
  };

  // ---------- Question sessions ----------
  // opts: title, exam (no feedback until the end), review / practice (what "keep going" does),
  // onDone (lesson checks continue to the next part), back (re-read the lesson part).
  function startSession(items, opts) {
    if (!items.length) return go("home");
    const session = { items: items.map(it => ({ ...it })), idx: 0, results: [], answered: false, opts };
    go("session", session);
  }
  SCREENS.session = session => { S = session; renderQuestion(); keyHandler = sessionKeys; };

  // Builds what to show for an item: prompt, choices or a typed answer, and the explanation.
  function present(it) {
    if (it.kind === "q") {
      return { tag: SEC_NAME[it.sec], fig: it.c.fig, prompt: esc(it.c.q), choices: shuffle(it.c.a), answer: it.c.a[0], explain: it.c.explain || "" };
    }
    if (it.kind === "f") {
      const blank = fillBlank(it);
      return { tag: `${it.deck.title} · Fill in the blank`, sub: it.slide.title, sentence: true, typed: blank.answers, answer: blank.answers[0], explain: "" };
    }
    // Vocabulary gets harder as it's learned: pick the answer at first, then type the term from memory.
    const g = G[it.term];
    const explain = `${it.term}: ${g.meaning}.${g.ex ? ` (${g.ex})` : ""}`;
    let others = VS.filter(v => v.sec === it.sec && v.term !== it.term);
    if (others.length < 3) others = VS.filter(v => v.term !== it.term);
    const tag = `${SEC_NAME[it.sec]} · Vocabulary`;
    if (!S.opts.exam && !it.easy && boxOf(it.key) >= 1) {
      return { tag, prompt: `Which term means: <strong>${esc(g.meaning)}</strong>?`, typed: [it.term, ...(ALIASES[it.term] || [])], answer: it.term, explain };
    }
    if (Math.random() < .5) {
      return { tag, prompt: `Which term means: <strong>${esc(g.meaning)}</strong>?`, choices: shuffle([it.term, ...sample(others, 3).map(v => v.term)]), answer: it.term, explain };
    }
    return { tag, prompt: `What does <strong>${esc(it.term)}</strong> mean?`, choices: shuffle([g.meaning, ...sample(others, 3).map(v => G[v.term].meaning)]).map(cap), answer: cap(g.meaning), explain };
  }

  function renderQuestion() {
    const it = S.items[S.idx], n = S.items.length;
    const view = (S.view = present(it));
    S.answered = false;
    const firstTries = S.results.filter(r => !r.it.retry);
    const right = firstTries.filter(r => r.correct).length;
    const body = view.choices
      ? `<div class="choices">${view.choices.map((o, i) =>
          `<button class="choice" data-choice="${i}"><span class="key">${"ABCD"[i]}</span><span>${esc(o)}</span></button>`).join("")}</div>`
      : `<form class="answer-row" id="answer-form" autocomplete="off">
          <input class="answer-input" id="answer" type="text" placeholder="${view.sentence ? "Fill in the blank…" : "Type the term…"}" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" aria-label="Your answer">
          <button class="btn btn-primary" type="submit">Check</button>
        </form>
        <div class="panel-actions"><button class="btn btn-ghost" data-giveup>I don't know</button></div>`;
    app.innerHTML = `
      <div class="quiz-head">
        <div class="progress">
          <div class="progress-text"><span>${esc(S.opts.title)} · ${S.idx + 1} of ${n}</span>${S.opts.exam ? "" : `<span>${right} of ${firstTries.length} right first try</span>`}</div>
          <div class="bar"><span style="width:${S.idx / n * 100}%"></span></div>
        </div>
        <button class="btn btn-ghost" data-quit>${S.opts.exam ? "Finish" : "End"}</button>
      </div>
      <div class="quiz-layout" ${secStyle(it.sec)}>
        <section class="card panel">
          <div class="topic-tag">${esc(view.tag)}${it.retry ? ` · <span class="retry-tag">Retry</span>` : ""}</div>
          ${view.sub ? `<div class="slide-title">${esc(view.sub)}</div>` : ""}
          ${view.fig ? figHTML(view.fig) : ""}
          <div class="prompt${view.sentence ? " fill-sentence" : ""}" id="prompt">${view.sentence ? fillSentence(it, `<span class="fill-blank">?</span>`) : view.prompt}</div>
          ${body}
          <div id="feedback"></div>
        </section>
        ${S.opts.back ? `<p style="text-align:center;margin:0"><button class="link" data-back>Read that part again</button></p>` : ""}
      </div>`;
    const input = app.querySelector("#answer");
    if (input && window.matchMedia("(hover: hover)").matches) input.focus();
    const form = app.querySelector("#answer-form");
    if (form) form.onsubmit = e => {
      e.preventDefault();
      if (S.answered) return;
      const val = input.value.trim();
      if (!val) return input.focus();
      const m = matchTyped(val, view.typed);
      answer(!!m, { typed: val, close: m === "close" });
    };
    app.onclick = e => {
      const t = e.target.closest("button");
      if (!t) return;
      if (t.hasAttribute("data-quit")) return finishSession();
      if (t.hasAttribute("data-back")) return S.opts.back();
      if (t.hasAttribute("data-next")) return nextQuestion();
      if (S.answered) return;
      if (t.hasAttribute("data-giveup")) return answer(false, { gaveUp: true });
      if (t.dataset.choice != null) {
        const picked = view.choices[+t.dataset.choice];
        answer(picked === view.answer, { pickedIdx: +t.dataset.choice, picked });
      }
    };
  }

  function answer(correct, info) {
    const it = S.items[S.idx], view = S.view;
    S.answered = true;
    if (it.kind !== "f") record(it.key, correct);
    S.results.push({ it, correct, view, picked: info.picked });
    if (S.opts.exam) return nextQuestion(); // the exam shows answers only at the end

    // A missed question comes back a few questions later.
    if (!correct) S.items.splice(Math.min(S.idx + 4, S.items.length), 0, { ...it, retry: true, easy: true });

    app.querySelectorAll(".choice").forEach((b, i) => {
      b.disabled = true;
      if (view.choices[i] === view.answer) b.classList.add("correct");
      else if (i === info.pickedIdx) b.classList.add("wrong");
    });
    const input = app.querySelector("#answer");
    if (input) input.disabled = true;
    app.querySelectorAll("#answer-form button").forEach(b => (b.disabled = true));
    app.querySelectorAll(".panel-actions").forEach(el => el.remove());
    if (view.sentence) {
      app.querySelector("#prompt").innerHTML = fillSentence(it, `<span class="fill-blank ${correct ? "good" : "bad"}">${esc(view.answer)}</span>`);
    }
    const verdict = correct ? (info.close ? "Correct, but check the spelling" : "Correct!") : info.gaveUp ? "Here's the answer" : "Not quite";
    app.querySelector("#feedback").innerHTML = `
      <div class="feedback ${correct ? "good" : "bad"}" role="status">
        <div class="verdict">${verdict}</div>
        ${!correct || info.close ? `<div>Answer: <strong>${esc(view.answer)}</strong></div>` : ""}
        ${view.explain ? `<div>${esc(view.explain)}</div>` : ""}
        ${info.typed && !correct ? `<div class="note">You wrote “${esc(info.typed)}”.</div>` : ""}
        ${!correct ? `<div class="note">This one will come back in a few questions.</div>` : ""}
      </div>
      <div class="panel-actions">
        <button class="btn btn-primary" data-next>${S.idx + 1 < S.items.length ? "Next" : "Finish"}</button>
      </div>`;
    app.querySelector("[data-next]").focus({ preventScroll: true });
  }

  function nextQuestion() {
    S.idx++;
    if (S.idx >= S.items.length) return finishSession();
    renderQuestion();
    window.scrollTo(0, 0);
    enter();
  }
  function finishSession() {
    const { results, opts } = S;
    if (opts.onDone && S.idx >= S.items.length) return opts.onDone();
    if (!results.length) return go("home");
    go(opts.exam ? "examResults" : "results", { results, opts });
  }
  function sessionKeys(e) {
    if (!S) return;
    if (S.answered && e.key === "Enter" && document.activeElement?.tagName !== "BUTTON") {
      e.preventDefault();
      nextQuestion();
    } else if (!S.answered && /^[1-4a-d]$/i.test(e.key) && document.activeElement?.tagName !== "INPUT") {
      const b = app.querySelector(`[data-choice="${"1234".includes(e.key) ? +e.key - 1 : "abcd".indexOf(e.key.toLowerCase())}"]`);
      if (b) b.click();
    }
  }

  const missedHTML = rows => `<ul class="missed-list">${rows.map(r => `<li>
      ${r.view.fig ? figHTML(r.view.fig) : ""}
      <div class="t">${r.view.sentence ? fillSentence(r.it, `<span class="fill-blank good">${esc(r.view.answer)}</span>`) : r.view.prompt}</div>
      ${r.picked ? `<div class="m">You chose: ${esc(r.picked)}</div>` : ""}
      ${r.view.sentence ? "" : `<div class="m">Answer: <strong>${esc(r.view.answer)}</strong></div>`}
      ${r.view.explain ? `<div class="m">${esc(r.view.explain)}</div>` : ""}
    </li>`).join("")}</ul>`;

  SCREENS.results = ({ results, opts }) => {
    const firstTries = results.filter(r => !r.it.retry);
    const right = firstTries.filter(r => r.correct).length;
    const pct = Math.round(right / firstTries.length * 100);
    const missed = firstTries.filter(r => !r.correct);
    const [msg, tip] = pct === 100 ? ["Perfect! 🎉", ""] : pct >= 90 ? ["Excellent work", ""] : pct >= 75 ? ["Nice job", " Almost there."]
      : pct >= 50 ? ["Good start", " Look over the ones below."] : ["Keep going", " Look over the ones below, or redo the lesson."];
    const due = dueItems().length;
    const more = opts.review ? (due ? `<button class="btn btn-primary" data-more>Keep going (${due} more ready)</button>` : "")
      : opts.practice ? `<button class="btn btn-primary" data-more>10 more from this section</button>` : "";
    app.innerHTML = `
      <div class="quiz-layout">
        <section class="card">
          <div class="c-result">
            ${ring(pct)}
            <div>
              <div class="c-eyebrow muted">${esc(opts.title)}</div>
              <h2>${msg}</h2>
              <p>${right} of ${firstTries.length} right on the first try.${tip}${opts.review && !due ? " You're caught up for today." : ""}</p>
              <div class="btn-row">${more}<button class="btn" data-action="home">Back to home</button></div>
            </div>
          </div>
        </section>
        ${missed.length ? `<section class="card"><h2>Review these</h2>${missedHTML(missed)}</section>` : ""}
      </div>`;
    app.onclick = e => {
      if (!e.target.closest("[data-more]")) return;
      if (opts.review) startReview(); else startPractice(opts.practice);
    };
  };

  SCREENS.examResults = ({ results }) => {
    const right = results.filter(r => r.correct).length, total = results.length;
    prog.exams.push({ day: today(), right, total });
    saveProg();
    const bySec = SECTIONS.map(s => {
      const rs = results.filter(r => r.it.sec === s.id);
      return { s, right: rs.filter(r => r.correct).length, total: rs.length };
    }).filter(x => x.total);
    const weakest = bySec.filter(x => x.right < x.total).sort((a, b) => a.right / a.total - b.right / b.total)[0];
    const missed = results.filter(r => !r.correct);
    app.innerHTML = `
      <div class="quiz-layout">
        <section class="card">
          <div class="c-eyebrow muted">Practice exam</div>
          <div class="score-big">${right} / ${total}</div>
          <p>${total === 25 ? `That's about <strong>${right * 2} of the 50 points</strong> in Part I.` : `You finished early, after ${plural(total, "question")}.`} Missed questions go back into your daily review.</p>
          <table class="data-table breakdown">
            <thead><tr><th>Section</th><th>Right</th></tr></thead>
            <tbody>${bySec.map(x => `<tr><th>${esc(x.s.name)}</th><td class="${x.right === x.total ? "ok" : x.right / x.total < .6 ? "low" : ""}">${x.right} of ${x.total}</td></tr>`).join("")}</tbody>
          </table>
          <div class="btn-row" style="margin-top:14px">
            ${weakest ? `<button class="btn btn-primary" data-practice="${weakest.s.id}">Practice ${esc(weakest.s.name)}</button>` : ""}
            <button class="btn" data-again>Take another</button>
            <button class="btn" data-action="home">Back to home</button>
          </div>
        </section>
        ${missed.length ? `<section class="card"><h2>What you missed</h2>${missedHTML(missed)}</section>` : ""}
      </div>`;
    app.onclick = e => {
      const t = e.target.closest("button");
      if (!t) return;
      if (t.dataset.practice) startPractice(t.dataset.practice);
      else if (t.hasAttribute("data-again")) startExam();
    };
  };

  // ---------- Study guide ----------
  SCREENS.guide = () => {
    app.innerHTML = `
      <div class="study-tools no-print">
        <button class="btn" data-print>🖨️ Print</button>
        <span class="muted" style="font-size:.9rem">The whole unit, in the order of the review packet.</span>
      </div>
      <div class="guide-page">${LESSONS.map(l => `
        <section class="card guide" ${secStyle(l.sec)}>
          <h2>${SEC[l.sec].icon} ${esc(SEC_NAME[l.sec])}</h2>
          ${l.steps.map(s => `<h3>${esc(s.title)}</h3>${partsHTML(s.parts)}`).join("")}
        </section>`).join("")}</div>`;
    app.onclick = e => { if (e.target.closest("[data-print]")) window.print(); };
  };

  // ---------- Fill in the blanks ----------
  SCREENS.notes = deckId => {
    const deck = NOTES.find(d => d.id === deckId) || NOTES[0];
    const deckItems = FILLS.filter(it => it.deck === deck);
    const shown = new Set(); // keys of revealed blanks; all hidden to start
    const draw = () => {
      const tabs = NOTES.map(x =>
        `<button class="tab" role="tab" data-deck="${x.id}" aria-selected="${x === deck}">${esc(x.title)}</button>`).join("");
      const slides = deck.slides.map((slide, si) => `
        <section class="card slide-card">
          <h3>${esc(slide.title)}</h3>
          <ul>${slide.parsed.map((parts, li) => {
            let bi = 0;
            return `<li>${parts.map(p => {
              if (!p.answers) return esc(p.text);
              const key = `S:${deck.id}:${si}:${li}:${bi++}`;
              return glue(shown.has(key)
                ? `<button class="note-blank shown" data-key="${key}">${esc(p.answers[0])}</button>`
                : `<button class="note-blank" data-key="${key}" aria-label="Show answer">${" ".repeat(Math.max(6, p.answers[0].length))}</button>`, p.after);
            }).join("")}</li>`;
          }).join("")}</ul>
        </section>`).join("");
      app.innerHTML = `
        <div class="tabs" role="tablist">${tabs}</div>
        <div class="study-tools">
          <button class="btn" data-all="hide">Hide all blanks</button>
          <button class="btn" data-all="show">Show all blanks</button>
          <button class="btn btn-primary" data-quiz-deck>Quiz me on 15 of these</button>
        </div>
        <p class="muted" style="font-size:.9rem">Say the missing word, then tap the blank to check. Tap again to hide it.</p>
        <div class="slide-list">${slides}</div>`;
    };
    app.onclick = e => {
      const t = e.target.closest("button");
      if (!t) return;
      if (t.dataset.deck) return go("notes", t.dataset.deck);
      if (t.hasAttribute("data-quiz-deck")) return startSession(sample(deckItems, 15), { title: deck.title });
      if (t.dataset.key) { shown.has(t.dataset.key) ? shown.delete(t.dataset.key) : shown.add(t.dataset.key); }
      else if (t.dataset.all === "hide") shown.clear();
      else if (t.dataset.all === "show") deckItems.forEach(it => shown.add(it.key));
      else return;
      const y = window.scrollY;
      draw();
      window.scrollTo(0, y);
    };
    draw();
  };

  // ---------- Flashcards ----------
  // "Got it" cards are remembered on this device.
  const CARDS_KEY = `${UNIT.storageKey}.cards.v1`;
  SCREENS.cards = () => {
    const terms = VS.map(v => v.term);
    const known = new Set(store.get(CARDS_KEY, []).filter(t => G[t]));
    let sec = "all", defFirst = false, flipped = false, queue = [];
    const inSec = t => sec === "all" || G[t].topic === sec;
    const deal = () => { queue = shuffle(terms.filter(t => inSec(t) && !known.has(t))); flipped = false; };
    const save = () => store.set(CARDS_KEY, [...known]);
    deal();

    const draw = () => {
      const all = terms.filter(inSec);
      const done = all.filter(t => known.has(t)).length;
      const tabs = [{ id: "all", name: "All" }, ...SECTIONS].map(t =>
        `<button class="tab" role="tab" data-sec="${t.id}" aria-selected="${t.id === sec}">${esc(t.name)}</button>`).join("");
      const term = queue[0];
      let body;
      if (!term) {
        body = `<section class="card flash-done">
            <h2>You know every card in this stack 🎉</h2>
            <p class="muted">Start over to go through them again, or do today's review to check that they stuck.</p>
            <div class="btn-row"><button class="btn btn-primary" data-restart>Start over</button><button class="btn" data-action="home">Back to home</button></div>
          </section>`;
      } else {
        const g = G[term];
        const def = `<div class="flash-def">${esc(cap(g.meaning))}</div>${g.ex ? `<div class="flash-ex">${esc(g.ex)}</div>` : ""}`;
        const name = `<div class="flash-term">${esc(term)}</div>`;
        const front = defFirst ? def : name, back = defFirst ? name : def;
        body = `<button class="flashcard${flipped ? " flipped" : ""}" data-flip aria-live="polite">
            <span class="flash-side">${flipped === defFirst ? "Term" : "Definition"} · ${esc(SEC_NAME[g.topic])}</span>
            ${flipped ? `<div class="flash-front-small">${front}</div>${back}` : front}
            <span class="flash-hint">${flipped ? "" : "Tap to flip"}</span>
          </button>
          <div class="flash-actions">
            <button class="btn" data-again ${flipped ? "" : "disabled"}>Still learning</button>
            <button class="btn btn-primary" data-got ${flipped ? "" : "disabled"}>Got it</button>
          </div>
          <p class="hint">Say the answer in your head first, then flip. Space flips; ← still learning, → got it.</p>`;
      }
      app.innerHTML = `
        <div class="tabs" role="tablist">${tabs}</div>
        <div class="flash-wrap">
          <div class="progress">
            <div class="progress-text"><span>${queue.length} left in this stack</span><span>${done} of ${all.length} known</span></div>
            <div class="bar"><span style="width:${all.length ? done / all.length * 100 : 0}%"></span></div>
          </div>
          ${body}
          <div class="study-tools flash-tools">
            <button class="chip" data-def-first aria-pressed="${defFirst}">Show definition first</button>
            ${done && term ? `<button class="link" data-restart>Start over</button>` : ""}
          </div>
        </div>`;
    };
    const act = what => {
      if (what === "flip") { if (!queue.length) return; flipped = !flipped; }
      else if (!flipped || !queue.length) return;
      else if (what === "got") { known.add(queue.shift()); save(); flipped = false; }
      else {
        const t = queue.shift();
        queue.splice(Math.min(queue.length, 4), 0, t); // comes back a few cards later
        flipped = false;
      }
      draw();
    };
    keyHandler = e => {
      if (e.key === " " || e.key === "Enter") {
        if (document.activeElement?.tagName === "BUTTON") return; // the focused button handles it
        e.preventDefault();
        act("flip");
      } else if (e.key === "ArrowRight") act("got");
      else if (e.key === "ArrowLeft") act("again");
    };
    app.onclick = e => {
      const t = e.target.closest("button");
      if (!t) return;
      if (t.hasAttribute("data-flip")) return act("flip");
      if (t.hasAttribute("data-got")) return act("got");
      if (t.hasAttribute("data-again")) return act("again");
      if (t.dataset.sec) { sec = t.dataset.sec; deal(); }
      else if (t.hasAttribute("data-def-first")) { defFirst = !defFirst; flipped = false; }
      else if (t.hasAttribute("data-restart")) { terms.filter(inSec).forEach(x => known.delete(x)); save(); deal(); }
      else return;
      draw();
    };
    draw();
  };

  // ---------- Matching game ----------
  SCREENS.match = setId => {
    const set = MATCH_SETS.find(s => s.id === setId) || MATCH_SETS[0];
    const idx = MATCH_SETS.indexOf(set);
    const other = d => MATCH_SETS[(idx + d + MATCH_SETS.length) % MATCH_SETS.length].id;
    const pick = r => (Array.isArray(r) ? r[Math.floor(Math.random() * r.length)] : r);
    let lefts, rights, sel, matched, misses, wrong;
    const deal = () => {
      const pairs = set.pairs.map(([l, r], i) => ({ i, l, r: pick(r) }));
      lefts = shuffle(pairs); rights = shuffle(pairs);
      sel = null; matched = new Set(); misses = 0; wrong = null;
    };
    deal();
    const draw = () => {
      const done = matched.size === set.pairs.length;
      const col = (items, side) => items.map(p => {
        const cls = matched.has(p.i) ? " matched" : side === "l" && sel === p.i ? " selected" : side === "r" && wrong === p.i ? " wrong" : "";
        return `<button class="match-item${cls}" data-side="${side}" data-i="${p.i}" ${matched.has(p.i) ? "disabled" : ""}>${esc(side === "l" ? p.l : p.r)}</button>`;
      }).join("");
      app.innerHTML = `
        <div class="diagram-picker">
          <button class="btn" data-set="${other(-1)}" aria-label="Previous set">‹</button>
          <select id="match-select" aria-label="Choose a set">${MATCH_SETS.map(s =>
            `<option value="${s.id}" ${s === set ? "selected" : ""}>${esc(s.title)}</option>`).join("")}</select>
          <button class="btn" data-set="${other(1)}" aria-label="Next set">›</button>
        </div>
        <section class="card match-card">
          <p class="muted" style="font-size:.92rem">Tap a ${esc(set.left.toLowerCase())} on the left, then its match on the right. ${matched.size} of ${set.pairs.length} matched${misses ? ` · ${missText(misses)}` : ""}</p>
          <div class="match-grid">
            <div class="match-col"><div class="match-head">${esc(set.left)}</div>${col(lefts, "l")}</div>
            <div class="match-col"><div class="match-head">${esc(set.right)}</div>${col(rights, "r")}</div>
          </div>
          ${done ? `<div class="feedback good" role="status"><div class="verdict">${misses ? `All matched, with ${missText(misses)}` : "Perfect! All matched with no misses 🎉"}</div></div>
            <div class="panel-actions">
              <button class="btn" data-again>Play again</button>
              <button class="btn btn-primary" data-set="${other(1)}">Next set</button>
            </div>` : ""}
        </section>`;
      app.querySelector("#match-select").onchange = e => go("match", e.target.value);
    };
    app.onclick = e => {
      const t = e.target.closest("button");
      if (!t) return;
      if (t.dataset.set) return go("match", t.dataset.set);
      if (t.hasAttribute("data-again")) deal();
      else if (t.dataset.side === "l") { sel = +t.dataset.i; wrong = null; }
      else if (t.dataset.side === "r") {
        if (sel == null) return;
        const i = +t.dataset.i;
        if (i === sel) { matched.add(sel); sel = null; wrong = null; } else { misses++; wrong = i; }
      } else return;
      const y = window.scrollY;
      draw();
      window.scrollTo(0, y);
    };
    draw();
  };

  // ---------- Free-response practice ----------
  // Self-graded: write an answer, then open the model answer and tick what you included.
  const FRQ_KEY = `${UNIT.storageKey}.frq.v1`;
  SCREENS.frq = frqId => {
    const frq = FRQS.find(f => f.id === frqId) || FRQS[0];
    const saved = store.get(FRQ_KEY, {});
    const verbs = lessonFor("frq").steps[0].parts.find(p => p.table).table;
    const tabs = FRQS.map(f =>
      `<button class="tab" role="tab" data-frq="${f.id}" aria-selected="${f === frq}">${esc(f.title)}</button>`).join("");
    const paras = list => (list || []).map(p => `<p>${esc(p)}</p>`).join("");
    const letter = i => String.fromCharCode(97 + i);
    const totalChecks = frq.parts.reduce((n, p) => n + p.checks.length, 0);
    const parts = frq.parts.map((p, i) => `
      <section class="card frq-part">
        <div class="frq-verb">${letter(i)}. ${esc(p.verb)}</div>
        <div class="prompt">${esc(p.prompt)}</div>
        <textarea class="frq-answer" data-part="${i}" rows="4" placeholder="Write your answer here…" aria-label="Your answer to part ${letter(i)}">${esc(saved[`${frq.id}:${i}`] || "")}</textarea>
        <details class="frq-model">
          <summary>I've written mine. Show a model answer</summary>
          <p>${esc(p.model)}</p>
          <div class="frq-check-head">Grade yourself. Tick each thing your answer included:</div>
          <ul class="frq-checks">${p.checks.map(c => `<li><label><input type="checkbox"> ${esc(c)}</label></li>`).join("")}</ul>
        </details>
      </section>`).join("");
    app.innerHTML = `
      <div class="tabs" role="tablist">${tabs}</div>
      <div class="frq-layout">
        <div>
          <section class="card frq-scenario">
            <h2>${esc(frq.title)}</h2>
            ${paras(frq.scenario)}${frq.table ? tableHTML(frq.table) : ""}${paras(frq.after)}
          </section>
          <details class="card frq-verbs">
            <summary>What each task verb is asking for</summary>
            <ul>${verbs.rows.map(r => `<li><strong>${esc(r[0])}:</strong> ${esc(r[1])}.</li>`).join("")}</ul>
          </details>
        </div>
        <div>
          ${parts}
          <section class="card frq-score" aria-live="polite">
            <strong>Your score: <span id="frq-score">0</span> of ${totalChecks} points</strong>
            <div class="bar"><span id="frq-bar" style="width:0%"></span></div>
            <p class="muted">Write first, then open each model answer. A different answer still earns the points if it does everything on the checklist. Your writing is saved on this device.</p>
            <button class="link" data-clear>Clear my answers to this FRQ</button>
          </section>
        </div>
      </div>`;
    app.oninput = e => {
      if (e.target.matches(".frq-checks input")) {
        const n = app.querySelectorAll(".frq-checks input:checked").length;
        app.querySelector("#frq-score").textContent = n;
        app.querySelector("#frq-bar").style.width = `${n / totalChecks * 100}%`;
        return;
      }
      const t = e.target.closest(".frq-answer");
      if (!t) return;
      const all = store.get(FRQ_KEY, {});
      all[`${frq.id}:${t.dataset.part}`] = t.value;
      store.set(FRQ_KEY, all);
    };
    app.onclick = e => {
      const t = e.target.closest("button");
      if (!t) return;
      if (t.dataset.frq) return go("frq", t.dataset.frq);
      if (t.hasAttribute("data-clear") && confirm("Clear what you wrote for this FRQ?")) {
        const all = store.get(FRQ_KEY, {});
        frq.parts.forEach((_, i) => delete all[`${frq.id}:${i}`]);
        store.set(FRQ_KEY, all);
        go("frq", frq.id);
      }
    };
  };

  go("home");
})();
