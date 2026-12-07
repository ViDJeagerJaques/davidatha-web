"use client";

import { useId, useSyncExternalStore } from "react";
import { currentTheme, serverTheme, setTheme, subscribeTheme, themeChoices } from "./theme-preference";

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
      <div className="flex flex-wrap items-center gap-2">
        {themeChoices.map((choice) => (
          <label key={choice} className="relative">
            <input className="peer sr-only" type="radio" name={id} value={choice} checked={theme === choice} onChange={() => setTheme(choice)} />
            <span className="type-button inline-flex min-h-11 min-w-18 items-center gap-2 rounded border border-border-control bg-surface px-3 text-text peer-checked:border-selected-fg peer-checked:bg-selected-bg peer-checked:text-selected-fg peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus hover:bg-hover-bg">
              <span aria-hidden="true" className={theme === choice ? "visible" : "invisible"}>✓</span>
              {labels[choice]}
            </span>
          </label>
        ))}
        <button type="button" className="type-button min-h-11 px-2 text-link underline underline-offset-4" onClick={() => setTheme("system", true)}>
          Reset tema
        </button>
      </div>
    </fieldset>
  );
}
