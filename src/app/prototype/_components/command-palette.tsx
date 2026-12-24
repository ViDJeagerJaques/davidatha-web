"use client";

import { ArrowUpRight, CornerDownLeft, Hash, Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type RefObject,
} from "react";
import { PUBLIC_NAV_GROUPS } from "@/lib/navigation";
import styles from "./command-palette.module.css";

type CommandItem = {
  id: string;
  label: string;
  group: "Di halaman ini" | "Halaman aktif";
  href: string;
  keywords: string;
  kind: "section" | "route";
};

const SECTION_COMMANDS: readonly CommandItem[] = [
  {
    id: "section-latest-activity",
    label: "Latest Activity",
    group: "Di halaman ini",
    href: "#latest-activity",
    keywords: "aktivitas terbaru now terkini update",
    kind: "section",
  },
  {
    id: "section-about-me",
    label: "About Me",
    group: "Di halaman ini",
    href: "#about-me",
    keywords: "tentang david profil bio perkenalan",
    kind: "section",
  },
  {
    id: "section-selected-projects",
    label: "Proyek Pilihan",
    group: "Di halaman ini",
    href: "#selected-projects",
    keywords: "project portfolio karya contoh",
    kind: "section",
  },
  {
    id: "section-contact",
    label: "Mari terhubung",
    group: "Di halaman ini",
    href: "#contact-section",
    keywords: "kontak hubungi email guestbook",
    kind: "section",
  },
];

const ROUTE_COMMANDS: readonly CommandItem[] = PUBLIC_NAV_GROUPS.flatMap((group) =>
  group.items.flatMap((item) => {
    if (!item.active || !item.href) return [];
    if (item.href.includes("#")) return [];
    return [
      {
        id: `route-${item.id}`,
        label: item.label,
        group: "Halaman aktif" as const,
        href: item.href,
        keywords: `${group.label} ${item.label} ${item.href}`.toLowerCase(),
        kind: "route" as const,
      },
    ];
  }),
);

const ALL_COMMANDS: readonly CommandItem[] = [...SECTION_COMMANDS, ...ROUTE_COMMANDS];

export function CommandTrigger({
  triggerRef,
  open,
  onOpen,
}: {
  triggerRef: RefObject<HTMLButtonElement | null>;
  open: boolean;
  onOpen: () => void;
}) {
  return (
    <button
      ref={triggerRef}
      type="button"
      className={styles.trigger}
      onClick={onOpen}
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-controls="prototype-command-palette"
    >
      <Search className={styles.triggerIcon} aria-hidden="true" />
      <span className={styles.triggerText}>Cari halaman atau ketik perintah...</span>
      <span className={styles.kbdGroup} aria-hidden="true">
        <kbd className={styles.kbd}>Ctrl</kbd>
        <kbd className={styles.kbd}>K</kbd>
      </span>
    </button>
  );
}

export function CommandPalette({
  open,
  onClose,
  reducedMotion,
  includeSections = true,
}: {
  open: boolean;
  onClose: () => void;
  reducedMotion: boolean;
  includeSections?: boolean;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const dialogId = "prototype-command-palette";
  const listboxId = useId();

  const availableCommands = useMemo(
    () => (includeSections ? ALL_COMMANDS : ROUTE_COMMANDS),
    [includeSections],
  );

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return availableCommands;
    return availableCommands.filter(
      (item) =>
        item.label.toLowerCase().includes(normalized) ||
        item.group.toLowerCase().includes(normalized) ||
        item.keywords.includes(normalized),
    );
  }, [query, availableCommands]);

  const safeActiveIndex = filtered.length === 0 ? -1 : Math.min(activeIndex, filtered.length - 1);
  const activeOptionId = safeActiveIndex >= 0 ? `${listboxId}-${filtered[safeActiveIndex].id}` : undefined;

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const { documentElement } = document;
    const previousOverflow = documentElement.style.overflow;
    documentElement.style.overflow = "hidden";
    return () => {
      documentElement.style.overflow = previousOverflow;
    };
  }, [open]);

  useEffect(() => {
    if (!open || !activeOptionId) return;
    document.getElementById(activeOptionId)?.scrollIntoView({ block: "nearest" });
  }, [open, activeOptionId]);

  const handleClose = () => {
    setQuery("");
    setActiveIndex(0);
    onClose();
  };

  const selectItem = (item: CommandItem) => {
    handleClose();
    if (item.kind === "section") {
      const target = document.getElementById(item.href.slice(1));
      if (target) {
        target.scrollIntoView({
          behavior: reducedMotion ? "auto" : "smooth",
          block: "start",
        });
      }
      return;
    }
    router.push(item.href);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      handleClose();
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (filtered.length > 0) {
        setActiveIndex((prev) => (prev + 1) % filtered.length);
      }
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (filtered.length > 0) {
        setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
      }
      return;
    }
    if (event.key === "Enter" && safeActiveIndex >= 0) {
      event.preventDefault();
      selectItem(filtered[safeActiveIndex]);
    }
  };

  const sectionItems = filtered.filter((item) => item.group === "Di halaman ini");
  const routeItems = filtered.filter((item) => item.group === "Halaman aktif");

  const renderGroup = (label: string, items: readonly CommandItem[]) => {
    if (items.length === 0) return null;
    return (
      <div className={styles.group}>
        <p className={styles.groupLabel}>{label}</p>
        {items.map((item) => {
          const index = filtered.indexOf(item);
          const selected = index === safeActiveIndex;
          return (
            <button
              key={item.id}
              id={`${listboxId}-${item.id}`}
              type="button"
              role="option"
              aria-selected={selected}
              data-selected={selected ? "true" : "false"}
              className={styles.option}
              onMouseEnter={() => setActiveIndex(index)}
              onClick={() => selectItem(item)}
            >
              <span className={styles.optionLead}>
                {item.kind === "section" ? (
                  <Hash className={styles.optionIcon} aria-hidden="true" />
                ) : (
                  <ArrowUpRight className={styles.optionIcon} aria-hidden="true" />
                )}
                <span className={styles.optionLabel}>{item.label}</span>
              </span>
              <span className={styles.optionMeta}>
                {selected ? (
                  <CornerDownLeft className={styles.enterIcon} aria-hidden="true" />
                ) : (
                  <span>{item.kind === "section" ? "Bagian" : item.href}</span>
                )}
              </span>
            </button>
          );
        })}
      </div>
    );
  };

  if (!open) return null;

  return (
    <div
      className={styles.backdrop}
      data-open="true"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) handleClose();
      }}
    >
      <div
        id={dialogId}
        role="dialog"
        aria-modal="true"
        aria-label="Palet perintah"
        className={styles.dialog}
        onKeyDown={onKeyDown}
      >
        <div className={styles.searchRow}>
          <Search className={styles.searchIcon} aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded={open}
            aria-controls={listboxId}
            aria-activedescendant={activeOptionId}
            aria-autocomplete="list"
            placeholder="Cari halaman atau bagian..."
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
            }}
            className={styles.input}
          />
          <button
            type="button"
            className={styles.closeBtn}
            onClick={handleClose}
            aria-label="Tutup pencarian"
          >
            <X aria-hidden="true" />
          </button>
        </div>
        <div
          ref={listRef}
          id={listboxId}
          role="listbox"
          aria-label="Tujuan aktif"
          className={styles.list}
        >
          {filtered.length === 0 ? (
            <p className={styles.empty}>Tidak ada tujuan yang cocok.</p>
          ) : (
            <>
              {renderGroup("Di halaman ini", sectionItems)}
              {renderGroup("Halaman aktif", routeItems)}
            </>
          )}
        </div>
        <div className={styles.footer}>
          <span>Panah untuk memilih</span>
          <span>Enter untuk membuka</span>
          <span>Esc untuk tutup</span>
        </div>
      </div>
    </div>
  );
}
