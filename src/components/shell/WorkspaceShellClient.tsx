"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { AmbientBackgroundCanvas } from "@/app/prototype/_components/halftone-canvas";
import {
  currentLogoMotion,
  serverLogoMotion,
  subscribeLogoMotion,
} from "@/app/logo-motion-preference";
import { ThemeSwitcher } from "@/app/theme-switcher";
import { getActiveNavGroupId, isNavItemActive, PUBLIC_NAV_GROUPS } from "@/lib/navigation";
import type { PublicSocialLinkDto } from "@/lib/server/profile-service";
import { LogoMotionControl } from "./LogoMotionControl";
import logoStyles from "./logo-motion.module.css";
import { MonogramMark } from "./MonogramMark";

function NavigationGroups({
  pathname,
  activeGroupId,
  expandedGroups,
  onToggleGroup,
  onNavigate,
  idPrefix,
}: {
  pathname: string;
  activeGroupId: string;
  expandedGroups: Record<string, boolean>;
  onToggleGroup: (groupId: string) => void;
  onNavigate?: () => void;
  idPrefix: string;
}) {
  return (
    <ul className="space-y-3">
      {PUBLIC_NAV_GROUPS.map((group) => {
        const isOpen = expandedGroups[group.id] ?? group.id === activeGroupId;
        const panelId = `${idPrefix}-group-${group.id}`;
        return (
          <li key={group.id} className="border-b border-border-subtle pb-2 last:border-b-0">
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => onToggleGroup(group.id)}
              className="flex w-full items-center justify-between rounded px-2 py-1.5 text-left text-sm font-semibold text-text hover:bg-hover-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              <span>{group.label}</span>
              <span aria-hidden="true" className="font-mono text-xs text-text-muted">
                {isOpen ? "−" : "+"}
              </span>
            </button>
            {isOpen ? (
              <ul id={panelId} className="mt-1 space-y-1 pl-2">
                {group.items.map((item) => {
                  const active = isNavItemActive(pathname, item);
                  if (!item.active || !item.href) {
                    return (
                      <li key={item.id}>
                        <span
                          aria-disabled="true"
                          className="flex items-center justify-between rounded px-2 py-1.5 text-xs text-disabled-fg"
                        >
                          <span>{item.label}</span>
                          <span className="rounded border border-border-subtle bg-disabled-bg px-1.5 py-0.5 font-mono text-[10px]">
                            {item.priority}
                          </span>
                        </span>
                      </li>
                    );
                  }
                  return (
                    <li key={item.id}>
                      <Link
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        onClick={onNavigate}
                        className={`flex items-center justify-between rounded px-2 py-1.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus ${
                          active
                            ? "bg-selected-bg font-medium text-selected-fg"
                            : "text-text hover:bg-hover-bg"
                        }`}
                      >
                        <span>{item.label}</span>
                        {active ? (
                          <span aria-hidden="true" className="text-xs font-mono">
                            •
                          </span>
                        ) : null}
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
  );
}

const subscribeReady = () => () => {};
const clientReady = () => true;
const serverReady = () => false;

function subscribeVisibility(onChange: () => void) {
  document.addEventListener("visibilitychange", onChange);
  return () => document.removeEventListener("visibilitychange", onChange);
}
const clientHidden = () => document.hidden;
const serverHidden = () => false;

function subscribeReducedMotion(onChange: () => void) {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => {};
  }
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}
const clientReducedMotion = () =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const serverReducedMotion = () => false;

export function WorkspaceShellClient({
  socialLinks,
  children,
}: {
  socialLinks: PublicSocialLinkDto[];
  children: ReactNode;
}) {
  const pathname = usePathname() || "/";
  const activeGroupId = getActiveNavGroupId(pathname);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>(() => ({
    home: true,
    profile: true,
    portfolio: true,
  }));
  const [logoFocused, setLogoFocused] = useState(false);
  const [logoInViewport, setLogoInViewport] = useState(true);
  const mobileToggleRef = useRef<HTMLButtonElement | null>(null);
  const logoLinkRef = useRef<HTMLAnchorElement | null>(null);

  const ready = useSyncExternalStore(subscribeReady, clientReady, serverReady);
  const logoMotionPref = useSyncExternalStore(subscribeLogoMotion, currentLogoMotion, serverLogoMotion);
  const tabHidden = useSyncExternalStore(subscribeVisibility, clientHidden, serverHidden);
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, clientReducedMotion, serverReducedMotion);

  const isStaticContext = pathname.startsWith("/admin");
  const motionActive =
    ready &&
    !isStaticContext &&
    !reducedMotion &&
    logoMotionPref === "active" &&
    !logoFocused &&
    !tabHidden &&
    logoInViewport;
  const motionState = isStaticContext || reducedMotion ? "static" : motionActive ? "active" : "paused";

  useEffect(() => {
    const el = logoLinkRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setLogoInViewport(entry.isIntersecting);
      },
      { threshold: 0.1 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMobileOpen(false);
        mobileToggleRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  function toggleGroup(groupId: string) {
    setExpandedGroups((prev) => ({
      ...prev,
      [groupId]: !(prev[groupId] ?? groupId === activeGroupId),
    }));
  }

  return (
    <div className={`relative isolate flex min-h-dvh flex-col text-text${isStaticContext ? " bg-canvas" : ""}`}>
      {isStaticContext ? null : <AmbientBackgroundCanvas />}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-raised focus:px-3 focus:py-2 focus:text-sm focus:text-link focus:outline-2 focus:outline-focus"
      >
        Lewati ke konten utama
      </a>

      <header className="relative z-10 border-b border-border-subtle bg-surface/85 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              ref={mobileToggleRef}
              type="button"
              aria-expanded={mobileOpen}
              aria-controls="mobile-primary-navigation"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex min-h-11 items-center rounded border border-border-control bg-raised px-3 text-sm font-medium text-text hover:bg-hover-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus lg:hidden"
            >
              Menu
            </button>
            <Link
              ref={logoLinkRef}
              href="/"
              aria-label="Beranda davidatha.my.id"
              onFocus={() => setLogoFocused(true)}
              onBlur={() => setLogoFocused(false)}
              className="inline-flex min-h-11 min-w-11 items-center gap-2 rounded px-2 py-1 text-link hover:bg-hover-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center">
                <span
                  data-logo-motion={motionState}
                  className={`${logoStyles.visualLayer} ${motionActive ? logoStyles.rotating : ""}`}
                >
                  <MonogramMark className="h-6 w-6 lg:h-7 lg:w-7" />
                </span>
              </span>
              <span className="type-functional text-sm font-semibold text-text">
                davidatha.my.id
              </span>
            </Link>
          </div>

          <div className="flex min-w-0 flex-wrap items-center gap-3">
            <ThemeSwitcher />
            <LogoMotionControl />
          </div>
        </div>

        {mobileOpen ? (
          <nav
            id="mobile-primary-navigation"
            aria-label="Navigasi utama mobile"
            className="border-t border-border-subtle bg-surface px-4 py-4 lg:hidden"
          >
            <NavigationGroups
              pathname={pathname}
              activeGroupId={activeGroupId}
              expandedGroups={expandedGroups}
              onToggleGroup={toggleGroup}
              onNavigate={() => setMobileOpen(false)}
              idPrefix="mobile"
            />
          </nav>
        ) : null}
      </header>

      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1">
        <aside className="hidden w-64 shrink-0 border-r border-border-subtle bg-surface/85 px-4 py-6 backdrop-blur-sm lg:block">
          <nav aria-label="Navigasi utama">
            <NavigationGroups
              pathname={pathname}
              activeGroupId={activeGroupId}
              expandedGroups={expandedGroups}
              onToggleGroup={toggleGroup}
              idPrefix="desktop"
            />
          </nav>
        </aside>

        <main
          id="main-content"
          tabIndex={-1}
          className="min-w-0 flex-1 px-4 py-8 focus:outline-none sm:px-8 sm:py-10"
        >
          {children}
        </main>
      </div>

      <footer className="relative z-10 border-t border-border-subtle bg-surface/85 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 text-xs text-text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>Personal Digital Ecosystem · davidatha.my.id</p>
          {socialLinks.length > 0 ? (
            <ul className="flex flex-wrap gap-4">
              {socialLinks.map((link) => (
                <li key={link.id}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-link underline underline-offset-4"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p>Tautan sosial publik belum tersedia.</p>
          )}
        </div>
      </footer>
    </div>
  );
}
