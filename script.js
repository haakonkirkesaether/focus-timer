const RING_CIRCUMFERENCE = 565.48;

const modeButtons = document.querySelectorAll('.mode-btn');
const timeDisplay = document.getElementById('timeDisplay');
const ringProgress = document.getElementById('ringProgress');
const timerCircle = document.getElementById('timerCircle');
const startPauseBtn = document.getElementById('startPauseBtn');
const resetBtn = document.getElementById('resetBtn');
const streakEl = document.getElementById('streak');
const taskForm = document.getElementById('taskForm');
const taskInput = document.getElementById('taskInput');
const taskList = document.getElementById('taskList');
const confettiLayer = document.getElementById('confettiLayer');

let totalSeconds = 25 * 60;
let secondsLeft = totalSeconds;
let timerId = null;
let running = false;

function todayKey() {
  return 'focusStreak_' + new Date().toISOString().slice(0, 10);
}

function loadStreak() {
  return parseInt(localStorage.getItem(todayKey()) || '0', 10);
}

function bumpStreak() {
  const count = loadStreak() + 1;
  localStorage.setItem(todayKey(), count);
  renderStreak();
}

function renderStreak() {
  streakEl.textContent = `🔥 ${loadStreak()} sessions today`;
}

function formatTime(s) {
  const m = Math.floor(s / 60).toString().padStart(2, '0');
  const sec = (s % 60).toString().padStart(2, '0');
  return `${m}:${sec}`;
}

function updateDisplay() {
  timeDisplay.textContent = formatTime(secondsLeft);
  const fraction = secondsLeft / totalSeconds;
  ringProgress.style.strokeDashoffset = RING_CIRCUMFERENCE * (1 - fraction);
}

function setMode(mins, btn) {
  modeButtons.forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  pause();
  totalSeconds = mins * 60;
  secondsLeft = totalSeconds;
  timerCircle.classList.remove('done');
  updateDisplay();
}

modeButtons.forEach(btn => {
  btn.addEventListener('click', () => setMode(parseInt(btn.dataset.mins, 10), btn));
});

function tick() {
  secondsLeft--;
  updateDisplay();
  if (secondsLeft <= 0) {
    finishSession();
  }
}

function start() {
  if (running) return;
  running = true;
  startPauseBtn.textContent = 'Pause';
  timerId = setInterval(tick, 1000);
}

function pause() {
  running = false;
  startPauseBtn.textContent = 'Start';
  clearInterval(timerId);
}

function reset() {
  pause();
  secondsLeft = totalSeconds;
  timerCircle.classList.remove('done');
  updateDisplay();
}

function finishSession() {
  pause();
  timerCircle.classList.add('done');
  const activeMode = document.querySelector('.mode-btn.active').dataset.mode;
  if (activeMode === 'focus') {
    bumpStreak();
    launchConfetti();
  }
  playChime();
}

startPauseBtn.addEventListener('click', () => running ? pause() : start());
resetBtn.addEventListener('click', reset);

function playChime() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.value = 880;
    g.gain.value = 0.0001;
    o.connect(g).connect(ctx.destination);
    o.start();
    g.gain.exponentialRampToValueAtTime(0.2, ctx.currentTime + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.6);
    o.stop(ctx.currentTime + 0.6);
  } catch (e) {}
}

function launchConfetti() {
  const colors = ['#ffb454', '#6dffb4', '#a89cd6', '#ff6d8e', '#5ad1ff'];
  for (let i = 0; i < 60; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    piece.style.left = Math.random() * 100 + 'vw';
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    piece.style.animationDelay = (Math.random() * 0.4) + 's';
    confettiLayer.appendChild(piece);
    setTimeout(() => piece.remove(), 3000);
  }
}

// Tasks
function loadTasks() {
  return JSON.parse(localStorage.getItem('focusTasks') || '[]');
}

function saveTasks(tasks) {
  localStorage.setItem('focusTasks', JSON.stringify(tasks));
}

function renderTasks() {
  const tasks = loadTasks();
  taskList.innerHTML = '';
  tasks.forEach((task, i) => {
    const li = document.createElement('li');
    if (task.done) li.classList.add('done');
    const label = document.createElement('span');
    label.className = 'label';
    label.textContent = task.text;
    label.addEventListener('click', () => {
      task.done = !task.done;
      saveTasks(tasks);
      renderTasks();
    });
    const remove = document.createElement('button');
    remove.className = 'remove';
    remove.textContent = '✕';
    remove.addEventListener('click', () => {
      tasks.splice(i, 1);
      saveTasks(tasks);
      renderTasks();
    });
    li.appendChild(label);
    li.appendChild(remove);
    taskList.appendChild(li);
  });
}

taskForm.addEventListener('submit', e => {
  e.preventDefault();
  const text = taskInput.value.trim();
  if (!text) return;
  const tasks = loadTasks();
  tasks.push({ text, done: false });
  saveTasks(tasks);
  taskInput.value = '';
  renderTasks();
});

updateDisplay();
renderStreak();
renderTasks();
