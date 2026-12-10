const C = window.CONFIG;
const $ = (id) => document.getElementById(id);
const fill = (s) => s.split("{her}").join(C.herName).split("{me}").join(C.myName);

/* ---------- Chapters & progress ---------- */
const chapters = [...document.querySelectorAll(".chapter")];
const names = ["Letter", "Story", "Song", "Ask"];
let step = 0, seen = 0;

function go(n) {
  n = Math.max(0, Math.min(3, n));
  step = n; seen = Math.max(seen, n);
  chapters.forEach((c, i) => c.classList.toggle("active", i === n));
  $("stage").scrollTop = 0;
  renderDots();
  if (n === 1) showScene(sceneIdx);
}
function renderDots() {
  $("dots").innerHTML = names.map((nm, i) =>
    `<button data-go="${i}" class="${i === step ? "on" : ""}" ${i > seen ? "disabled" : ""}>0${i + 1} ${nm}</button>`).join("");
  $("prevCh").disabled = step === 0;
  $("nextCh").disabled = step >= seen;
}
document.addEventListener("click", (e) => { const b = e.target.closest("[data-go]"); if (b && !b.disabled) go(+b.dataset.go); });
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
function type(el, text, speed = 45, done) {
  clearInterval(twTimer);
  let n = 0; el.textContent = "";
  twTimer = setInterval(() => {
    el.textContent = text.slice(0, ++n);
    if (n >= text.length) { clearInterval(twTimer); if (done) done(); }
  }, speed);
}

/* ---------- 1. Letter ---------- */
$("toLine").textContent = `TO: ${C.herName.toUpperCase()} ♡`;
$("lGreet").textContent = fill(C.letter.greeting);
$("lBody").textContent = fill(C.letter.body);
$("lSign").textContent = fill(C.letter.signoff);
$("envelope").onclick = () => {
  if ($("envelope").classList.contains("open")) return;
  $("envelope").classList.add("open");
  $("tapHint").classList.add("hidden");
  $("letterSub").classList.add("hidden");
  $("letterEyebrow").textContent = "special delivery";
  $("letterTitle").innerHTML = "You've got <em>love mail.</em>";
  setTimeout(() => $("letter").classList.remove("hidden"), 1000);
};

/* ---------- 2. Story ---------- */
const scenes = C.story;
let sceneIdx = 0;
$("filmLabel").textContent = `a short film in ${scenes.length} scenes`;
$("starring").textContent = `Starring ${C.herName} (and a very obvious ${C.myName}).`;
$("tabs").innerHTML = scenes.map((_, i) => `<button data-scene="${i}">0${i + 1}</button>`).join("");
$("tabs").onclick = (e) => { const b = e.target.closest("[data-scene]"); if (b) showScene(+b.dataset.scene); };
$("prevScene").onclick = () => showScene(sceneIdx - 1);
$("nextScene").onclick = () => showScene(sceneIdx + 1);
$("scenePhoto").onerror = () => $("scenePhoto").classList.add("hidden");

function showScene(i) {
  sceneIdx = Math.max(0, Math.min(scenes.length, i));
  const card = $("sceneCard"), end = sceneIdx === scenes.length, s = scenes[sceneIdx];
  [...$("tabs").children].forEach((b, k) => b.classList.toggle("on", k === sceneIdx));
  $("prevScene").disabled = sceneIdx === 0;
  $("sceneNav").classList.toggle("hidden", end);
  card.classList.remove("swap"); void card.offsetWidth; card.classList.add("swap");

  const photo = $("scenePhoto");
  if (s && s.photo) { photo.src = s.photo; photo.classList.remove("hidden"); } else photo.classList.add("hidden");

  if (end) {
    $("frameLabel").textContent = "The end... almost";
    card.innerHTML = `<p class="endline" id="tw"></p><button class="btn hidden" id="contBtn" data-go="2">Continue to the next chapter →</button>`;
    type($("tw"), C.storyEnding, 40, () => $("contBtn").classList.remove("hidden"));
  } else {
    $("frameLabel").textContent = `Scene ${sceneIdx + 1} · ${s.tag}`;
    card.innerHTML = `<p class="eyebrow">Scene ${sceneIdx + 1}: ${s.tag}</p><h3>${s.title}</h3><p class="line" id="tw"></p><p class="muted">${s.text}</p>`;
    type($("tw"), s.line);
  }
}

/* ---------- 3. Song ---------- */
const audio = $("audio");
const S = C.song;
audio.src = S.src;
audio.volume = 0.8;
$("songTitle").textContent = S.title;
$("songSub").textContent = `${S.artist} · ${fill(S.dedication)}`;
$("teaser").textContent = S.teaser;
$("fade").textContent = S.teaser;
if (S.cover) $("cover").innerHTML = `<img src="${S.cover}" alt="" onerror="this.remove()">`;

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
const Q = C.question, words = Q.ask.split(" ");
$("qIntro").textContent = Q.intro;
$("qAsk").innerHTML = `${words.slice(0, -1).join(" ")} <em>${words[words.length - 1]}</em>`;
$("qSub").textContent = Q.sub;
let tries = 0;

function dodge(e) {
  e.preventDefault();
  const box = $("askBox").getBoundingClientRect(), no = $("noBtn"), r = no.getBoundingClientRect(), pad = 12;
  no.classList.add("loose");
  no.style.left = `${pad + Math.random() * (box.width - r.width - pad * 2)}px`;
  no.style.top = `${pad + Math.random() * (box.height - r.height - pad * 2)}px`;
  tries++;
  $("noMsg").textContent = C.noMessages[(tries - 1) % C.noMessages.length];
  $("yesBtn").style.transform = `scale(${1 + Math.min(tries, 6) * 0.07})`;
}
$("noBtn").addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") dodge(e); });
$("noBtn").addEventListener("pointerdown", dodge);
$("noBtn").addEventListener("click", dodge);

$("mainCat").src = C.celebration.mainCat;
$("cTitle").textContent = C.celebration.title;
$("cText").textContent = C.celebration.text;
$("yesBtn").onclick = () => { $("askBox").classList.add("hidden"); $("celebrate").classList.remove("hidden"); };

renderDots();
