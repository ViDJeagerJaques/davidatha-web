export const themeStorageKey = "pde.preferences.theme.v1";
export const themeChoices = ["light", "dark", "system"] as const;
export type ThemePreference = (typeof themeChoices)[number];
const themeEvent = "pde:theme-change";

export function parseTheme(value: string | null | undefined): ThemePreference {
  return value === "light" || value === "dark" ? value : "system";
}

export const serverTheme = (): ThemePreference => "system";
export const currentTheme = (): ThemePreference => parseTheme(document.documentElement.dataset.theme);

function applyTheme(preference: ThemePreference) {
  if (preference === "system") delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = preference;
}

export function subscribeTheme(onChange: () => void) {
  function fromStorage(event: StorageEvent) {
    try { if (event.storageArea !== localStorage) return; }
    catch { return; }
    if (event.key !== themeStorageKey && event.key !== null) return;
    applyTheme(parseTheme(event.newValue));
    onChange();
  }
  window.addEventListener(themeEvent, onChange);
  window.addEventListener("storage", fromStorage);
  return () => {
    window.removeEventListener(themeEvent, onChange);
    window.removeEventListener("storage", fromStorage);
  };
}

export function setTheme(preference: ThemePreference, reset = false) {
  applyTheme(preference);
  try {
    if (reset) localStorage.removeItem(themeStorageKey);
    else localStorage.setItem(themeStorageKey, preference);
  } catch {
    // The document still retains the selection for this page.
  }
  window.dispatchEvent(new Event(themeEvent));
}
