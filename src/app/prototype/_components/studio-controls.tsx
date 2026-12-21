"use client";

import { Monitor, Pause, Play, RotateCcw, Upload } from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type ReactNode,
} from "react";
import styles from "./studio-controls.module.css";

export type StudioSettings = {
  dotSpacing: number;
  frontWaveHeight: number;
  waveSpeed: number;
  glowIntensity: number;
  portraitScale: number;
  showGrid: boolean;
  showDust: boolean;
  paused: boolean;
  photoUrl: string | null;
  photoName: string | null;
};

type StudioContextValue = {
  settings: StudioSettings;
  pointCount: number;
  updateSetting: <K extends keyof StudioSettings>(key: K, value: StudioSettings[K]) => void;
  setPointCount: (count: number) => void;
  uploadPhoto: (file: File) => void;
  resetPhoto: () => void;
};

const DEFAULT_SETTINGS: StudioSettings = {
  dotSpacing: 7,
  frontWaveHeight: 0.58,
  waveSpeed: 1.0,
  glowIntensity: 100,
  portraitScale: 1.0,
  showGrid: true,
  showDust: true,
  paused: false,
  photoUrl: null,
  photoName: null,
};

const StudioContext = createContext<StudioContextValue | null>(null);

export function StudioControlsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<StudioSettings>(DEFAULT_SETTINGS);
  const [pointCount, setPointCount] = useState(0);
  const activeUrlRef = useRef<string | null>(null);

  const revokeActiveUrl = useCallback(() => {
    if (activeUrlRef.current) {
      URL.revokeObjectURL(activeUrlRef.current);
      activeUrlRef.current = null;
    }
  }, []);

  useEffect(() => () => revokeActiveUrl(), [revokeActiveUrl]);

  const updateSetting = useCallback(
    <K extends keyof StudioSettings>(key: K, value: StudioSettings[K]) => {
      setSettings((prev) => ({ ...prev, [key]: value }));
    },
    [],
  );

  const uploadPhoto = useCallback(
    (file: File) => {
      if (!file.type.startsWith("image/")) return;
      revokeActiveUrl();
      const url = URL.createObjectURL(file);
      activeUrlRef.current = url;
      setSettings((prev) => ({ ...prev, photoUrl: url, photoName: file.name }));
    },
    [revokeActiveUrl],
  );

  const resetPhoto = useCallback(() => {
    revokeActiveUrl();
    setSettings((prev) => ({ ...prev, photoUrl: null, photoName: null }));
  }, [revokeActiveUrl]);

  return (
    <StudioContext.Provider
      value={{
        settings,
        pointCount,
        updateSetting,
        setPointCount,
        uploadPhoto,
        resetPhoto,
      }}
    >
      {children}
    </StudioContext.Provider>
  );
}

export function useStudioControls(): StudioContextValue {
  const value = useContext(StudioContext);
  if (!value) {
    throw new Error("useStudioControls must be used within StudioControlsProvider");
  }
  return value;
}

export function StudioControlsTrigger({ buttonClassName }: { buttonClassName: string }) {
  const { settings, pointCount, updateSetting, uploadPhoto, resetPhoto } = useStudioControls();
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const popoverId = useId();
  const dotSpacingId = useId();
  const frontWaveId = useId();
  const speedId = useId();
  const glowId = useId();
  const scaleId = useId();
  const gridId = useId();
  const dustId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node) || !wrapperRef.current?.contains(target)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const onFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) uploadPhoto(file);
    event.target.value = "";
  };

  return (
    <div ref={wrapperRef} className={styles.anchor}>
      <button
        ref={triggerRef}
        type="button"
        className={buttonClassName}
        aria-label="Studio Controls"
        title="Studio Controls"
        aria-expanded={open}
        aria-controls={popoverId}
        onClick={() => setOpen((prev) => !prev)}
      >
        <Monitor aria-hidden="true" />
      </button>

      {open ? (
        <div
          id={popoverId}
          role="region"
          aria-label="Studio Controls"
          className={styles.popover}
        >
          <div className={styles.header}>
            <div className={styles.headerText}>
              <h2 className={styles.title}>Halftone Portrait &amp; Wave</h2>
              <p className={styles.meta}>
                {settings.photoName ? `Foto: ${settings.photoName}` : "Siluet DA"} ·{" "}
                {pointCount.toLocaleString("id-ID")} titik
              </p>
            </div>
            <button
              type="button"
              className={styles.playButton}
              aria-pressed={settings.paused}
              onClick={() => updateSetting("paused", !settings.paused)}
            >
              {settings.paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
              <span>{settings.paused ? "Play" : "Pause"}</span>
            </button>
          </div>

          <div className={styles.actions}>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className={styles.fileInput}
              aria-label="Upload Foto Kamu"
              onChange={onFileChange}
            />
            <button
              type="button"
              className={styles.actionButton}
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload aria-hidden="true" />
              <span>Upload Foto Kamu</span>
            </button>
            <button
              type="button"
              className={styles.secondaryButton}
              onClick={resetPhoto}
              disabled={!settings.photoUrl}
            >
              <RotateCcw aria-hidden="true" />
              <span>Reset ke Siluet</span>
            </button>
          </div>
          <p className={styles.privacyNote}>
            Foto hanya diproses di perangkat ini dan tidak dikirim ke server.
          </p>

          <div className={styles.controls}>
            <div className={styles.field}>
              <div className={styles.labelRow}>
                <label htmlFor={dotSpacingId}>Jarak Titik Foto</label>
                <output htmlFor={dotSpacingId}>{settings.dotSpacing}px</output>
              </div>
              <input
                id={dotSpacingId}
                type="range"
                min={5}
                max={12}
                step={1}
                value={settings.dotSpacing}
                onChange={(event) => updateSetting("dotSpacing", Number(event.target.value))}
                className={styles.range}
              />
            </div>

            <div className={styles.field}>
              <div className={styles.labelRow}>
                <label htmlFor={frontWaveId}>Tinggi Gelombang Depan</label>
                <output htmlFor={frontWaveId}>{settings.frontWaveHeight.toFixed(2)}</output>
              </div>
              <input
                id={frontWaveId}
                type="range"
                min={0.4}
                max={0.8}
                step={0.01}
                value={settings.frontWaveHeight}
                onChange={(event) => updateSetting("frontWaveHeight", Number(event.target.value))}
                className={styles.range}
              />
            </div>

            <div className={styles.field}>
              <div className={styles.labelRow}>
                <label htmlFor={speedId}>Kecepatan Gelombang</label>
                <output htmlFor={speedId}>{settings.waveSpeed.toFixed(1)}x</output>
              </div>
              <input
                id={speedId}
                type="range"
                min={0.2}
                max={2.5}
                step={0.1}
                value={settings.waveSpeed}
                onChange={(event) => updateSetting("waveSpeed", Number(event.target.value))}
                className={styles.range}
              />
            </div>

            <div className={styles.field}>
              <div className={styles.labelRow}>
                <label htmlFor={glowId}>Intensitas Glow</label>
                <output htmlFor={glowId}>{settings.glowIntensity}%</output>
              </div>
              <input
                id={glowId}
                type="range"
                min={0}
                max={150}
                step={5}
                value={settings.glowIntensity}
                onChange={(event) => updateSetting("glowIntensity", Number(event.target.value))}
                className={styles.range}
              />
            </div>

            <div className={styles.field}>
              <div className={styles.labelRow}>
                <label htmlFor={scaleId}>Skala Foto</label>
                <output htmlFor={scaleId}>{settings.portraitScale.toFixed(2)}x</output>
              </div>
              <input
                id={scaleId}
                type="range"
                min={0.7}
                max={1.4}
                step={0.05}
                value={settings.portraitScale}
                onChange={(event) => updateSetting("portraitScale", Number(event.target.value))}
                className={styles.range}
              />
            </div>

            <div className={styles.toggles}>
              <label htmlFor={gridId} className={styles.toggleRow}>
                <span>Diamond Grid</span>
                <input
                  id={gridId}
                  type="checkbox"
                  checked={settings.showGrid}
                  onChange={(event) => updateSetting("showGrid", event.target.checked)}
                />
              </label>

              <label htmlFor={dustId} className={styles.toggleRow}>
                <span>Tampilkan Dust Particles</span>
                <input
                  id={dustId}
                  type="checkbox"
                  checked={settings.showDust}
                  onChange={(event) => updateSetting("showDust", event.target.checked)}
                />
              </label>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
