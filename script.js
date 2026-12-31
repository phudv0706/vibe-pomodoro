const modeButtons = document.querySelectorAll(".mode-btn");
const timerDisplay = document.getElementById("timer-display");
const progressBar = document.getElementById("progress-bar");
const startPauseBtn = document.getElementById("start-pause-btn");
const resetBtn = document.getElementById("reset-btn");
const sessionCountEl = document.getElementById("session-count");
const taskInput = document.getElementById("task-input");

const SAVED_TASK_KEY = "vibe_pomodoro_task";
taskInput.value = localStorage.getItem(SAVED_TASK_KEY) || "";
taskInput.addEventListener("input", () => {
  localStorage.setItem(SAVED_TASK_KEY, taskInput.value);
});

let currentMode = "focus";
let totalSeconds = 25 * 60;
let remainingSeconds = totalSeconds;
let timerId = null;
let sessionsCompleted = 0;

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function updateUI() {
  timerDisplay.textContent = formatTime(remainingSeconds);
  const percent = totalSeconds > 0 ? (remainingSeconds / totalSeconds) * 100 : 0;
  progressBar.style.width = `${percent}%`;
  document.title = `${formatTime(remainingSeconds)} — Vibe Pomodoro`;
}

function playChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.25);
    gain.gain.setValueAtTime(0.25, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.8);
  } catch {
    // Ignore audio errors if browser blocks autoplay
  }
}

function stopTimer() {
  if (timerId !== null) {
    clearInterval(timerId);
    timerId = null;
  }
  startPauseBtn.textContent = "Bắt đầu";
}

function startTimer() {
  if (timerId !== null) return;
  startPauseBtn.textContent = "Tạm dừng";
  timerId = setInterval(() => {
    remainingSeconds -= 1;
    updateUI();

    if (remainingSeconds <= 0) {
      stopTimer();
      playChime();
      if (currentMode === "focus") {
        sessionsCompleted += 1;
        sessionCountEl.textContent = String(sessionsCompleted);
      }
    }
  }, 1000);
}

modeButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    stopTimer();
    modeButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    currentMode = btn.dataset.mode;
    totalSeconds = Number(btn.dataset.minutes) * 60;
    remainingSeconds = totalSeconds;
    updateUI();
  });
});

startPauseBtn.addEventListener("click", () => {
  if (timerId !== null) {
    stopTimer();
  } else {
    if (remainingSeconds <= 0) {
      remainingSeconds = totalSeconds;
    }
    startTimer();
  }
});

resetBtn.addEventListener("click", () => {
  stopTimer();
  remainingSeconds = totalSeconds;
  updateUI();
});

updateUI();
