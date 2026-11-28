(() => {
"use strict";
const $ = (s, el = document) => el.querySelector(s);
const app = $("#app");
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- saved progress ---------- */
const KEY = "parlo.v1";
const DEFAULTS = { lang: "fr", xp: 0, streak: 0, last: null, done: {} };
let S = (() => { try { return Object.assign({}, DEFAULTS, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) { return Object.assign({}, DEFAULTS); } })();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
function addXP(n) {
  S.xp += n;
  const today = new Date().toDateString();
  if (S.last !== today) {
    const y = new Date(Date.now() - 864e5).toDateString();
    S.streak = S.last === y ? S.streak + 1 : 1;
    S.last = today;
  }
  save(); renderStats();
}
function renderStats() { $("#streak").textContent = "🔥 " + S.streak; $("#xp").textContent = "⭐ " + S.xp + " XP"; }

/* ---------- speech: talk + listen ---------- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const NO_SR = '<div class="note">Your browser can\'t listen to speech. Open this page in Chrome, Edge or Safari to use the microphone.</div>';
let voices = [];
if ("speechSynthesis" in window) { voices = speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = () => { voices = speechSynthesis.getVoices(); }; }
let rec = null;

function speak(text, lang, rate = 0.9) {
  return new Promise(res => {
    if (!("speechSynthesis" in window)) return res();
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang; u.rate = rate;
    const v = voices.find(v => v.lang.replace("_", "-").toLowerCase().startsWith(lang.slice(0, 2)));
    if (v) u.voice = v;
    u.onend = res; u.onerror = res;
    speechSynthesis.speak(u);
  });
}
function listen(lang) {
  return new Promise((resolve, reject) => {
    if (!SR) return reject(new Error("unsupported"));
    const r = new SR();
    r.lang = lang; r.interimResults = false; r.maxAlternatives = 5;
    let got = false;
    r.onresult = e => { got = true; resolve([...e.results[0]].map(a => a.transcript)); };
    r.onerror = e => reject(new Error(e.error));
    r.onend = () => { if (!got) reject(new Error("no-speech")); };
    rec = r;
    try { r.start(); } catch (e) { reject(e); }
  });
}
function stopAll() {
  try { speechSynthesis.cancel(); } catch (e) {}
  try { rec && rec.abort(); } catch (e) {}
  rec = null;
}
function micError(e) {
  const m = e && e.message;
  if (m === "not-allowed" || m === "service-not-allowed") return "Microphone is blocked. Allow it in your browser's site settings, then try again.";
  if (m === "no-speech") return "I didn't catch anything. Tap the mic and try again.";
  if (m === "unsupported") return NO_SR;
  return "Couldn't hear that (" + esc(m || "error") + "). Try again.";
}

/* ---------- pronunciation scoring ---------- */
function tokens(s, lang) {
  s = s.toLowerCase().replace(/ё/g, "е");
  if (lang === "fr") s = s.normalize("NFD").replace(/[̀-ͯ]/g, "");
  return s.split(/[\s'’\-]+/).map(w => w.replace(/[^\p{L}\p{N}]/gu, "")).filter(Boolean);
}
function lev(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
const sim = (a, b) => 1 - lev(a, b) / Math.max(a.length, b.length, 1);
function score(target, heard, lang) {
  const orig = target.split(/[\s'’\-]+/).map(w => w.replace(/[^\p{L}\p{N}]/gu, "")).filter(Boolean);
  const tw = tokens(target, lang);
  let best = { pct: -1, missed: orig, heard: heard[0] || "" };
  for (const h of heard) {
    const hw = tokens(h, lang), used = new Set(), missed = [];
    let hit = 0;
    tw.forEach((w, k) => {
      let bi = -1, bs = 0;
      hw.forEach((x, i) => { if (used.has(i)) return; const s = sim(w, x); if (s > bs) { bs = s; bi = i; } });
      if (bs >= 0.75) { hit++; used.add(bi); } else missed.push(orig[k] || w);
    });
    const pct = Math.round(hit / tw.length * 100);
    if (pct > best.pct) best = { pct, missed, heard: h };
  }
  return best;
}
function feedbackHTML(r) {
  const cls = r.pct >= 80 ? "good" : r.pct >= 50 ? "ok" : "bad";
  const msg = r.pct >= 80 ? "Great pronunciation!" : r.pct >= 50 ? "Close, listen once more." : "Let's try again.";
  return `<div class="score ${cls}">${r.pct}%</div><div>${msg}</div>
    <div class="muted">I heard: “${esc(r.heard)}”</div>
    ${r.missed.length && r.pct < 100 ? `<div>Work on: ${r.missed.map(w => `<span class="miss">${esc(w)}</span>`).join("")}</div>` : ""}`;
}

/* ---------- navigation ---------- */
let V = { name: "home" };
let T = {};
const L = () => LANGS[S.lang];
const lesson = () => L().lessons.find(l => l.id === V.id);
let pane = null;

function go(v) { stopAll(); V = v; T = {}; render(); window.scrollTo(0, 0); }
function render() {
  renderStats();
  if (V.name === "home") return viewHome();
  if (V.name === "lesson") return viewLesson();
  if (V.name === "talk") return viewTalk();
}

/* ---------- home ---------- */
function viewHome() {
  const lessons = L().lessons, done = S.done;
  const cnt = lessons.filter(l => done[l.id]).length;
  app.innerHTML = `
    <section class="hero"><h1>Speak ${esc(L().name)} out loud.</h1>
    <p>Short lessons, real speaking practice, and a tutor that talks back.</p></section>
    <div class="seg">${Object.entries(LANGS).map(([k, v]) => `<button data-act="lang" data-v="${k}" class="${k === S.lang ? "on" : ""}">${v.flag} ${esc(v.name)}</button>`).join("")}</div>
    <div class="progress"><div style="width:${cnt / lessons.length * 100}%"></div></div>
    <p class="muted">${cnt} of ${lessons.length} lessons complete</p>
    <div class="grid">
      ${lessons.map(l => `<button class="card" data-act="open" data-v="${l.id}">
        <span class="emoji">${l.emoji}</span><b>${esc(l.title)}</b>
        <small>${l.phrases.length} phrases · dialogue · quiz</small>
        ${done[l.id] ? `<span class="badge">✓ ${done[l.id].best}%</span>` : ""}</button>`).join("")}
      <button class="card talk" data-act="talk"><span class="emoji">💬</span><b>Talk with ${esc(L().tutorName)}</b><small>Free conversation with your AI tutor</small></button>
    </div>`;
}

/* ---------- lesson shell ---------- */
function viewLesson() {
  const l = lesson(), tab = V.tab || "learn";
  app.innerHTML = `<button class="link" data-act="home">← All lessons</button>
    <h2>${l.emoji} ${esc(l.title)}</h2>
    <nav class="tabs">${["learn", "speak", "dialogue", "quiz"].map(t => `<button data-act="tab" data-v="${t}" class="${t === tab ? "on" : ""}">${t}</button>`).join("")}</nav>
    <div id="pane"></div>`;
  pane = $("#pane");
  ({ learn: tabLearn, speak: tabSpeak, dialogue: tabDialogue, quiz: tabQuiz })[tab]();
}

/* ---------- learn ---------- */
function tabLearn() {
  const l = lesson();
  pane.innerHTML = `<p class="muted">Tap 🔊 to hear each phrase, 🐢 for slow.</p>` + l.phrases.map((p, i) => `
    <div class="phrase"><button class="icon" data-act="say" data-v="${i}">🔊</button><button class="icon" data-act="say" data-v="${i}" data-slow="1">🐢</button>
    <div class="txt"><b>${esc(p.t)}</b>${p.r ? `<div class="rom">${esc(p.r)}</div>` : ""}<div class="en">${esc(p.e)}</div></div></div>`).join("") +
    `<div class="row"><button class="btn" data-act="tab" data-v="speak">Practice speaking →</button></div>`;
}

/* ---------- speak (repeat after me) ---------- */
function tabSpeak() {
  const l = lesson(), n = l.phrases.length;
  T.i = T.i || 0; T.scores = T.scores || [];
  if (T.i >= n) {
    const avg = Math.round(l.phrases.reduce((a, _, k) => a + (T.scores[k] || 0), 0) / n);
    if (!T.paid) { T.paid = true; addXP(5 + Math.round(avg / 10)); }
    pane.innerHTML = `<div class="stage"><div class="big">Round complete</div><div class="score ${avg >= 70 ? "good" : "ok"}" style="font-size:44px;font-weight:800">${avg}%</div>
      <p class="muted">Average pronunciation score</p>
      <div class="row"><button class="btn ghost" data-act="restart">Again</button><button class="btn" data-act="tab" data-v="dialogue">Try the dialogue →</button></div></div>`;
    return;
  }
  const p = l.phrases[T.i];
  pane.innerHTML = `<div class="stage"><div class="count">${T.i + 1} / ${n}</div>
    <div class="big">${esc(p.t)}</div>${p.r ? `<div class="rom">${esc(p.r)}</div>` : ""}<div class="en">${esc(p.e)}</div>
    <div class="row"><button class="btn ghost" data-act="say" data-v="${T.i}">🔊 Listen</button><button class="btn ghost" data-act="say" data-v="${T.i}" data-slow="1">🐢 Slow</button></div>
    <button class="mic" id="mic" data-act="rec" aria-label="Record">🎤</button>
    <div id="fb" class="fb">Tap the mic and say it out loud.</div>
    <div class="row"><button class="btn ghost" data-act="next">Skip</button><button class="btn" id="next" data-act="next" hidden>Next →</button></div></div>`;
}

/* ---------- dialogue (role-play) ---------- */
function tabDialogue() {
  const d = lesson().dialogue;
  T.i = T.i || 0;
  const bub = (x, me) => `<div class="bub ${me ? "me" : ""}"><div class="who">${esc(x.who)}</div>${esc(x.t)}<div class="tr">${esc(x.e)}</div></div>`;
  let html = `<div class="chat">` + d.slice(0, T.i).map(x => bub(x, x.who === "You")).join("");
  if (T.i >= d.length) {
    pane.innerHTML = html + `</div><div class="stage"><div class="big">Nice conversation! 🎉</div><div class="row"><button class="btn ghost" data-act="restart">Replay</button><button class="btn" data-act="tab" data-v="quiz">Take the quiz →</button></div></div>`;
    if (!T.paid) { T.paid = true; addXP(10); }
    return;
  }
  const cur = d[T.i];
  if (cur.who !== "You") {
    pane.innerHTML = html + bub(cur, false) + `</div><div class="row"><button class="btn ghost" data-act="dsay">🔊 Replay</button><button class="btn" data-act="dnext">Continue →</button></div>`;
    speak(cur.t, L().speech);
  } else {
    pane.innerHTML = html + bub(cur, true).replace("bub me", "bub me") + `</div><div class="stage"><div class="muted">Your turn, say your line</div>
      <button class="mic" id="mic" data-act="drec" aria-label="Record">🎤</button><div id="fb" class="fb">Tap the mic.</div>
      <div class="row"><button class="btn ghost" data-act="dsay">🔊 Hear it</button><button class="btn ghost" data-act="dnext">Skip</button><button class="btn" id="next" data-act="dnext" hidden>Continue →</button></div></div>`;
  }
}

/* ---------- quiz ---------- */
function tabQuiz() {
  const l = lesson();
  if (!T.q) {
    T.q = shuffle(l.phrases).map((p, i) => {
      const others = shuffle(l.phrases.filter(x => x !== p)).slice(0, 3);
      const type = i % 2 ? "translate" : "listen";
      const opts = shuffle([p, ...others]);
      return { p, type, opts };
    });
    T.k = 0; T.right = 0;
  }
  if (T.k >= T.q.length) {
    const pct = Math.round(T.right / T.q.length * 100);
    if (!T.paid) {
      T.paid = true; addXP(5 + Math.round(pct / 5));
      if (pct >= 60) { const prev = (S.done[l.id] || {}).best || 0; S.done[l.id] = { best: Math.max(prev, pct) }; save(); }
    }
    pane.innerHTML = `<div class="stage"><div class="big">${pct >= 60 ? "Lesson complete! 🎉" : "Almost there"}</div>
      <div class="score ${pct >= 60 ? "good" : "ok"}" style="font-size:44px;font-weight:800">${T.right} / ${T.q.length}</div>
      <p class="muted">${pct >= 60 ? "Saved to your progress." : "Score 60% or more to complete the lesson."}</p>
      <div class="row"><button class="btn ghost" data-act="requiz">Retry</button><button class="btn" data-act="home">All lessons</button></div></div>`;
    return;
  }
  const q = T.q[T.k];
  const prompt = q.type === "listen"
    ? `<div class="muted">Listen, then pick the meaning</div><button class="mic" style="background:var(--accent)" data-act="qsay" aria-label="Play">🔊</button>`
    : `<div class="muted">How do you say…</div><div class="big">${esc(q.p.e)}</div>`;
  pane.innerHTML = `<div class="stage" style="margin-bottom:14px"><div class="count">${T.k + 1} / ${T.q.length}</div>${prompt}</div>
    ${q.opts.map((o, i) => `<button class="opt" data-act="pick" data-v="${i}">${esc(q.type === "listen" ? o.e : o.t)}</button>`).join("")}
    <div class="row"><button class="btn" id="next" data-act="qnext" hidden>Next →</button></div>`;
  if (q.type === "listen") speak(q.p.t, L().speech);
}

/* ---------- AI talk-back ---------- */
function viewTalk() {
  const lg = L();
  if (!T.msgs) {
    const hello = S.lang === "fr"
      ? { text: "Bonjour ! Je suis Camille. Comment ça va aujourd'hui ?", translation: "Hello! I'm Camille. How are you today?" }
      : { text: "Здравствуйте! Я Аня. Как у вас дела сегодня?", translation: "Hello! I'm Anya. How are you today?" };
    T.msgs = [{ role: "assistant", ...hello, correction: "" }];
  }
  app.innerHTML = `<button class="link" data-act="home">← All lessons</button>
    <h2>💬 Talk with ${esc(lg.tutorName)}</h2>
    <p class="muted">Speak or type in ${esc(lg.name)}. ${esc(lg.tutorName)} answers out loud and gently corrects your mistakes.</p>
    ${SR ? "" : NO_SR}
    <div class="chat" id="chat"></div>
    <form class="composer" id="composer"><button type="button" class="mic" id="tmic" data-act="tmic" aria-label="Speak">🎤</button>
    <input id="tin" placeholder="Type in ${esc(lg.name)}…" autocomplete="off" lang="${lg.speech}"><button class="btn">Send</button></form>`;
  drawChat();
  $("#composer").addEventListener("submit", e => { e.preventDefault(); const v = $("#tin").value.trim(); if (v) { $("#tin").value = ""; sendTalk(v); } });
  const last = T.msgs[T.msgs.length - 1];
  if (T.msgs.length === 1) speak(last.text, lg.speech);
}
function drawChat() {
  const chat = $("#chat"); if (!chat) return;
  chat.innerHTML = T.msgs.map((m, i) => m.role === "user"
    ? `<div class="bub me">${esc(m.text)}</div>`
    : `<div class="bub"><div class="who">${esc(L().tutorName)} <button class="mini" data-act="msay" data-v="${i}">🔊</button></div>${esc(m.text)}
       ${m.translation ? `<div class="tr">${esc(m.translation)}</div>` : ""}${m.correction ? `<div class="fix">✎ ${esc(m.correction)}</div>` : ""}</div>`).join("")
    + (T.busy ? `<div class="bub"><span class="muted">${esc(L().tutorName)} is thinking…</span></div>` : "");
  window.scrollTo(0, document.body.scrollHeight);
}
async function sendTalk(text) {
  if (T.busy) return;
  T.msgs.push({ role: "user", text });
  T.busy = true; drawChat();
  try {
    const res = await fetch("/.netlify/functions/tutor", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lang: S.lang, messages: T.msgs.map(m => ({ role: m.role, text: m.text })) })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Tutor error");
    T.msgs.push({ role: "assistant", text: data.reply, translation: data.translation || "", correction: data.correction || "" });
    addXP(2);
    T.busy = false; drawChat();
    speak(data.reply, L().speech);
  } catch (err) {
    T.busy = false;
    T.msgs.push({ role: "assistant", text: "…", translation: "The AI tutor isn't reachable yet. Deploy the Netlify function and set ANTHROPIC_API_KEY (see README). Error: " + err.message, correction: "" });
    drawChat();
  }
}

/* ---------- click handling ---------- */
const ACT = {
  home: () => go({ name: "home" }),
  lang: v => { S.lang = v; save(); go({ name: "home" }); },
  open: v => go({ name: "lesson", id: v, tab: "learn" }),
  talk: () => go({ name: "talk" }),
  tab: v => { stopAll(); V.tab = v; T = {}; if (V.name === "lesson") viewLesson(); },
  restart: () => { stopAll(); T = {}; viewLesson(); },
  requiz: () => { T = {}; viewLesson(); },
  say: (v, b) => speak(lesson().phrases[+v].t, L().speech, b.dataset.slow ? 0.6 : 0.9),
  msay: v => speak(T.msgs[+v].text, L().speech),
  async rec() {
    const mic = $("#mic"), fb = $("#fb");
    if (!SR) { fb.innerHTML = NO_SR; return; }
    stopAll(); mic.classList.add("live"); fb.textContent = "Listening…";
    try {
      const heard = await listen(L().speech);
      const p = lesson().phrases[T.i], r = score(p.t, heard, S.lang);
      T.scores[T.i] = Math.max(T.scores[T.i] || 0, r.pct);
      fb.innerHTML = feedbackHTML(r); $("#next").hidden = false;
    } catch (e) { fb.innerHTML = micError(e); }
    mic.classList.remove("live");
  },
  next: () => { T.i++; tabSpeak(); },
  dsay: () => speak(lesson().dialogue[T.i].t, L().speech),
  dnext: () => { stopAll(); T.i++; tabDialogue(); },
  async drec() {
    const mic = $("#mic"), fb = $("#fb");
    if (!SR) { fb.innerHTML = NO_SR; return; }
    stopAll(); mic.classList.add("live"); fb.textContent = "Listening…";
    try {
      const heard = await listen(L().speech);
      const r = score(lesson().dialogue[T.i].t, heard, S.lang);
      fb.innerHTML = feedbackHTML(r); $("#next").hidden = false;
    } catch (e) { fb.innerHTML = micError(e); }
    mic.classList.remove("live");
  },
  qsay: () => speak(T.q[T.k].p.t, L().speech),
  pick(v, b) {
    const q = T.q[T.k];
    if (T.answered) return;
    T.answered = true;
    const chosen = q.opts[+v], ok = chosen === q.p;
    if (ok) T.right++;
    b.classList.add(ok ? "right" : "wrong");
    document.querySelectorAll(".opt").forEach((el, i) => { if (q.opts[i] === q.p) el.classList.add("right"); });
    $("#next").hidden = false;
    if (q.type === "translate") speak(q.p.t, L().speech);
  },
  qnext: () => { T.answered = false; T.k++; tabQuiz(); },
  async tmic() {
    const mic = $("#tmic");
    if (!SR) return;
    stopAll(); mic.classList.add("live");
    try { const heard = await listen(L().speech); mic.classList.remove("live"); sendTalk(heard[0]); }
    catch (e) { mic.classList.remove("live"); if (e.message !== "no-speech" && e.message !== "aborted") alert(micError(e).replace(/<[^>]+>/g, "")); }
  }
};
document.addEventListener("click", e => {
  const b = e.target.closest("[data-act]");
  if (b && ACT[b.dataset.act]) ACT[b.dataset.act](b.dataset.v, b);
});

render();
})();
