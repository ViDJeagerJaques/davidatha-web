"use client";

import dynamic from "next/dynamic";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { CommandPalette } from "./command-palette";
import { HalftoneCanvas } from "./halftone-canvas";
import { Navbar, MobileMenuOverlay, useMobileMenu } from "./navbar";
import { CommandTrigger } from "./command-palette";
import { StudioControlsProvider } from "./studio-controls";
import { FINE_POINTER_QUERY, REDUCED_MOTION_QUERY, useMediaQuery } from "./use-media-query";
import styles from "../prototype.module.css";

const LazyMotionEnhancements = dynamic(
  () => import("./motion-enhancements").then((mod) => mod.MotionEnhancements),
  { ssr: false },
);

type CommandPaletteContextValue = {
  open: boolean;
  openPalette: () => void;
  triggerRef: RefObject<HTMLButtonElement | null>;
};

const CommandPaletteContext = createContext<CommandPaletteContextValue | null>(null);

export function useCommandPalette(): CommandPaletteContextValue {
  const value = useContext(CommandPaletteContext);
  if (!value) {
    throw new Error("useCommandPalette must be used within PrototypeShell");
  }
  return value;
}

type PrototypeShellProps = {
  className?: string;
  canvasVariant?: "hero" | "ambient";
  showTopSearch?: boolean;
  footer: ReactNode;
  children: ReactNode;
};

export function PrototypeShell({
  className = "",
  canvasVariant = "hero",
  showTopSearch = false,
  footer,
  children,
}: PrototypeShellProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const restoreSearchFocus = useRef(false);
  const reducedMotion = useMediaQuery(REDUCED_MOTION_QUERY);
  const finePointer = useMediaQuery(FINE_POINTER_QUERY);
  const menu = useMobileMenu();
  const enableMotion = finePointer && !reducedMotion;
  const overlayOpen = menu.open || paletteOpen;

  const openPalette = useCallback(() => {
    if (menu.open) menu.closeMenu({ restoreFocus: false });
    setPaletteOpen(true);
  }, [menu]);

  const closePalette = useCallback((options?: { restoreFocus?: boolean }) => {
    restoreSearchFocus.current = options?.restoreFocus ?? true;
    setPaletteOpen(false);
  }, []);

  useEffect(() => {
    if (paletteOpen || !restoreSearchFocus.current) return;
    restoreSearchFocus.current = false;
    window.requestAnimationFrame(() => triggerRef.current?.focus({ preventScroll: true }));
  }, [paletteOpen]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (paletteOpen) {
          closePalette();
        } else {
          openPalette();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [paletteOpen, openPalette, closePalette]);

  return (
    <StudioControlsProvider>
      <CommandPaletteContext.Provider value={{ open: paletteOpen, openPalette, triggerRef }}>
        <div ref={rootRef} className={`${styles.scope} ${styles.root} ${className}`}>
          <HalftoneCanvas variant={canvasVariant} />
          <a
            href="#main-content"
            className={styles.skipLink}
            inert={overlayOpen}
            aria-hidden={overlayOpen || undefined}
          >
            Lewati ke konten utama
          </a>
          <Navbar menu={menu} hidden={paletteOpen} />
          <main
            id="main-content"
            tabIndex={-1}
            className={styles.content}
            inert={overlayOpen}
            aria-hidden={overlayOpen || undefined}
          >
            {showTopSearch ? (
              <div className={`${styles.container} ${styles.subpageSearchBar}`} data-hero-search>
                <CommandTrigger triggerRef={triggerRef} open={paletteOpen} onOpen={openPalette} />
              </div>
            ) : null}
            {children}
          </main>
          <div
            className={styles.content}
            inert={overlayOpen}
            aria-hidden={overlayOpen || undefined}
          >
            {footer}
          </div>
          {enableMotion ? <LazyMotionEnhancements rootRef={rootRef} paused={overlayOpen} /> : null}
          <MobileMenuOverlay menu={menu} />
          <CommandPalette
            open={paletteOpen}
            onClose={closePalette}
            reducedMotion={reducedMotion}
            includeSections={canvasVariant === "hero"}
          />
        </div>
      </CommandPaletteContext.Provider>
    </StudioControlsProvider>
  );
}
