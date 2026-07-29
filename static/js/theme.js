/**
 * theme.js
 * Handles light/dark mode toggling and persistence via localStorage.
 */

const Theme = (() => {
  const STORAGE_KEY = "apg_theme";

  function getStored() {
    return localStorage.getItem(STORAGE_KEY);
  }

  function apply(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    const toggleBtn = document.getElementById("themeToggle");
    if (toggleBtn) {
      toggleBtn.textContent = theme === "light" ? "🌙" : "☀️";
      toggleBtn.setAttribute("aria-label", theme === "light" ? "Switch to dark mode" : "Switch to light mode");
    }
  }

  function init() {
    const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    const stored = getStored() || (prefersDark ? "dark" : "light");
    apply(stored);

    const toggleBtn = document.getElementById("themeToggle");
    if (toggleBtn) {
      toggleBtn.addEventListener("click", toggleTheme);
    }
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute("data-theme") || "dark";
    const next = current === "light" ? "dark" : "light";
    localStorage.setItem(STORAGE_KEY, next);
    apply(next);
  }

  return { init, toggleTheme };
})();

document.addEventListener("DOMContentLoaded", Theme.init);
