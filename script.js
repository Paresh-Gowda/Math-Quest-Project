"use strict";

const topics = [
  {
    name: "Addition",
    symbol: "+",
    color: "#ddefb9",
    lessons: [
      {
        title: "Multi-digit addition",
        author: "Math Antics",
        id: "mAvuom42NyY",
      },
    ],
  },
  {
    name: "Subtraction",
    symbol: "−",
    color: "#f8ddbf",
    lessons: [
      {
        title: "Multi-digit subtraction",
        author: "Math Antics",
        id: "Y6M89-6106I",
      },
    ],
  },
  {
    name: "Multiplication",
    symbol: "×",
    color: "#dce4fc",
    lessons: [
      {
        title: "Multi-digit multiplication",
        author: "Math Antics",
        id: "FJ5qLWP3Fqo",
      },
    ],
  },
  {
    name: "Division",
    symbol: "÷",
    color: "#f9e6b4",
    lessons: [
      { title: "Basic division", author: "Math Antics", id: "KGMf314LUc0" },
    ],
  },
  {
    name: "Algebra",
    symbol: "x²",
    color: "#eadcf8",
    lessons: [
      {
        title: "Algebraic identities",
        author: "Study with Jyoti",
        id: "EqyhJ-yJHXM",
      },
    ],
  },
  {
    name: "Theorems",
    symbol: "△",
    color: "#d2e9e1",
    lessons: [
      {
        title: "The Pythagorean theorem",
        author: "Math Antics",
        id: "WqhlG3Vakw8",
      },
      { title: "Thales’s theorem", author: "Top G Maths", id: "6-ffFoBFH_A" },
    ],
  },
];

const levels = [
  {
    question: "What is 3 + 5?",
    options: ["6", "7", "8", "9"],
    answer: 2,
    hint: "Start at 3 and count five more.",
  },
  {
    question: "What is 27 + 23?",
    options: ["49", "50", "60", "61"],
    answer: 1,
    hint: "Add the tens together, then add the ones.",
  },
  {
    question: "What is 10 − 4?",
    options: ["5", "6", "7", "8"],
    answer: 1,
    hint: "Start at 10 and count back four steps.",
  },
  {
    question: "What is 16 − 11?",
    options: ["6", "7", "5", "9"],
    answer: 2,
    hint: "Subtract 10 first, then subtract 1.",
  },
  {
    question: "What is 4 × 3?",
    options: ["11", "12", "13", "14"],
    answer: 1,
    hint: "Think of three groups of four.",
  },
  {
    question: "What is 7 × 6?",
    options: ["42", "44", "48", "40"],
    answer: 0,
    hint: "Add seven six times, or use your times table.",
  },
  {
    question: "What is 20 ÷ 4?",
    options: ["4", "5", "6", "7"],
    answer: 1,
    hint: "How many items are in each of four equal groups of 20?",
  },
  {
    question: "What is 36 ÷ 6?",
    options: ["5", "6", "7", "8"],
    answer: 1,
    hint: "Which number times six gives 36?",
  },
  {
    question: "What is the formula for (a + b)²?",
    options: ["a² + 2ab + b²", "a² − b²", "a² − 2ab + b²", "a² + b²"],
    answer: 0,
    hint: "Expand (a + b)(a + b) using the distributive property.",
  },
  {
    question: "What is the formula for (a − b)²?",
    options: [
      "a² + 2ab + b²",
      "a² − b² + 2ab",
      "a² − b² − 2ab",
      "a² − 2ab + b²",
    ],
    answer: 3,
    hint: "Expand (a − b)(a − b). Two negatives multiply to a positive.",
  },
  {
    question: "What does the Pythagorean theorem state?",
    options: ["a² + b² = c²", "a + b = c", "a² − b² = c²", "2a + 2b = c"],
    answer: 0,
    hint: "In a right triangle, the squares of the shorter sides add up to the square of the hypotenuse.",
  },
  {
    question: "What does Thales’s circle theorem describe?",
    options: [
      "Right angle in a semicircle",
      "Acute angle triangle",
      "Obtuse triangle",
      "Equilateral triangle",
    ],
    answer: 0,
    hint: "Think of a triangle whose longest side is the diameter of a circle.",
  },
];

const $ = (id) => document.getElementById(id);
const QUESTION_SECONDS = 10;
const BREAK_AFTER_MS = 10 * 60 * 1000;
const BREAK_DURATION_MS = 5 * 60 * 1000;
let currentLevel = 0,
  stars = 0,
  phase = "ready";
let questionTimer, advanceTimer, sessionTimer, breakTimer;
let timeLeft = QUESTION_SECONDS,
  deadline = 0,
  nextBreakAt = 0;
let previousPhase = "";
const getTopic = () => topics[Math.floor(currentLevel / 2)];
const watchURL = (id) => "https://www.youtube.com/watch?v=" + id;

function renderResources() {
  $("resource-grid").innerHTML = topics
    .flatMap((topic) =>
      topic.lessons.map(
        (lesson) =>
          `<a class="resource" href="${watchURL(lesson.id)}" target="_blank" rel="noopener noreferrer" aria-label="Watch ${lesson.title} on YouTube (opens in a new tab)">
      <span class="topic-symbol" style="--topic-bg:${topic.color}" aria-hidden="true">${topic.symbol}</span>
      <div class="resource-copy"><h3>${lesson.title}</h3><p>${lesson.author}</p></div>
      <span class="play-icon" aria-hidden="true">▶</span>
    </a>`,
      ),
    )
    .join("");
}

function updateProgress() {
  $("stars").textContent = stars;
  $("level-counter").innerHTML =
    (phase === "ready" ? "—" : Math.min(currentLevel + 1, levels.length)) +
    "<small> / 12</small>";
  $("progress-text").textContent = currentLevel + " / " + levels.length;
  $("progress-bar").style.width = (currentLevel / levels.length) * 100 + "%";
  document
    .querySelector(".progress-container")
    .setAttribute("aria-valuenow", currentLevel);
  $("topic-map").innerHTML = topics
    .map((topic, index) => {
      const done = currentLevel >= index * 2 + 2;
      const active =
        phase !== "ready" &&
        phase !== "finished" &&
        Math.floor(currentLevel / 2) === index;
      const completed = Math.max(0, Math.min(2, currentLevel - index * 2));
      return `<li class="topic-row ${done ? "done" : active ? "active" : ""}" ${active ? 'aria-current="step"' : ""}>
      <span class="topic-symbol" style="--topic-bg:${topic.color}" aria-hidden="true">${topic.symbol}</span>
      <div class="topic-info"><strong>${topic.name}</strong><small>${completed} / 2 challenges</small></div>
      <span class="topic-mark" aria-hidden="true">${done ? "✓" : active ? "●" : ""}</span>
    </li>`;
    })
    .join("");
}

function setTimer(seconds) {
  timeLeft = seconds;
  $("timer").textContent = seconds;
  $("timer-fill").style.width = (seconds / QUESTION_SECONDS) * 100 + "%";
  $("timer")
    .closest(".stat")
    .classList.toggle("danger", seconds <= 3 && phase === "question");
}

function startTimer(seconds = QUESTION_SECONDS) {
  clearInterval(questionTimer);
  deadline = Date.now() + seconds * 1000;
  setTimer(seconds);
  questionTimer = setInterval(() => {
    if (phase !== "question") return;
    const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    setTimer(remaining);
    if (remaining === 0) showHelp("timeout");
  }, 100);
}

function stopTimer() {
  clearInterval(questionTimer);
  $("timer").closest(".stat").classList.remove("danger");
}

function startGame() {
  clearInterval(sessionTimer);
  clearInterval(breakTimer);
  clearTimeout(advanceTimer);
  stopTimer();
  currentLevel = 0;
  stars = 0;
  $("introModal").hidden = true;
  $("congratulations").hidden = true;
  $("break-message").hidden = true;
  $("quiz").hidden = false;
  nextBreakAt = Date.now() + BREAK_AFTER_MS;
  sessionTimer = setInterval(() => {
    if (
      ["question", "help", "timeout"].includes(phase) &&
      Date.now() >= nextBreakAt
    )
      triggerBreak();
  }, 1000);
  displayQuestion();
  $("quiz").scrollIntoView({ block: "nearest" });
}

function displayQuestion() {
  if (currentLevel >= levels.length) return finishGame();
  phase = "question";
  const level = levels[currentLevel],
    topic = getTopic();
  $("session-label").textContent = "In progress";
  $("quiz").innerHTML =
    `<div class="question-meta"><span class="topic-tag">${topic.name}</span><span>Question ${currentLevel + 1} of ${levels.length}</span></div>
    <h2 class="question-title" tabindex="-1">${level.question}</h2>
    <div class="options">${level.options
      .map(
        (option, i) =>
          `<button type="button" class="option" data-index="${i}"><span class="option-letter" aria-hidden="true">${"ABCD"[i]}</span><span>${option}</span></button>`,
      )
      .join("")}</div>
    <div class="quiz-bottom"><button type="button" class="hint-button" id="hintBtn">✦ Need a hint?</button><span class="feedback" id="feedback" role="status">Choose the correct answer.</span></div>
    <div id="help-panel" class="help" hidden></div>`;
  document
    .querySelectorAll(".option")
    .forEach((btn) =>
      btn.addEventListener("click", () =>
        checkAnswer(Number(btn.dataset.index)),
      ),
    );
  $("hintBtn").addEventListener("click", () => showHelp("hint"));
  updateProgress();
  startTimer();
  $("quiz").querySelector("h2").focus({ preventScroll: true });
}

function lockOptions() {
  document.querySelectorAll(".option").forEach((btn) => (btn.disabled = true));
  $("hintBtn").disabled = true;
}

function checkAnswer(index) {
  if (phase !== "question") return;
  if (Date.now() >= deadline) return showHelp("timeout");
  const level = levels[currentLevel];
  if (index !== level.answer) {
    document.querySelectorAll(".option")[index].classList.add("wrong");
    return showHelp("wrong");
  }
  phase = "correct";
  stopTimer();
  lockOptions();
  document.querySelectorAll(".option")[index].classList.add("correct");
  stars++;
  $("stars").textContent = stars;
  $("feedback").textContent = "Correct! +1 star ★";
  $("feedback").classList.add("success");
  advanceTimer = setTimeout(nextLevel, 850);
}

function showHelp(reason) {
  if (phase !== "question") return;
  phase = reason === "timeout" ? "timeout" : "help";
  if (reason === "timeout") setTimer(0);
  stopTimer();
  lockOptions();
  const level = levels[currentLevel],
    topic = getTopic();
  const lesson = topic.lessons[currentLevel === 11 ? 1 : 0];
  const timedOut = reason === "timeout";
  $("session-label").textContent = timedOut ? "Time’s up" : "Learning break";
  $("feedback").textContent = timedOut
    ? "Time’s up. Keep going!"
    : "Timer paused";
  const help = $("help-panel");
  help.hidden = false;
  help.innerHTML = `<h3>${timedOut ? "Time’s up!" : reason === "wrong" ? "Not quite. Try a hint!" : "Here’s a clue."}</h3>
    <p>${level.hint}${timedOut ? " Correct answer: <strong>" + level.options[level.answer] + "</strong>." : ""}</p>
    <div class="help-actions">
      <button class="secondary" id="embedBtn">▶ Play lesson</button>
      <a class="video-link" href="${watchURL(lesson.id)}" target="_blank" rel="noopener noreferrer">YouTube ↗</a>
    </div>
    <div id="video-container"></div>
    <div class="help-actions">${timedOut ? "" : '<button class="primary" id="retryBtn">Try again →</button>'}
      <button class="${timedOut ? "primary" : "secondary"}" id="skipBtn">${timedOut ? "Next level →" : "Skip question"}</button>
    </div>`;
  $("embedBtn").addEventListener("click", () => {
    $("video-container").innerHTML =
      `<iframe class="video-frame" title="${lesson.title} by ${lesson.author}" src="https://www.youtube-nocookie.com/embed/${lesson.id}?rel=0" referrerpolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
    $("embedBtn").hidden = true;
  });
  if (!timedOut) $("retryBtn").addEventListener("click", displayQuestion);
  $("skipBtn").addEventListener("click", nextLevel);
  $("embedBtn").focus({ preventScroll: true });
}

function nextLevel() {
  if (!["correct", "help", "timeout"].includes(phase)) return;
  stopTimer();
  clearTimeout(advanceTimer);
  currentLevel++;
  displayQuestion();
}

function triggerBreak() {
  previousPhase = phase;
  if (phase === "question")
    timeLeft = Math.max(1, Math.ceil((deadline - Date.now()) / 1000));
  phase = "break";
  stopTimer();
  if ($("video-container")) {
    $("video-container").innerHTML = "";
    $("embedBtn").hidden = false;
  }
  $("quiz").hidden = true;
  $("break-message").hidden = false;
  $("session-label").textContent = "On break";
  const end = Date.now() + BREAK_DURATION_MS;
  function tick() {
    const seconds = Math.max(0, Math.ceil((end - Date.now()) / 1000));
    $("break-count").textContent =
      Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
    if (seconds === 0) {
      clearInterval(breakTimer);
      nextBreakAt = Date.now() + BREAK_AFTER_MS;
      phase = previousPhase;
      $("break-message").hidden = true;
      $("quiz").hidden = false;
      $("session-label").textContent =
        phase === "question"
          ? "In progress"
          : phase === "timeout"
            ? "Time’s up"
            : "Learning break";
      if (phase === "question") startTimer(timeLeft);
    }
  }
  tick();
  breakTimer = setInterval(tick, 250);
}

function finishGame() {
  phase = "finished";
  stopTimer();
  clearInterval(sessionTimer);
  clearInterval(breakTimer);
  clearTimeout(advanceTimer);
  $("quiz").hidden = true;
  $("quiz").innerHTML = "";
  setTimer(0);
  $("session-label").textContent = "Quest complete!";
  updateProgress();
  const gold = stars >= 10,
    silver = stars >= 6;
  const medal = gold ? "Gold" : silver ? "Silver" : "Bronze";
  $("congratulations").innerHTML =
    `<div class="confetti" aria-hidden="true"><span>✦</span><span>✧</span><span>★</span><span>✧</span><span>✦</span></div>
    <div class="medal" aria-hidden="true">${gold ? "🥇" : silver ? "🥈" : "🥉"}</div>
    <h2>Quest complete!</h2><p>You earned a <strong>${medal} Medal</strong> and collected <strong>${stars} of ${levels.length} stars.</strong> Every challenge is a chance to learn.</p>
    <button class="primary" id="restartBtn">Play again ↻</button>`;
  $("congratulations").hidden = false;
  $("restartBtn").addEventListener("click", startGame);
  $("restartBtn").focus({ preventScroll: true });
}

$("startBtn").addEventListener("click", startGame);
renderResources();
updateProgress();
