"use client";

import { useId, useSyncExternalStore } from "react";
import { currentTheme, serverTheme, setTheme, subscribeTheme, themeChoices, type ThemePreference } from "./theme-preference";
import styles from "./theme-switcher.module.css";

const labels = { light: "Light", dark: "Dark", system: "System" };
const icons = {
  light: (
    <>
      <circle cx="10" cy="10" r="3" />
      <path d="M10 1.5v2m0 13v2M1.5 10h2m13 0h2M4 4l1.4 1.4m9.2 9.2L16 16M4 16l1.4-1.4m9.2-9.2L16 4" />
    </>
  ),
  dark: <path d="M17.6 12.2a7.7 7.7 0 0 1-9.8-9.8 7.7 7.7 0 1 0 9.8 9.8Z" />,
  system: (
    <>
      <rect x="2" y="3" width="16" height="11" rx="2" />
      <path d="M10 14v3m-4 0h8" />
    </>
  ),
};
const subscribeReady = () => () => {};
const clientReady = () => true;
const serverReady = () => false;

function ThemeIcon({ choice }: { choice: ThemePreference }) {
  return (
    <svg
      className={styles.icon}
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {icons[choice]}
    </svg>
  );
}

export function ThemeSwitcher() {
  const id = useId();
  const theme = useSyncExternalStore(subscribeTheme, currentTheme, serverTheme);
  const ready = useSyncExternalStore(subscribeReady, clientReady, serverReady);

  return (
    <fieldset className="min-w-0" disabled={!ready}>
      <legend className="sr-only">Tema</legend>
      <div className={styles.controls}>
        <div className={styles.header}>
          <span aria-hidden="true" className="type-label text-text-muted">Tema</span>
          <button type="button" className="pde-control type-button text-link underline underline-offset-4 hover:bg-hover-bg" onClick={() => setTheme("system", true)}>
            Reset tema
          </button>
        </div>
        <div className={styles.choices}>
          {themeChoices.map((choice) => (
            <label key={choice} className="relative">
              <input className="peer sr-only" type="radio" name={id} value={choice} checked={theme === choice} onChange={() => setTheme(choice)} />
              <span className={`${styles.choice} pde-control type-button border border-border-control bg-surface text-text peer-checked:border-selected-fg peer-checked:bg-selected-bg peer-checked:text-selected-fg peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus hover:bg-hover-bg`}>
                <ThemeIcon choice={choice} />
                <span>{labels[choice]}</span>
              </span>
            </label>
          ))}
        </div>
      </div>
    </fieldset>
  );
}
