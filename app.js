const C = window.CONFIG, UI = window.UI;
const $ = (id) => document.getElementById(id);

/* ---------- Language: labels are English, your messages (config.js) are Thai ---------- */
const lang = "en";

const tr = (v) => (v && typeof v === "object" ? v[lang] || v.en || "" : v || "");
const ui = (k) => UI[lang][k];
const fill = (s, x = {}) => s.replace(/\{(\w+)\}/g, (m, k) => (k === "her" ? tr(C.herName) : k === "me" ? tr(C.myName) : k in x ? x[k] : m));
const esc = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
const paras = (v) => fill(tr(v)).split(/\n+/).map((p) => p.trim()).filter(Boolean).map((p) => `<p>${esc(p)}</p>`).join("");

let step = 0, seen = 0, sceneIdx = 0, opened = false, tries = 0;
const scenes = C.story;
const chapters = [...document.querySelectorAll(".chapter")];

/* ---------- Chapters & progress ---------- */
function go(n) {
  n = Math.max(0, Math.min(3, n));
  step = n; seen = Math.max(seen, n);
  chapters.forEach((c, i) => c.classList.toggle("active", i === n));
  $("stage").scrollTop = 0;
  renderDots();
  if (n === 1) showScene(sceneIdx);
}
function renderDots() {
  $("dots").innerHTML = ui("chapters").map((nm, i) =>
    `<button data-go="${i}" class="${i === step ? "on" : ""}" ${i > seen ? "disabled" : ""}>0${i + 1} ${nm}</button>`).join("");
  $("prevCh").disabled = step === 0;
  $("nextCh").disabled = step >= seen;
}
document.addEventListener("click", (e) => {
  const g = e.target.closest("[data-go]"); if (g && !g.disabled) go(+g.dataset.go);
});
$("prevCh").onclick = () => go(step - 1);
$("nextCh").onclick = () => go(step + 1);

/* ---------- Floating hearts ---------- */
for (let i = 0; i < 14; i++) {
  const s = document.createElement("span");
  s.textContent = i % 3 === 0 ? "✦" : "♥";
  s.style.cssText = `left:${(i * 37) % 100}%;font-size:${10 + (i % 4) * 6}px;animation-duration:${12 + (i % 5) * 3}s;animation-delay:${i * 0.9}s`;
  $("hearts").appendChild(s);
}

/* ---------- Typewriter ---------- */
let twTimer;
function type(el, text, speed, done, animate = true) {
  clearInterval(twTimer);
  if (!animate) { el.textContent = text; if (done) done(); return; }
  let n = 0; el.textContent = "";
  twTimer = setInterval(() => {
    el.textContent = text.slice(0, ++n);
    if (n >= text.length) { clearInterval(twTimer); if (done) done(); }
  }, speed);
}

/* ---------- 1. Letter ---------- */
function renderLetter() {
  $("toLine").textContent = `${ui("to")} ${tr(C.herName)} ♡`;
  $("letterEyebrow").textContent = ui(opened ? "delivery" : "eyebrow1");
  $("letterTitle").innerHTML = ui(opened ? "mailTitle" : "hello");
  $("lGreet").textContent = fill(tr(C.letter.greeting));
  $("lBody").textContent = fill(tr(C.letter.body));
  $("lSign").textContent = fill(tr(C.letter.signoff));
}
$("envelope").onclick = () => {
  if (opened) return;
  opened = true;
  $("envelope").classList.add("open");
  $("tapHint").classList.add("hidden");
  $("letterSub").classList.add("hidden");
  renderLetter();
  setTimeout(() => $("letter").classList.remove("hidden"), 1000);
};

/* ---------- 2. Story ---------- */
$("tabs").innerHTML = scenes.map((_, i) => `<button data-scene="${i}">0${i + 1}</button>`).join("");
$("tabs").onclick = (e) => { const b = e.target.closest("[data-scene]"); if (b) showScene(+b.dataset.scene); };
$("prevScene").addEventListener("click", () => showScene(sceneIdx - 1));
$("nextScene").addEventListener("click", () => showScene(sceneIdx + 1));
$("scenePhoto").onerror = () => $("scenePhoto").classList.add("hidden");

function showScene(i, animate = true) {
  sceneIdx = Math.max(0, Math.min(scenes.length, i));
  const card = $("sceneCard"), end = sceneIdx === scenes.length, s = scenes[sceneIdx];
  [...$("tabs").children].forEach((b, k) => b.classList.toggle("on", k === sceneIdx));
  $("prevScene").disabled = sceneIdx === 0;
  $("sceneNav").classList.toggle("hidden", end);
  if (animate) { card.classList.remove("swap"); void card.offsetWidth; card.classList.add("swap"); }

  const photo = $("scenePhoto");
  if (s && s.photo) { photo.src = s.photo; photo.classList.remove("hidden"); } else photo.classList.add("hidden");

  if (end) {
    $("frameLabel").textContent = ui("end");
    card.innerHTML = `<p class="endline" id="tw" lang="th"></p><button class="btn hidden" id="contBtn" data-go="2">${ui("cont")}</button>`;
    type($("tw"), tr(C.storyEnding), 40, () => $("contBtn").classList.remove("hidden"), animate);
  } else {
    const sc = fill(ui("scene"), { n: sceneIdx + 1 });
    $("frameLabel").textContent = `${sc} · ${tr(s.tag)}`;
    card.innerHTML = `<p class="eyebrow">${esc(sc)}: ${esc(tr(s.tag))}</p><h3>${esc(tr(s.title))}</h3><p class="line" id="tw" lang="th"></p>
      <div class="more-wrap"><div class="story-text" id="storyText" lang="th">${paras(s.text)}</div><div class="more-hint hidden" id="moreHint">${ui("more")}</div></div>`;
    type($("tw"), tr(s.line), 45, null, animate);
    const st = $("storyText"), hint = $("moreHint");
    const check = () => hint.classList.toggle("hidden", st.scrollHeight - st.clientHeight - st.scrollTop < 8);
    st.addEventListener("scroll", check);
    check(); setTimeout(check, 600);
  }
}
function renderStoryHead() {
  $("filmLabel").textContent = fill(ui("filmCount"), { n: scenes.length });
  $("starring").textContent = fill(ui("starring"));
}

/* ---------- 3. Song ---------- */
const audio = $("audio"), S = C.song;
audio.src = S.src;
audio.volume = 0.8;
if (S.cover) $("cover").innerHTML = `<img src="${S.cover}" alt="" onerror="this.remove()">`;
function renderSong() {
  $("songTitle").textContent = tr(S.title);
  $("songSub").textContent = `${tr(S.artist)} · ${fill(tr(S.dedication))}`;
  $("teaser").textContent = tr(S.teaser);
  $("fade").textContent = tr(S.teaser);
}
const bars = [];
for (let i = 0; i < 26; i++) {
  const b = document.createElement("span");
  b.style.height = `${35 + ((i * 7) % 10) * 6.5}%`;
  b.style.animationDuration = `${0.6 + (i % 4) * 0.15}s`;
  $("bars").appendChild(b); bars.push(b);
}
const fmt = (s) => (isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}` : "0:00");
function updatePlayer() {
  const t = audio.currentTime, d = audio.duration || 0, playing = !audio.paused;
  $("playBtn").textContent = playing ? "❚❚" : "▶";
  document.body.classList.toggle("playing", playing);
  $("seek").max = d; $("seek").value = t;
  $("time").textContent = `${fmt(t)} / ${fmt(d)}`;
  bars.forEach((b, i) => b.classList.toggle("done", d && i / bars.length < t / d));
  $("teaser").classList.toggle("hidden", !(d && t > 0 && (d - t < 10 || t / d > 0.75)));
}
["timeupdate", "loadedmetadata", "play", "pause"].forEach((e) => audio.addEventListener(e, updatePlayer));
audio.addEventListener("error", () => $("songErr").classList.remove("hidden"));
// Only when the song really finishes (not when paused) → go to the question
audio.addEventListener("ended", () => {
  if (step !== 2) return;
  $("fade").classList.remove("hidden");
  setTimeout(() => { go(3); $("fade").classList.add("hidden"); }, 2600);
});
$("playBtn").onclick = () => (audio.paused ? audio.play().catch(() => $("songErr").classList.remove("hidden")) : audio.pause());
$("seek").oninput = (e) => (audio.currentTime = +e.target.value);
$("vol").oninput = (e) => (audio.volume = +e.target.value);
$("upload").onchange = (e) => {
  const f = e.target.files[0]; if (!f) return;
  audio.src = URL.createObjectURL(f);
  $("songErr").classList.add("hidden");
  audio.play().catch(() => {});
};

/* ---------- 4. The question ---------- */
const Q = C.question;
function renderQuestion() {
  $("qIntro").textContent = tr(Q.intro);
  const w = tr(Q.ask).split(" ");
  $("qAsk").innerHTML = w.length > 1 ? `${esc(w.slice(0, -1).join(" "))} <em>${esc(w[w.length - 1])}</em>` : `<em>${esc(w[0])}</em>`;
  $("qSub").textContent = tr(Q.sub);
  if (tries) $("noMsg").textContent = tr(C.noMessages[(tries - 1) % C.noMessages.length]);
  $("cTitle").textContent = tr(C.celebration.title);
  $("cText").textContent = tr(C.celebration.text);
}
function dodge(e) {
  e.preventDefault();
  const box = $("askBox").getBoundingClientRect(), no = $("noBtn"), r = no.getBoundingClientRect(), pad = 12;
  no.classList.add("loose");
  no.style.left = `${pad + Math.random() * (box.width - r.width - pad * 2)}px`;
  no.style.top = `${pad + Math.random() * (box.height - r.height - pad * 2)}px`;
  tries++;
  $("noMsg").textContent = tr(C.noMessages[(tries - 1) % C.noMessages.length]);
  $("yesBtn").style.transform = `scale(${1 + Math.min(tries, 6) * 0.07})`;
}
$("noBtn").addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") dodge(e); });
$("noBtn").addEventListener("pointerdown", dodge);
$("noBtn").addEventListener("click", dodge);
$("mainCat").src = C.celebration.mainCat;
$("yesBtn").onclick = () => { $("askBox").classList.add("hidden"); $("celebrate").classList.remove("hidden"); };

/* ---------- Apply language everywhere ---------- */
function applyLang() {
  document.documentElement.lang = lang;
  document.title = ui("brand");
  document.querySelectorAll("[data-i18n]").forEach((el) => (el.textContent = ui(el.dataset.i18n)));
  renderLetter(); renderDots(); renderStoryHead(); renderSong(); renderQuestion();
  if (step === 1) showScene(sceneIdx, false);
}
applyLang();