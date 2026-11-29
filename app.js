const STORAGE_KEY = "habits";
const form = document.getElementById("form");
const nameInput = document.getElementById("name");
const list = document.getElementById("list");
const error = document.getElementById("error");

// Each habit is { id, name, doneOn }, where doneOn is the local date it was
// last ticked ("YYYY-MM-DD") or null. It counts as done only if that is today.

// Returns a date's local calendar day as "YYYY-MM-DD".
function dateKey(d) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// Returns today's local date as "YYYY-MM-DD".
function today() {
  return dateKey(new Date());
}

// Returns the saved habits, or an empty list if none are saved yet.
function load() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
}

// Re-reads storage before every change so a second open tab can't overwrite
// habits added in this one. Returns whether the change was saved.
function change(update) {
  let saved = true;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(update(load())));
    error.hidden = true;
  } catch (e) {
    saved = false;
    error.textContent = "That change could not be saved in this browser.";
    error.hidden = false;
  }
  render();
  return saved;
}

// Redraws the habit list from storage, or shows an error if it can't be read.
function render() {
  let habits;
  try {
    habits = load();
  } catch (e) {
    error.textContent = "Your saved habits could not be read from this browser.";
    error.hidden = false;
    return;
  }
  list.replaceChildren(...habits.map(createRow));
}

// Builds the list row for one habit: checkbox, name and Remove button.
function createRow(habit) {
  const done = habit.doneOn === today();

  const row = document.createElement("li");
  row.classList.toggle("done", done);

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.id = `habit-${habit.id}`;
  checkbox.checked = done;
  checkbox.addEventListener("change", () => {
    const doneOn = checkbox.checked ? today() : null;
    change((habits) => habits.map((h) => (h.id === habit.id ? { ...h, doneOn } : h)));
    // The row was redrawn, so return keyboard focus to its checkbox.
    document.getElementById(checkbox.id)?.focus();
  });

  const name = document.createElement("span");
  name.className = "name";
  name.textContent = habit.name;

  const label = document.createElement("label");
  label.append(checkbox, name);

  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "remove";
  remove.textContent = "Remove";
  remove.setAttribute("aria-label", `Remove ${habit.name}`);
  remove.addEventListener("click", () => {
    change((habits) => habits.filter((h) => h.id !== habit.id));
  });

  row.append(label, remove);
  return row;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = nameInput.value.trim();
  if (name) {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const saved = change((habits) => [...habits, { id, name, doneOn: null }]);
    if (saved) nameInput.value = "";
  }
  nameInput.focus();
});

// Keep the list current when another tab changes it, or when the page is
// returned to on a new day.
window.addEventListener("storage", render);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) render();
});

render();

const THEME_KEY = "theme";
const themeToggle = document.getElementById("theme-toggle");
const systemDark = window.matchMedia("(prefers-color-scheme: dark)");

// Returns true when the page is showing dark colors: the user's saved
// choice if there is one, otherwise the system setting.
function isDark() {
  const theme = document.documentElement.dataset.theme;
  return theme ? theme === "dark" : systemDark.matches;
}

// Marks the toggle button as pressed when dark mode is on.
function renderThemeToggle() {
  themeToggle.setAttribute("aria-pressed", String(isDark()));
}

// Switches to the other theme and remembers the choice in this browser.
function toggleTheme() {
  const theme = isDark() ? "light" : "dark";
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch (e) {
    // Not saved, but the switch still applies until the page is closed.
  }
  renderThemeToggle();
}

themeToggle.addEventListener("click", toggleTheme);
systemDark.addEventListener("change", renderThemeToggle);
// Follow a theme change made in another open tab.
window.addEventListener("storage", (event) => {
  if (event.key !== THEME_KEY) return;
  if (event.newValue === "dark" || event.newValue === "light") {
    document.documentElement.dataset.theme = event.newValue;
  } else {
    delete document.documentElement.dataset.theme;
  }
  renderThemeToggle();
});

renderThemeToggle();

// ---- Daily learning: one random topic a day, up to 30 minutes, with a streak.

const LEARNING_KEY = "learning";
const LEARNING_LIMIT_MS = 30 * 60 * 1000;
const TOPICS = [
  "How vaccines train the immune system",
  "Why the sky is blue",
  "How compound interest works",
  "How data finds its way across the internet",
  "How plate tectonics shapes continents",
  "The history of the printing press",
  "How photosynthesis works",
  "Basic first aid: the recovery position and CPR",
  "How a bicycle stays upright",
  "The causes of the First World War",
  "How black holes form",
  "The basics of supply and demand",
  "How to read a nutrition label",
  "How memory works in the brain",
  "The story of the Silk Road",
  "How electricity gets to your home",
  "The basics of probability",
  "How bees communicate",
  "What inflation is and why it happens",
  "How the Roman Republic became an empire",
  "How GPS finds your location",
  "The water cycle",
  "How sourdough bread rises",
  "Music theory basics: scales and chords",
  "How the heart pumps blood",
  "Why we have seasons",
  "How websites keep passwords safe",
  "The basics of Stoic philosophy",
  "How volcanoes erupt",
  "How a camera captures light",
  "The Fibonacci sequence in nature",
  "How antibiotics work, and why resistance happens",
  "How languages change over time",
  "Drawing basics: one-point perspective",
  "How tides work",
  "How search engines rank pages",
  "How sleep affects learning",
  "Twenty useful phrases in a new language",
  "How muscles grow after exercise",
];

const learningStreak = document.getElementById("learning-streak");
const learningTopic = document.getElementById("learning-topic");
const learningTimer = document.getElementById("learning-timer");
const learningStart = document.getElementById("learning-start");
const learningDone = document.getElementById("learning-done");
const learningNote = document.getElementById("learning-note");

// The learning state is { date, topic, elapsedMs, startedAt, doneDates }.
// startedAt is set only while the timer runs; doneDates lists every day learned.
// It is kept in memory too, so the page still works if the browser won't save.
let learningMemory = null;
let learningTicker = null;

// Returns the saved learning state, filling in anything missing.
function loadLearning() {
  const blank = { date: null, topic: null, elapsedMs: 0, startedAt: null, doneDates: [] };
  let saved = null;
  try {
    saved = JSON.parse(localStorage.getItem(LEARNING_KEY));
  } catch (e) {
    // Unreadable storage: fall back to what this page has in memory.
  }
  const state = { ...blank, ...(saved || learningMemory) };
  if (!Array.isArray(state.doneDates)) state.doneDates = [];
  return state;
}

// Saves the learning state, and shows an error if the browser refuses.
function saveLearning(state) {
  learningMemory = state;
  try {
    localStorage.setItem(LEARNING_KEY, JSON.stringify(state));
  } catch (e) {
    error.textContent = "Your learning progress could not be saved in this browser.";
    error.hidden = false;
  }
}

// Picks a random topic, never the same as the previous one.
function pickTopic(previous) {
  const choices = TOPICS.filter((topic) => topic !== previous);
  return choices[Math.floor(Math.random() * choices.length)];
}

// Returns today's learning state. On a new day it picks a new topic, resets
// the timer and saves, so the topic stays the same for the rest of the day.
function currentLearning() {
  const state = loadLearning();
  if (state.date === today() && TOPICS.includes(state.topic)) return state;
  const fresh = { ...state, date: today(), topic: pickTopic(state.topic), elapsedMs: 0, startedAt: null };
  saveLearning(fresh);
  return fresh;
}

// Returns how long has been spent learning today, capped at 30 minutes.
function learningElapsed(state) {
  const running = state.startedAt ? Math.max(0, Date.now() - state.startedAt) : 0;
  return Math.min(LEARNING_LIMIT_MS, state.elapsedMs + running);
}

// Returns true if today's topic has been marked as learned.
function learnedToday(state) {
  return state.doneDates.includes(state.date);
}

// Counts the days in a row learned, ending today, or yesterday if today
// isn't done yet, so the streak isn't lost before the day is over.
function countStreak(doneDates) {
  const done = new Set(doneDates);
  const day = new Date();
  if (!done.has(dateKey(day))) day.setDate(day.getDate() - 1);
  let streak = 0;
  while (done.has(dateKey(day))) {
    streak++;
    day.setDate(day.getDate() - 1);
  }
  return streak;
}

// Formats milliseconds as "mm:ss", rounding up so 30:00 shows at the start.
function formatTime(ms) {
  const seconds = Math.ceil(ms / 1000);
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

// Re-reads the latest state, applies a change, saves it and redraws.
function changeLearning(update) {
  const state = update(currentLearning());
  saveLearning(state);
  renderLearning(state);
}

// Stops the timer and marks today as learned.
function finishLearning(state) {
  const doneDates = learnedToday(state) ? state.doneDates : [...state.doneDates, state.date];
  return { ...state, elapsedMs: learningElapsed(state), startedAt: null, doneDates };
}

// Starts the timer, or pauses it if it is running.
function toggleLearningTimer() {
  changeLearning((state) =>
    state.startedAt
      ? { ...state, elapsedMs: learningElapsed(state), startedAt: null }
      : { ...state, startedAt: Date.now() }
  );
}

// Marks today as learned, or undoes that if it already was.
function toggleLearned() {
  changeLearning((state) =>
    learnedToday(state)
      ? { ...state, doneDates: state.doneDates.filter((d) => d !== state.date) }
      : finishLearning(state)
  );
}

// Runs every second while the timer is on: updates the clock, and marks
// today as learned once 30 minutes are up.
function tickLearning() {
  const state = currentLearning();
  if (state.startedAt && learningElapsed(state) >= LEARNING_LIMIT_MS) {
    changeLearning(finishLearning);
  } else {
    renderLearning(state);
  }
}

// Updates the learning card to match the state, and runs the once-a-second
// tick only while the timer is on.
function renderLearning(state = currentLearning()) {
  const done = learnedToday(state);
  const running = Boolean(state.startedAt);
  const remaining = LEARNING_LIMIT_MS - learningElapsed(state);
  const streak = countStreak(state.doneDates);

  learningTopic.textContent = state.topic;
  learningTimer.textContent = formatTime(remaining);
  learningStreak.textContent = streak ? `Streak: ${streak} ${streak === 1 ? "day" : "days"}` : "No streak yet";

  learningStart.textContent = running ? "Pause" : state.elapsedMs > 0 ? "Resume" : "Start";
  learningStart.disabled = done || remaining <= 0;

  learningDone.textContent = done ? "Undo" : "Mark as learned";
  learningDone.setAttribute("aria-pressed", String(done));
  learningDone.classList.toggle("add", !done);
  learningDone.classList.toggle("secondary", done);

  if (done) {
    learningNote.textContent = "Learned today. Come back tomorrow for a new topic.";
  } else if (running) {
    learningNote.textContent = "Learning… stop any time and mark it as learned.";
  } else {
    learningNote.textContent = "Spend up to 30 minutes learning about this today.";
  }

  if (running && !learningTicker) {
    learningTicker = setInterval(tickLearning, 1000);
  } else if (!running && learningTicker) {
    clearInterval(learningTicker);
    learningTicker = null;
  }
}

learningStart.addEventListener("click", toggleLearningTimer);
learningDone.addEventListener("click", toggleLearned);
// Follow changes made in another open tab, and pick up a new day's topic
// when the page is returned to.
window.addEventListener("storage", (event) => {
  if (event.key === LEARNING_KEY) renderLearning();
});
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) renderLearning();
});

renderLearning();
