// Paste your AdsGram Block IDs here:
const AD_CONFIG = {
  rewardId: "67840",
  interstitialId: "int-67841",
  taskId: "task-67842"
};

const SUBJECT_GAMES = [
  { id: "vocab", cat: "quant", mode: "wordle", icon: "🔤", title: "English Vocab Wordle", sub: "Guess 5-letter SSC/Bank words", tag: "WORDLE" },
  { id: "reasoning", cat: "quant", mode: "mcq", time: 25, icon: "🧠", title: "Reasoning Matrix", sub: "Series, coding & blood relations", tag: "25s BATTLE" },
  { id: "aptitude", cat: "quant", mode: "mcq", time: 30, icon: "➗", title: "Math Aptitude", sub: "Percentage, profit-loss & ratio", tag: "30s BATTLE" },
  { id: "geometry", cat: "quant", mode: "mcq", time: 30, icon: "📐", title: "Math Geometry", sub: "Triangles, circles & mensuration", tag: "30s BATTLE" },
  { id: "history", cat: "gs", mode: "mcq", time: 15, icon: "🏛️", title: "Indian History", sub: "Ancient, Medieval & Freedom Struggle", tag: "RIVAL DUEL" },
  { id: "polity", cat: "gs", mode: "mcq", time: 15, icon: "⚖️", title: "Indian Polity", sub: "Articles, Amendments & Parliament", tag: "RIVAL DUEL" },
  { id: "geography", cat: "gs", mode: "mcq", time: 15, icon: "🌍", title: "Geography Explorer", sub: "Rivers, mountains, climate & parks", tag: "RIVAL DUEL" },
  { id: "economy", cat: "gs", mode: "mcq", time: 15, icon: "📈", title: "Indian Economy", sub: "RBI, Budget, GST & Five-Year Plans", tag: "RIVAL DUEL" },
  { id: "physics", cat: "science", mode: "mcq", time: 15, icon: "⚛️", title: "Physics Lab", sub: "Units, optics, electricity & motion", tag: "RIVAL DUEL" },
  { id: "chemistry", cat: "science", mode: "mcq", time: 15, icon: "🧪", title: "Chemistry Zone", sub: "Periodic table, acids & formulas", tag: "RIVAL DUEL" },
  { id: "biology", cat: "science", mode: "mcq", time: 15, icon: "🧬", title: "Biology & Health", sub: "Human body, vitamins & diseases", tag: "RIVAL DUEL" },
  { id: "gk", cat: "gs", mode: "tf", time: 10, icon: "🏆", title: "Static GK Blitz", sub: "10s True/False awards, books & sports", tag: "TRUE/FALSE" },
  { id: "ca", cat: "gs", mode: "tf", time: 10, icon: "📰", title: "Current Affairs", sub: "10s True/False schemes & news", tag: "TRUE/FALSE" },
  { id: "computer", cat: "science", mode: "tf", time: 10, icon: "💻", title: "Computer & IT", sub: "10s True/False shortcuts & cyber", tag: "TRUE/FALSE" },
  { id: "science_tech", cat: "science", mode: "mcq", time: 15, icon: "🚀", title: "ISRO & Defence", sub: "Space missions, DRDO & missiles", tag: "RIVAL DUEL" },
  { id: "maharashtra", cat: "gs", mode: "mcq", time: 15, icon: "🗺️", title: "Maharashtra GK", sub: "MPSC, Talathi & Police Bharti special", tag: "MPSC DUEL" }
];

let tg = null;
let currentGameObj = null;
let isHandlingBack = false;

function loadSdkScript(url, cb) {
  const s = document.createElement("script");
  s.src = url;
  s.async = false;
  s.onload = function () { if (typeof cb === "function") cb(true); };
  s.onerror = function () { if (typeof cb === "function") cb(false); };
  document.head.appendChild(s);
}

const TG_SDK = ["https://", "telegram.", "org", "/js/telegram-web-app.js"].join("");
const ADSGRAM_SDK = ["https://", "sad.", "adsgram.", "ai", "/js/sad.min.js"].join("");

loadSdkScript(TG_SDK, function () {
  tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
  if (tg) {
    tg.ready();
    tg.expand();
    if (tg.enableClosingConfirmation) tg.enableClosingConfirmation();
    if (tg.BackButton) tg.BackButton.onClick(handleBackOrExit);
  }
});

loadSdkScript(ADSGRAM_SDK, function (loaded) {
  const inTelegram = window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initData;
  if (!loaded || !window.Adsgram || !inTelegram) return;
  const container = document.getElementById("adsgram-task-container");
  if (container && AD_CONFIG.taskId) {
    const taskEl = document.createElement("adsgram-task");
    taskEl.setAttribute("data-block-id", AD_CONFIG.taskId);
    taskEl.setAttribute("data-debug", "false");
    taskEl.style.display = "block";
    taskEl.style.marginTop = "10px";
    container.appendChild(taskEl);
  }
});

function showInterstitialAd(onDone) {
  let doneFlag = false;
  const finish = function () {
    if (!doneFlag) {
      doneFlag = true;
      if (typeof onDone === "function") onDone();
    }
  };
  try {
    const inTelegram = window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initData;
    if (inTelegram && window.Adsgram && AD_CONFIG.interstitialId) {
      const ctrl = window.Adsgram.init({ blockId: AD_CONFIG.interstitialId, debug: false });
      ctrl.addEventListener("onBannerNotFound", finish);
      ctrl.addEventListener("onError", finish);
      ctrl.show().then(finish).catch(finish);
      return;
    }
  } catch (e) {}
  finish();
}

function showRewardedAd(onDone) {
  let doneFlag = false;
  const finish = function () {
    if (!doneFlag) {
      doneFlag = true;
      if (typeof onDone === "function") onDone();
    }
  };
  try {
    const inTelegram = window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initData;
    if (inTelegram && window.Adsgram && Number(AD_CONFIG.rewardId) > 0) {
      const ctrl = window.Adsgram.init({ blockId: AD_CONFIG.rewardId, debug: false });
      ctrl.addEventListener("onBannerNotFound", function () { showInterstitialAd(finish); });
      ctrl.addEventListener("onError", function () { showInterstitialAd(finish); });
      ctrl.show().then(finish).catch(function () { showInterstitialAd(finish); });
      return;
    }
  } catch (e) {}
  showInterstitialAd(finish);
}

function showOnlyScreen(id) {
  ["hubScreen", "tfScreen", "mcqScreen", "wordleScreen", "endScreen"].forEach(function (s) {
    document.getElementById(s).classList.toggle("hidden", s !== id);
  });
}

function stopAllTimers() {
  clearInterval(tfTimer);
  clearInterval(mcqTimer);
}

function shuffleArray(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

/* =========================================================
   HUB RENDERING & CATEGORY FILTER
   ========================================================= */
function renderHubGrid(filterCat) {
  const grid = document.getElementById("hubGrid");
  grid.innerHTML = "";
  const list = filterCat === "all"
    ? SUBJECT_GAMES
    : SUBJECT_GAMES.filter(function (g) { return g.cat === filterCat; });

  list.forEach(function (game) {
    const card = document.createElement("div");
    card.className = "game-card";
    card.innerHTML =
      '<div>' +
        '<div class="gc-icon">' + game.icon + '</div>' +
        '<div class="gc-name">' + game.title + '</div>' +
        '<div class="gc-sub">' + game.sub + '</div>' +
      '</div>' +
      '<div class="gc-tag">' + game.tag + '</div>';
    card.addEventListener("click", function () { launchSubjectGame(game); });
    grid.appendChild(card);
  });
}

document.getElementById("catFilters").addEventListener("click", function (e) {
  if (!e.target.classList.contains("chip")) return;
  document.querySelectorAll(".chip").forEach(function (c) { c.classList.remove("active"); });
  e.target.classList.add("active");
  renderHubGrid(e.target.dataset.cat);
});

renderHubGrid("all");

function launchSubjectGame(game) {
  currentGameObj = game;
  if (tg && tg.BackButton) tg.BackButton.show();
  if (game.mode === "tf") startTF(game);
  else if (game.mode === "mcq") startMCQ(game);
  else if (game.mode === "wordle") startWordle(game);
}

/* =========================================================
   ENGINE 1: 10-SECOND TRUE / FALSE BLITZ
   ========================================================= */
let tfCards = [], tfIdx = 0, tfScore = 0, tfStreak = 0, tfBestStreak = 0;
let tfRevived = false, tfLocked = true, tfTimer = null, tfTimeLeft = 10000;
const TF_MAX_MS = 10000;

function tfMult(s) { return s >= 10 ? 5 : (s >= 5 ? 3 : (s >= 2 ? 2 : 1)); }

async function startTF(game) {
  tfIdx = 0; tfScore = 0; tfStreak = 0; tfBestStreak = 0; tfRevived = false; tfLocked = true;
  document.getElementById("tfScore").textContent = "0";
  document.getElementById("tfStreak").textContent = "🔥 0 (1x)";
  document.getElementById("tfSubjectBadge").textContent = game.icon + " " + game.title.toUpperCase();
  showOnlyScreen("tfScreen");
  await loadTFDeck(game.id);
}

async function loadTFDeck(subjectId) {
  stopAllTimers();
  document.getElementById("tfCounter").textContent = "LOADING AI DECK...";
  document.getElementById("tfStatement").textContent = "🤖 Generating 20 Hindi & English " + currentGameObj.title + " statements...";
  document.getElementById("tfNote").classList.add("hidden");
  try {
    const res = await fetch("/api/arcade", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: "tf", subject: subjectId })
    });
    const data = await res.json();
    if (!res.ok || !Array.isArray(data.cards) || data.cards.length < 10) throw new Error(data.error || "Failed");
    tfCards = data.cards;
    renderTFCard();
  } catch (e) {
    document.getElementById("tfStatement").textContent = "⚠️ Error (" + e.message + "). Tap TRUE/FALSE to retry.";
    tfCards = [];
    tfLocked = false;
  }
}

function renderTFCard() {
  stopAllTimers();
  if (tfIdx >= tfCards.length) {
    openEndModal("🏆 LIGHTNING MASTER", currentGameObj.title + " Cleared!", "Score: " + tfScore + " | Streak: " + tfBestStreak + "🔥", "", false,
      currentGameObj.icon + " I scored " + tfScore + " pts in " + currentGameObj.title + " on ExamWala Arcade!");
    return;
  }
  const item = tfCards[tfIdx];
  const card = document.getElementById("tfFlashCard");
  card.classList.remove("correct-flash", "wrong-flash");
  card.style.transform = "translateX(0px) rotate(0deg)";
  document.getElementById("tfCounter").textContent = "STATEMENT " + (tfIdx + 1) + " / " + tfCards.length;
document.getElementById("tfStatement").textContent = item.s;
document.getElementById("tfNote").classList.add("hidden");
tfLocked = false;
tfTimeLeft = TF_MAX_MS;
document.getElementById("tfTimerBar").style.width = "100%";
tfTimer = setInterval(function () {
tfTimeLeft -= 100;
document.getElementById("tfTimerBar").style.width = Math.max(0, (tfTimeLeft / TF_MAX_MS) * 100) + "%";
if (tfTimeLeft <= 0) { clearInterval(tfTimer); answerTF(null); }
}, 100);
}
function answerTF(choice) {
if (tfCards.length === 0) { loadTFDeck(currentGameObj.id); return; }
if (tfLocked) return;
tfLocked = true;
stopAllTimers();
const item = tfCards[tfIdx];
const card = document.getElementById("tfFlashCard");
const note = document.getElementById("tfNote");
note.textContent = (item.ans ? "✅ TRUE: " : "❌ FALSE: ") + item.note;
note.classList.remove("hidden");
if (choice !== null && Boolean(choice) === Boolean(item.ans)) {
card.classList.add("correct-flash");
tfStreak++;
if (tfStreak > tfBestStreak) tfBestStreak = tfStreak;
tfScore += 10 * tfMult(tfStreak);
document.getElementById("tfScore").textContent = tfScore;
document.getElementById("tfStreak").textContent = "🔥 " + tfStreak + " (" + tfMult(tfStreak) + "x)";
setTimeout(function () { tfIdx++; renderTFCard(); }, 950);
} else {
card.classList.add("wrong-flash");
const title = choice === null ? "⏱️ Time's Up!" : "❌ Wrong Answer!";
setTimeout(function () {
openEndModal(currentGameObj.title.toUpperCase(), title, "Score: " + tfScore + " | Best Streak: " + tfBestStreak + "🔥", "", !tfRevived,
currentGameObj.icon + " I scored " + tfScore + " pts in " + currentGameObj.title + "!");
}, 1150);
}
}
document.getElementById("tfFalseBtn").addEventListener("click", function () { answerTF(false); });
document.getElementById("tfTrueBtn").addEventListener("click", function () { answerTF(true); });
/* =========================================================
ENGINE 2: RIVAL TUG-OF-WAR MCQ BATTLE
========================================================= */
let mcqQs = [], mcqIdx = 0, towRope = 0, mcqTime = 15, mcqTimer = null;
let towDouble = false, towUsedDouble = false, towRevived = false, mcqLocked = true, mcqCurr = null;
function updateTowRope() {
const c = Math.max(-5, Math.min(5, towRope));
document.getElementById("towKnot").style.left = (50 - c * 8) + "%";
const st = document.getElementById("towStatus");
if (c > 0) st.textContent = "🟢 You lead by +" + c + " step(s)! (" + (5 - c) + " to win)";
else if (c < 0) st.textContent = "🔴 Topper Bot leads by " + Math.abs(c) + " step(s)!";
else st.textContent = "⚖️ Rope Position: Tied at Center (0)";
}
async function startMCQ(game) {
mcqIdx = 0; towRope = 0; towDouble = false; towUsedDouble = false; towRevived = false; mcqLocked = true;
const btn = document.getElementById("doublePullBtn");
btn.disabled = false; btn.textContent = "⚡ 2x Power Pull (1 Left)";
document.getElementById("mcqSubjectBadge").textContent = game.icon + " " + game.title.toUpperCase();
updateTowRope();
showOnlyScreen("mcqScreen");
await loadMCQBatch(game.id);
}
async function loadMCQBatch(subjectId) {
stopAllTimers();
document.getElementById("mcqQBox").textContent = "🤖 Generating 15 bilingual " + currentGameObj.title + " questions...";
document.getElementById("mcqOptions").innerHTML = "";
try {
const res = await fetch("/api/arcade", {
method: "POST",
headers: { "Content-Type": "application/json" },
body: JSON.stringify({ mode: "mcq", subject: subjectId })
});
const data = await res.json();
if (!res.ok || !Array.isArray(data.questions) || data.questions.length < 10) throw new Error(data.error || "Failed");
mcqQs = data.questions;
renderMCQQuestion();
} catch (e) {
document.getElementById("mcqQBox").textContent = "⚠️ Error (" + e.message + "). Tap below to retry.";
const r = document.createElement("button");
r.className = "btn gold-btn"; r.textContent = "🔄 Retry";
r.onclick = function () { loadMCQBatch(subjectId); };
document.getElementById("mcqOptions").appendChild(r);
}
}
function renderMCQQuestion() {
stopAllTimers();
if (mcqIdx >= mcqQs.length) {
const won = towRope >= 0;
openEndModal(won ? "CHAMPION" : "DEFEAT", won ? "🏆 Victory in " + currentGameObj.title + "!" : "🤖 Topper Bot Won!",
"Final Rope Score: " + towRope, "", false,
currentGameObj.icon + " I battled Topper Bot in " + currentGameObj.title + "!");
return;
}
mcqCurr = mcqQs[mcqIdx];
document.getElementById("mcqRound").textContent = "Q " + (mcqIdx + 1) + " / " + mcqQs.length;
document.getElementById("mcqQBox").textContent = mcqCurr.q;
const box = document.getElementById("mcqOptions");
box.innerHTML = "";
const letters = ["A", "B", "C", "D"];
const mapped = mcqCurr.opts.map(function (t, i) { return { text: String(t), ok: i === Number(mcqCurr.ans) }; });
const shuf = shuffleArray(mapped);
mcqCurr.correctIdx = shuf.findIndex(function (o) { return o.ok; });
shuf.forEach(function (o, i) {
const b = document.createElement("button");
b.type = "button"; b.className = "opt-btn"; b.dataset.idx = i;
b.textContent = letters[i] + ". " + o.text;
b.onclick = function () { answerMCQ(b, i); };
box.appendChild(b);
});
  mcqLocked = false;
mcqTime = currentGameObj.time || 15;
document.getElementById("mcqTimer").textContent = mcqTime;
mcqTimer = setInterval(function () {
mcqTime--;
document.getElementById("mcqTimer").textContent = mcqTime;
if (mcqTime <= 0) {
clearInterval(mcqTimer);
mcqLocked = true; towDouble = false; towRope -= 1; updateTowRope();
if (towRope <= -5) {
setTimeout(function () {
openEndModal("DEFEAT", "🤖 Topper Bot Pulled You Over!", "Subject: " + currentGameObj.title, "", !towRevived,
currentGameObj.icon + " Topper Bot beat me in " + currentGameObj.title + "!");
}, 600);
} else { setTimeout(function () { mcqIdx++; renderMCQQuestion(); }, 600); }
}
}, 1000);
}
function answerMCQ(btn, idx) {
if (mcqLocked) return;
mcqLocked = true;
stopAllTimers();
if (idx === mcqCurr.correctIdx) {
btn.classList.add("correct");
towRope += towDouble ? 2 : 1;
towDouble = false;
updateTowRope();
setTimeout(function () {
if (towRope >= 5) {
openEndModal("CHAMPION", "🏆 Victory in " + currentGameObj.title + "!", "Defeated Topper Bot in " + (mcqIdx + 1) + " questions!", "", false,
currentGameObj.icon + " I defeated Topper Bot in " + currentGameObj.title + "!");
} else { mcqIdx++; renderMCQQuestion(); }
}, 650);
} else {
btn.classList.add("wrong");
towDouble = false;
document.querySelectorAll("#mcqOptions .opt-btn").forEach(function (b) {
if (Number(b.dataset.idx) === mcqCurr.correctIdx) b.classList.add("correct");
});
towRope -= 1;
updateTowRope();
setTimeout(function () {
if (towRope <= -5) {
openEndModal("DEFEAT", "🤖 Topper Bot Pulled You Over!", "Subject: " + currentGameObj.title, "", !towRevived,
currentGameObj.icon + " Topper Bot beat me in " + currentGameObj.title + "!");
} else { mcqIdx++; renderMCQQuestion(); }
}, 800);
}
}
document.getElementById("doublePullBtn").addEventListener("click", function () {
if (mcqLocked || towUsedDouble) return;
towUsedDouble = true; towDouble = true; this.disabled = true;
this.textContent = "⚡ 2x Pull Armed!";
});
/* =========================================================
ENGINE 3: ENGLISH VOCAB WORDLE
========================================================= */
let wWord = "LUCID", wFact = "", wRow = 0, wCol = 0, wBoard = [], wEmojis = [], wLocked = true, wTries = 0;
const KB_ROWS = [
["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
["A", "S", "D", "F", "G", "H", "J", "K", "L"],
["ENTER", "Z", "X", "C", "V", "B", "N", "M", "DEL"]
];
function buildWordleUI() {
const g = document.getElementById("wGrid");
g.innerHTML = ""; wBoard = [];
for (let r = 0; r < 6; r++) {
wBoard.push(["", "", "", "", ""]);
const rd = document.createElement("div"); rd.className = "grid-row";
for (let c = 0; c < 5; c++) {
const t = document.createElement("div"); t.className = "tile"; t.id = "wt-" + r + "-" + c;
rd.appendChild(t);
}
g.appendChild(rd);
}
const kb = document.getElementById("wKeyboard");
kb.innerHTML = "";
KB_ROWS.forEach(function (rk) {
const rd = document.createElement("div"); rd.className = "kb-row";
rk.forEach(function (k) {
const b = document.createElement("button"); b.type = "button";
b.className = "key" + (k.length > 1 ? " wide" : ""); b.id = "wk-" + k;
b.textContent = k === "DEL" ? "⌫" : k;
b.onclick = function () { inputWordleKey(k); };
rd.appendChild(b);
});
kb.appendChild(rd);
});
}
async function startWordle() {
wRow = 0; wCol = 0; wEmojis = []; wTries = 0; wLocked = true;
buildWordleUI();
document.getElementById("wAttempt").textContent = "Try 1 / 6";
document.getElementById("wHintBtn").disabled = false;
showOnlyScreen("wordleScreen");
await loadWordlePuzzle();
}
async function loadWordlePuzzle() {
const clue = document.getElementById("wClueBox");
clue.textContent = "🤖 AI picking a 5-letter SSC/Bank English Vocabulary word...";
try {
const res = await fetch("/api/arcade", {
method: "POST",
headers: { "Content-Type": "application/json" },
body: JSON.stringify({ mode: "wordle", subject: "vocab" })
});
const data = await res.json();
if (!res.ok || !data.word || data.word.length !== 5) throw new Error(data.error || "Failed");
wWord = data.word.toUpperCase();
wFact = data.fact;
clue.textContent = "💡 VOCAB CLUE: " + data.clue;
wLocked = false;
} catch (e) {
clue.textContent = "⚠️ Error (" + e.message + "). Tap to retry.";
const r = document.createElement("button"); r.className = "btn gold-btn"; r.textContent = "🔄 Retry";
r.onclick = loadWordlePuzzle; clue.appendChild(r);
}
}
function inputWordleKey(k) {
if (wLocked) return;
if (k === "DEL" || k === "BACKSPACE") {
if (wCol > 0) {
wCol--; wBoard[wRow][wCol] = "";
const t = document.getElementById("wt-" + wRow + "-" + wCol);
t.textContent = ""; t.classList.remove("filled");
}
return;
}
if (k === "ENTER") {
if (wCol < 5) { document.getElementById("wToast").textContent = "Enter all 5 letters!"; return; }
document.getElementById("wToast").textContent = "";
checkWordleRow();
return;
}
if (/^[A-Z]$/.test(k) && wCol < 5) {
wBoard[wRow][wCol] = k;
const t = document.getElementById("wt-" + wRow + "-" + wCol);
t.textContent = k; t.classList.add("filled");
wCol++;
}
}
function checkWordleRow() {
wLocked = true;
const guess = wBoard[wRow].join("");
const target = wWord.split("");
const res = ["absent", "absent", "absent", "absent", "absent"];
const used = [false, false, false, false, false];
for (let i = 0; i < 5; i++) { if (guess[i] === target[i]) { res[i] = "correct"; used[i] = true; } }
for (let i = 0; i < 5; i++) {
if (res[i] === "correct") continue;
for (let j = 0; j < 5; j++) {
if (!used[j] && guess[i] === target[j]) { res[i] = "present"; used[j] = true; break; }
}
}
let line = "";
for (let i = 0; i < 5; i++) {
document.getElementById("wt-" + wRow + "-" + i).classList.add(res[i]);
const kb = document.getElementById("wk-" + guess[i]);
if (kb && !kb.classList.contains("correct")) kb.classList.add(res[i]);
line += res[i] === "correct" ? "🟩" : (res[i] === "present" ? "🟨" : "⬛");
}
wEmojis.push(line);
if (guess === wWord) {
wTries = wRow + 1;
setTimeout(function () {
openEndModal("VOCAB SOLVED", "🏆 Solved in " + wTries + "/6!", "Word: " + wWord, "📚 " + wFact, false,
"🔤 Exam Vocab Wordle (" + wTries + "/6)\n" + wEmojis.join("\n"));
}, 700);
return;
}
wRow++; wCol = 0;
if (wRow >= 6) {
setTimeout(function () {
openEndModal("PUZZLE OVER", "😅 Word was " + wWord, "Better luck on the next word!", "📚 " + wFact, false,
"🔤 Exam Vocab Wordle (X/6)\n" + wEmojis.join("\n"));
}, 700);
return;
}
document.getElementById("wAttempt").textContent = "Try " + (wRow + 1) + " / 6";
wLocked = false;
}
document.getElementById("wHintBtn").addEventListener("click", function () {
if (wLocked || this.disabled) return;
const btn = this;
showRewardedAd(function () {
btn.disabled = true;
let col = 0;
for (let c = 0; c < 5; c++) { if (wBoard[wRow][c] !== wWord[c]) { col = c; break; } }
wBoard[wRow][col] = wWord[col];
const t = document.getElementById("wt-" + wRow + "-" + col);
t.textContent = wWord[col]; t.classList.add("correct");
if (wCol === col) wCol++;
});
});
/* =========================================================
SHARED RESULT MODAL, REVIVE, BACK BUTTON & SHARE
========================================================= */
let currentShareText = "";
function openEndModal(badge, title, sub, factText, canRevive, shareMsg) {
currentShareText = shareMsg;
showInterstitialAd(function () {
showOnlyScreen("endScreen");
document.getElementById("endBadge").textContent = badge;
document.getElementById("endTitle").textContent = title;
document.getElementById("endSubtitle").textContent = sub;
const fBox = document.getElementById("endFactBox");
if (factText) { fBox.textContent = factText; fBox.classList.remove("hidden"); }
else fBox.classList.add("hidden");
document.getElementById("reviveAdBtn").classList.toggle("hidden", !canRevive);
});
}
document.getElementById("reviveAdBtn").addEventListener("click", function () {
showRewardedAd(function () {
if (!currentGameObj) return;
if (currentGameObj.mode === "tf") {
tfRevived = true; tfIdx++;
showOnlyScreen("tfScreen"); renderTFCard();
} else if (currentGameObj.mode === "mcq") {
towRevived = true; towRope = -3; updateTowRope(); mcqIdx++;
showOnlyScreen("mcqScreen"); renderMCQQuestion();
}
});
});
document.getElementById("replayBtn").addEventListener("click", function () {
showInterstitialAd(function () {
if (currentGameObj) launchSubjectGame(currentGameObj);
});
});
document.getElementById("shareBtn").addEventListener("click", function () {
const shareBase = ["https://", "t.me/", "share/url?url="].join("");
const shareUrl = shareBase + encodeURIComponent(window.location.origin) + "&text=" + encodeURIComponent(currentShareText);
if (tg && tg.openTelegramLink) tg.openTelegramLink(shareUrl);
else window.open(shareUrl, "_blank");
});
function handleBackOrExit(e) {
if (isHandlingBack) return;
if (e && e.type === "popstate") history.pushState({ trap: true }, "", window.location.href);
isHandlingBack = true;
stopAllTimers();
showInterstitialAd(function () {
isHandlingBack = false;
if (currentGameObj !== null) {
currentGameObj = null;
showOnlyScreen("hubScreen");
if (tg && tg.BackButton) tg.BackButton.hide();
} else {
if (tg && tg.disableClosingConfirmation) tg.disableClosingConfirmation();
if (tg && tg.close) tg.close();
else window.close();
}
});
}
history.pushState({ trap: true }, "", window.location.href);
window.addEventListener("popstate", handleBackOrExit);
document.getElementById("hubExitBtn").addEventListener("click", handleBackOrExit);
document.querySelectorAll(".back-to-hub").forEach(function (b) { b.addEventListener("click", handleBackOrExit); });
/* === BUILT-IN 16-GAME AUTO-CYCLE DEMO MODE === */
(function initExamWalaAutoDemo() {
  window.IS_DEMO_MODE = false;
  let demoTimer = null;
  let demoIdx = 0;
  let gameStartedAt = 0;
  const SECONDS_PER_GAME = 12;

  // Skip ad popups only while Demo Mode is active
  const origInterstitial = showInterstitialAd;
  showInterstitialAd = function (onDone) {
    if (window.IS_DEMO_MODE) { if (typeof onDone === "function") onDone(); return; }
    origInterstitial(onDone);
  };

  // Support ?startapp=<game_id> deep links from Telegram Channel posts
  setTimeout(function () {
    const startParam = window.Telegram?.WebApp?.initDataUnsafe?.start_param;
    if (startParam && !currentGameObj) {
      const target = SUBJECT_GAMES.find(function (g) { return g.id === startParam; });
      if (target) launchSubjectGame(target);
    }
  }, 600);

  const demoBtn = document.createElement("button");
  demoBtn.id = "demoToggleBtn";
  demoBtn.type = "button";
  demoBtn.textContent = "🤖 Demo: OFF";
  Object.assign(demoBtn.style, {
    position: "fixed", top: "10px", right: "10px", zIndex: "99999",
    padding: "6px 12px", borderRadius: "20px", border: "1px solid #f59e0b",
    background: "#1e293b", color: "#fbbf24", fontWeight: "700",
    fontSize: "12px", cursor: "pointer", boxShadow: "0 2px 8px rgba(0,0,0,0.45)"
  });
  document.body.appendChild(demoBtn);

  function setBtnUI(text, active) {
    demoBtn.textContent = text;
    demoBtn.style.background = active ? "#f59e0b" : "#1e293b";
    demoBtn.style.color = active ? "#0f172a" : "#fbbf24";
  }

  demoBtn.addEventListener("click", function () {
    window.IS_DEMO_MODE = !window.IS_DEMO_MODE;
    if (window.IS_DEMO_MODE) {
      demoIdx = 0;
      startAutoDemoCycle();
    } else {
      clearInterval(demoTimer);
      demoTimer = null;
      setBtnUI("🤖 Demo: OFF", false);
    }
  });

  function startAutoDemoCycle() {
    clearInterval(demoTimer);
    setBtnUI("🤖 Demo: ON", true);

    demoTimer = setInterval(function () {
      if (!window.IS_DEMO_MODE) return;

      const hubVisible = !document.getElementById("hubScreen").classList.contains("hidden");
      const endVisible = !document.getElementById("endScreen").classList.contains("hidden");

      if (hubVisible) {
        if (demoIdx >= SUBJECT_GAMES.length) demoIdx = 0;
        const nextGame = SUBJECT_GAMES[demoIdx];
        setBtnUI("🤖 Demo " + (demoIdx + 1) + "/" + SUBJECT_GAMES.length, true);
        gameStartedAt = Date.now();
        demoIdx++;
        launchSubjectGame(nextGame);
        return;
      }

      if (endVisible || (Date.now() - gameStartedAt) / 1000 >= SECONDS_PER_GAME) {
        stopAllTimers();
        currentGameObj = null;
        showOnlyScreen("hubScreen");
        if (tg && tg.BackButton) tg.BackButton.hide();
        return;
      }

      if (currentGameObj && currentGameObj.mode === "tf" && !tfLocked && tfCards[tfIdx]) {
        answerTF(Boolean(tfCards[tfIdx].ans));
        return;
      }

      if (currentGameObj && currentGameObj.mode === "mcq" && !mcqLocked && mcqCurr) {
        const correctBtn = document.querySelector('#mcqOptions .opt-btn[data-idx="' + mcqCurr.correctIdx + '"]');
        if (correctBtn) answerMCQ(correctBtn, mcqCurr.correctIdx);
        return;
      }

      if (currentGameObj && currentGameObj.mode === "wordle" && !wLocked && wWord) {
        while (wCol > 0) inputWordleKey("DEL");
        for (let i = 0; i < wWord.length; i++) inputWordleKey(wWord[i]);
        inputWordleKey("ENTER");
      }
    }, 1300);
  }
})();
