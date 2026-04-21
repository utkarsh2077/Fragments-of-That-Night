const THEME_STORAGE_KEY = "story-haven-theme";

const rootElement = document.documentElement;
const themeToggleButton = document.getElementById("theme-toggle");
const protectedKeys = new Set(["a", "c", "p", "s", "x", "u"]);

function getCurrentTheme() {
  return rootElement.dataset.theme === "dark" ? "dark" : "light";
}

function applyTheme(theme) {
  rootElement.dataset.theme = theme;

  if (!themeToggleButton) {
    return;
  }

  const nextTheme = theme === "dark" ? "light" : "dark";
  themeToggleButton.textContent =
    theme === "dark" ? "Light mode" : "Dark mode";
  themeToggleButton.setAttribute("aria-label", `Switch to ${nextTheme} mode`);
  themeToggleButton.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
}

themeToggleButton?.addEventListener("click", () => {
  const nextTheme = getCurrentTheme() === "dark" ? "light" : "dark";
  localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
  applyTheme(nextTheme);
});

applyTheme(getCurrentTheme());

document.addEventListener("contextmenu", (event) => {
  event.preventDefault();
});

document.addEventListener("dragstart", (event) => {
  event.preventDefault();
});

document.addEventListener("copy", (event) => {
  event.preventDefault();
});

document.addEventListener("cut", (event) => {
  event.preventDefault();
});

document.addEventListener("keydown", (event) => {
  const isModifierPressed = event.ctrlKey || event.metaKey;
  const key = event.key.toLowerCase();

  if (isModifierPressed && protectedKeys.has(key)) {
    event.preventDefault();
    return;
  }

  if (event.key === "PrintScreen") {
    event.preventDefault();
  }
});
