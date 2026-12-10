"use client";

import { useId, useSyncExternalStore } from "react";
import {
  currentLogoMotion,
  logoMotionChoices,
  serverLogoMotion,
  setLogoMotion,
  subscribeLogoMotion,
  type LogoMotionPreference,
} from "@/app/logo-motion-preference";
import styles from "./logo-motion.module.css";

const LABELS: Record<LogoMotionPreference, string> = {
  active: "Aktif",
  inactive: "Nonaktif",
};

const subscribeReady = () => () => {};
const clientReady = () => true;
const serverReady = () => false;

export function LogoMotionControl() {
  const id = useId();
  const preference = useSyncExternalStore(
    subscribeLogoMotion,
    currentLogoMotion,
    serverLogoMotion,
  );
  const ready = useSyncExternalStore(subscribeReady, clientReady, serverReady);

  return (
    <fieldset className="min-w-0" disabled={!ready}>
      <legend className="sr-only">Animasi logo</legend>
      <div className={styles.controls}>
        <span aria-hidden="true" className="type-label text-text-muted">
          Animasi logo
        </span>
        <div className={styles.choices}>
          {logoMotionChoices.map((choice) => (
            <label key={choice} className="relative">
              <input
                className="peer sr-only"
                type="radio"
                name={id}
                value={choice}
                checked={preference === choice}
                onChange={() => setLogoMotion(choice)}
              />
              <span
                className={`${styles.choice} type-button border border-border-control bg-surface text-text peer-checked:border-selected-fg peer-checked:bg-selected-bg peer-checked:text-selected-fg peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus hover:bg-hover-bg`}
              >
                {LABELS[choice]}
              </span>
            </label>
          ))}
        </div>
      </div>
    </fieldset>
  );
}
