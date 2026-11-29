const STORAGE_KEY = "habits";
const form = document.getElementById("form");
const nameInput = document.getElementById("name");
const list = document.getElementById("list");
const error = document.getElementById("error");

// Each habit is { id, name, doneOn }, where doneOn is the local date it was
// last ticked ("YYYY-MM-DD") or null. It counts as done only if that is today.

// Returns today's local date as "YYYY-MM-DD".
function today() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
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
