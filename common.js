// code used on every page: dark mode, phone menu and the logo

// dark mode (saved so it stays the same on every page)
const THEME_KEY = "cwaTrackerTheme";
const themeBtn = document.getElementById("themeToggle");

function applyTheme(theme) {
  document.body.classList.toggle("dark", theme === "dark");
  themeBtn.textContent = theme === "dark" ? "☀️ Light" : "🌙 Dark";
  document.dispatchEvent(new Event("themechange")); // lets the chart redraw
}

applyTheme(localStorage.getItem(THEME_KEY) ||
  (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));

themeBtn.addEventListener("click", () => {
  const next = document.body.classList.contains("dark") ? "light" : "dark";
  localStorage.setItem(THEME_KEY, next);
  applyTheme(next);
});

// phone menu: open and close the nav links
const menuBtn = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");
menuBtn.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", open);
  menuBtn.textContent = open ? "✕ Close" : "☰ Menu";
});

// pressing Escape closes the phone menu
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && navLinks.classList.contains("open")) {
    navLinks.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", false);
    menuBtn.textContent = "☰ Menu";
    menuBtn.focus();
  }
});

// hide the logo if KNUST-logo.jpg is missing
const logo = document.getElementById("headerLogo");
if (logo) {
  const hideLogo = () => { logo.hidden = true; };
  logo.addEventListener("error", hideLogo);
  if (logo.complete && logo.naturalWidth === 0) hideLogo();
}
