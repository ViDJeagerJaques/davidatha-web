"use client";

import { useId, useSyncExternalStore } from "react";
import { currentTheme, serverTheme, setTheme, subscribeTheme, themeChoices } from "./theme-preference";
import styles from "./theme-switcher.module.css";

const labels = { light: "Light", dark: "Dark", system: "System" };
const subscribeReady = () => () => {};
const clientReady = () => true;
const serverReady = () => false;

export function ThemeSwitcher() {
  const id = useId();
  const theme = useSyncExternalStore(subscribeTheme, currentTheme, serverTheme);
  const ready = useSyncExternalStore(subscribeReady, clientReady, serverReady);

  return (
    <fieldset className="min-w-0" disabled={!ready}>
      <legend className="type-label mb-2 text-text-muted">Tema</legend>
      <div className={styles.controls}>
        <div className={styles.choices}>
          {themeChoices.map((choice) => (
            <label key={choice} className="relative">
              <input className="peer sr-only" type="radio" name={id} value={choice} checked={theme === choice} onChange={() => setTheme(choice)} />
              <span className={`${styles.choice} pde-control type-button border border-border-control bg-surface text-text peer-checked:border-selected-fg peer-checked:bg-selected-bg peer-checked:text-selected-fg peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus hover:bg-hover-bg`}>
                <svg className={styles.mark} aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m4 10 4 4 8-8" /></svg>
                <span>{labels[choice]}</span>
              </span>
            </label>
          ))}
        </div>
        <button type="button" className={`${styles.reset} pde-control type-button text-link underline underline-offset-4 hover:bg-hover-bg`} onClick={() => setTheme("system", true)}>
          Reset tema
        </button>
      </div>
    </fieldset>
  );
}
