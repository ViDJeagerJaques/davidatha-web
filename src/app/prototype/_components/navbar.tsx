"use client";

import { ChevronDown, Menu, Moon, Pause, Play, Sun, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type FocusEvent,
  type KeyboardEvent,
} from "react";
import { currentTheme, serverTheme, setTheme, subscribeTheme } from "@/app/theme-preference";
import { MonogramMark } from "@/components/shell/MonogramMark";
import { PUBLIC_NAV_GROUPS, isNavItemActive, type NavGroup } from "@/lib/navigation";
import { StudioControlsTrigger, useStudioControls } from "./studio-controls";
import layout from "../prototype.module.css";
import styles from "./navbar.module.css";

const subscribeReady = () => () => {};
const clientReady = () => true;
const serverReady = () => false;
const menuTriggerId = "prototype-menu-trigger";

const activeItems = (group: NavGroup) =>
  group.items.flatMap((item) => (item.active && item.href ? [{ ...item, href: item.href }] : []));

const subscribeDarkScheme = (onChange: () => void) => {
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
};
const clientDarkScheme = () => window.matchMedia("(prefers-color-scheme: dark)").matches;
const serverDarkScheme = () => false;

const subscribeScrolled = (onChange: () => void) => {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
};
const clientScrolled = () => window.scrollY > 16;
const serverScrolled = () => false;

export type MobileMenuController = {
  open: boolean;
  openMenu: () => void;
  closeMenu: (options?: { restoreFocus?: boolean }) => void;
};

export function useMobileMenu(): MobileMenuController {
  const [open, setOpen] = useState(false);
  const shouldRestoreFocus = useRef(false);

  useEffect(() => {
    if (!open) return;
    const { body, documentElement } = document;
    const scrollbar = window.innerWidth - documentElement.clientWidth;
    const previousOverflow = documentElement.style.overflow;
    const previousPadding = body.style.paddingRight;
    documentElement.style.overflow = "hidden";
    if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`;
    return () => {
      documentElement.style.overflow = previousOverflow;
      body.style.paddingRight = previousPadding;
    };
  }, [open]);

  useEffect(() => {
    if (open || !shouldRestoreFocus.current) return;
    shouldRestoreFocus.current = false;
    document.getElementById(menuTriggerId)?.focus();
  }, [open]);

  return {
    open,
    openMenu: () => setOpen(true),
    closeMenu: (options) => {
      shouldRestoreFocus.current = options?.restoreFocus ?? true;
      setOpen(false);
    },
  };
}

function ThemeToggle() {
  const theme = useSyncExternalStore(subscribeTheme, currentTheme, serverTheme);
  const systemDark = useSyncExternalStore(subscribeDarkScheme, clientDarkScheme, serverDarkScheme);
  const ready = useSyncExternalStore(subscribeReady, clientReady, serverReady);
  const dark = ready && (theme === "dark" || (theme === "system" && systemDark));
  const label = dark ? "Ganti ke mode terang" : "Ganti ke mode gelap";

  return (
    <button
      type="button"
      className={styles.iconButton}
      aria-label={label}
      title={label}
      onClick={() => setTheme(dark ? "light" : "dark")}
    >
      <span className={styles.themeIcons} data-dark={dark ? "true" : "false"} aria-hidden="true">
        <span className={styles.sunIcon}>
          <Sun />
        </span>
        <span className={styles.moonIcon}>
          <Moon />
        </span>
      </span>
    </button>
  );
}

function MotionToggle() {
  const { settings, updateSetting } = useStudioControls();
  const label = settings.paused ? "Lanjutkan animasi latar" : "Jeda animasi latar";

  return (
    <button
      type="button"
      className={styles.iconButton}
      aria-label={label}
      title={label}
      aria-pressed={settings.paused}
      onClick={() => updateSetting("paused", !settings.paused)}
    >
      {settings.paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
    </button>
  );
}

function NavGroup({ group, pathname }: { group: NavGroup; pathname: string }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const groupRef = useRef<HTMLLIElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const firstItemRef = useRef<HTMLAnchorElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const openedByHover = useRef(false);
  const pendingFocus = useRef(false);
  const items = activeItems(group);
  const active = items.some((item) => isNavItemActive(pathname, item));

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  useEffect(() => {
    if (!open || !pendingFocus.current) return;
    pendingFocus.current = false;
    firstItemRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node) || !groupRef.current?.contains(target)) {
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  const openNow = () => {
    window.clearTimeout(closeTimer.current);
    setOpen(true);
  };

  const closeNow = (focusTrigger = false) => {
    window.clearTimeout(closeTimer.current);
    openedByHover.current = false;
    setOpen(false);
    if (focusTrigger) triggerRef.current?.focus();
  };

  const onTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== "ArrowDown") return;
    event.preventDefault();
    if (open) {
      firstItemRef.current?.focus();
      return;
    }
    pendingFocus.current = true;
    openNow();
  };

  const onGroupKeyDown = (event: KeyboardEvent<HTMLLIElement>) => {
    if (event.key === "Escape" && open) {
      event.preventDefault();
      closeNow(true);
    }
  };

  const onGroupBlur = (event: FocusEvent<HTMLLIElement>) => {
    const next = event.relatedTarget;
    if (next instanceof Node && event.currentTarget.contains(next)) return;
    closeNow();
  };

  return (
    <li
      ref={groupRef}
      className={styles.group}
      onBlur={onGroupBlur}
      onKeyDown={onGroupKeyDown}
      onPointerEnter={(event) => {
        if (event.pointerType !== "mouse") return;
        if (!open) openedByHover.current = true;
        openNow();
      }}
      onPointerLeave={(event) => {
        if (event.pointerType !== "mouse") return;
        window.clearTimeout(closeTimer.current);
        closeTimer.current = window.setTimeout(() => {
          const activeElement = document.activeElement;
          if (activeElement instanceof Node && groupRef.current?.contains(activeElement)) {
            return;
          }
          setOpen(false);
        }, 160);
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        className={styles.trigger}
        aria-expanded={open}
        aria-controls={panelId}
        data-active={active}
        onClick={() => {
          if (!open) {
            openedByHover.current = false;
            openNow();
            return;
          }
          if (openedByHover.current) {
            openedByHover.current = false;
            firstItemRef.current?.focus();
          } else {
            closeNow();
          }
        }}
        onKeyDown={onTriggerKeyDown}
      >
        <span className={styles.marker} aria-hidden="true" />
        <span>{group.label}</span>
        <ChevronDown className={styles.chevron} aria-hidden="true" strokeWidth={1.75} />
      </button>
      {open ? (
        <ul id={panelId} className={styles.dropdown} data-open="true">
          {items.map((item, index) => (
            <li key={item.id}>
              <Link
                ref={index === 0 ? firstItemRef : undefined}
                href={item.href}
                className={styles.item}
                aria-current={isNavItemActive(pathname, item) ? "page" : undefined}
                onClick={() => closeNow()}
              >
                <span>{item.label}</span>
                <span className={styles.marker} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </li>
  );
}

function SoonGroup({ label }: { label: string }) {
  return (
    <li className={styles.group}>
      <span className={styles.soon}>
        <span>{label}</span>
        <span className={layout.badge}>Segera</span>
      </span>
    </li>
  );
}

export function Navbar({ menu, hidden = false }: { menu: MobileMenuController; hidden?: boolean }) {
  const pathname = usePathname() ?? "";
  const scrolled = useSyncExternalStore(subscribeScrolled, clientScrolled, serverScrolled);
  const blocked = menu.open || hidden;

  return (
    <header
      className={styles.navbar}
      data-scrolled={scrolled}
      inert={blocked}
      aria-hidden={blocked || undefined}
    >
      <div className={`${styles.navbarInner} ${layout.container}`}>
        <div className={styles.brandZone}>
          <Link href="/" className={styles.brand} aria-label="Beranda davidatha.my.id">
            <MonogramMark />
            <span className={styles.brandName} aria-hidden="true">
              David Atha
            </span>
          </Link>
        </div>
        <nav aria-label="Navigasi utama">
          <ul className={styles.navGroups}>
            {PUBLIC_NAV_GROUPS.map((group) =>
              group.items.some((item) => item.active && item.href) ? (
                <NavGroup key={group.id} group={group} pathname={pathname} />
              ) : (
                <SoonGroup key={group.id} label={group.label} />
              ),
            )}
          </ul>
        </nav>
        <div className={styles.controls}>
          <MotionToggle />
          <ThemeToggle />
          <StudioControlsTrigger buttonClassName={styles.iconButton} />
          <button
            id={menuTriggerId}
            type="button"
            className={`${styles.iconButton} ${styles.menuButton}`}
            aria-label="Buka menu"
            aria-expanded={menu.open}
            aria-controls="prototype-mobile-navigation"
            onClick={menu.openMenu}
          >
            <Menu />
          </button>
        </div>
      </div>
    </header>
  );
}

export function MobileMenuOverlay({ menu }: { menu: MobileMenuController }) {
  const pathname = usePathname() ?? "";
  const panelRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const [expanded, setExpanded] = useState<Record<string, boolean>>(() => ({ home: true }));

  useEffect(() => {
    if (!menu.open) return;
    closeButtonRef.current?.focus();
  }, [menu.open]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!menu.open) return;
    if (event.key === "Escape") {
      event.preventDefault();
      menu.closeMenu();
      return;
    }
    if (event.key !== "Tab") return;
    const focusable = panelRef.current?.querySelectorAll<HTMLElement>(
      "a[href], button:not([disabled])",
    );
    if (!focusable?.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const current = document.activeElement;
    const inside = panelRef.current?.contains(current) ?? false;
    if (event.shiftKey && (!inside || current === first)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (!inside || current === last)) {
      event.preventDefault();
      first.focus();
    }
  };

  if (!menu.open) return null;

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-label="Menu navigasi"
      className={`${styles.overlay} ${layout.scope}`}
      data-open="true"
      data-lenis-prevent
      onKeyDown={onKeyDown}
    >
      <div className={layout.container}>
        <div className={styles.overlayHeader}>
          <span className={styles.overlayIdentity}>
            <MonogramMark />
            <span>David Atha</span>
          </span>
          <button
            ref={closeButtonRef}
            type="button"
            className={styles.closeButton}
            onClick={() => menu.closeMenu()}
          >
            <X aria-hidden="true" />
            Tutup menu
          </button>
        </div>
        <nav id="prototype-mobile-navigation" aria-label="Navigasi utama mobile">
          <ul className={styles.overlayNav}>
            {PUBLIC_NAV_GROUPS.map((group) => {
              const items = activeItems(group);
              const isOpen = expanded[group.id] ?? false;
              const panelId = `prototype-mobile-group-${group.id}`;
              if (items.length === 0) {
                return (
                  <li key={group.id} className={styles.overlaySoon}>
                    <span>{group.label}</span>
                    <span className={layout.badge}>Segera</span>
                  </li>
                );
              }
              return (
                <li key={group.id}>
                  <button
                    type="button"
                    className={styles.overlayTrigger}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() =>
                      setExpanded((previous) => ({ ...previous, [group.id]: !isOpen }))
                    }
                  >
                    <span>{group.label}</span>
                    <ChevronDown
                      className={styles.chevron}
                      aria-hidden="true"
                      strokeWidth={1.75}
                      style={{ rotate: isOpen ? "180deg" : undefined }}
                    />
                  </button>
                  {isOpen ? (
                    <ul id={panelId} className={styles.overlayItems}>
                      {items.map((item) => {
                        const current = isNavItemActive(pathname, item);
                        return (
                          <li key={item.id}>
                            <Link
                              href={item.href}
                              className={styles.overlayItem}
                              aria-current={current ? "page" : undefined}
                              onClick={() => menu.closeMenu({ restoreFocus: false })}
                            >
                              <span className={styles.marker} aria-hidden="true" />
                              {item.label}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </div>
  );
}
