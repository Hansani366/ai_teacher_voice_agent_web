// Light and dark. "auto" follows the phone or computer setting (the default);
// Settings can pin light or dark. The choice is kept on this device for every
// profile: it is not data about the child. styles.css switches its colours on
// <html data-theme="dark">. index.html sets the attribute once before the
// first paint (no light flash in dark mode) with the same rule as apply().

export type ThemeChoice = "auto" | "light" | "dark";

const KEY = "ai_teacher.theme";
const dark = window.matchMedia("(prefers-color-scheme: dark)");

export function themeChoice(): ThemeChoice {
  const v = localStorage.getItem(KEY);
  return v === "light" || v === "dark" ? v : "auto";
}

function apply(): void {
  const choice = themeChoice();
  const isDark = choice === "dark" || (choice === "auto" && dark.matches);
  document.documentElement.dataset.theme = isDark ? "dark" : "light";
  // The browser bar colour (index.html has one for each theme)
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", isDark ? "#111B15" : "#2E7D46");
}

export function setThemeChoice(choice: ThemeChoice): void {
  if (choice === "auto") localStorage.removeItem(KEY);
  else localStorage.setItem(KEY, choice);
  apply();
}

/** Call once at start. In "auto", follow the device when its setting changes. */
export function startTheme(): void {
  apply();
  dark.addEventListener("change", apply);
}
