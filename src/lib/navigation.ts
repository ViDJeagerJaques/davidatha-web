export type NavItemPriority = "P0" | "P1" | "P2";

export type NavItem = {
  id: string;
  label: string;
  href: string | null;
  priority: NavItemPriority;
  active: boolean;
  matchPrefixes?: readonly string[];
};

export type NavGroup = {
  id: string;
  label: string;
  items: readonly NavItem[];
};

/**
 * Tujuh kelompok navigasi publik sesuai SITEMAP.md dan UI_UX.md §2.
 * Hanya route P0 yang sudah aktif memiliki href; fitur P1/P2 ditandai nonaktif (tanpa link palsu).
 * Academic Transcript (Private default) sengaja tidak ditampilkan di navigasi publik.
 */
export const PUBLIC_NAV_GROUPS: readonly NavGroup[] = [
  {
    id: "home",
    label: "Home",
    items: [
      { id: "route-001", label: "Home", href: "/", priority: "P0", active: true },
      { id: "route-002", label: "Now", href: "/now", priority: "P0", active: true },
    ],
  },
  {
    id: "profile",
    label: "Profile",
    items: [
      { id: "route-003", label: "About Me", href: "/profile", priority: "P0", active: true },
      { id: "route-004", label: "Social Links", href: "/profile#social", priority: "P0", active: true },
      { id: "route-005", label: "Certificates", href: "/profile#certificates", priority: "P0", active: true },
      { id: "route-006", label: "Curriculum Vitae", href: "/profile#cv", priority: "P0", active: true },
      { id: "route-007", label: "Contact", href: "/contact", priority: "P0", active: true },
    ],
  },
  {
    id: "portfolio",
    label: "Portfolio",
    items: [
      {
        id: "route-008",
        label: "Projects",
        href: "/portfolio/projects",
        priority: "P0",
        active: true,
        matchPrefixes: ["/portfolio/projects"],
      },
      { id: "route-009", label: "GitHub Activity", href: "/portfolio/github", priority: "P0", active: true },
    ],
  },
  {
    id: "campus",
    label: "Campus",
    items: [
      { id: "route-010", label: "College", href: null, priority: "P1", active: false },
      { id: "route-011", label: "Courses", href: null, priority: "P1", active: false },
      { id: "route-013", label: "Campus Activities", href: null, priority: "P1", active: false },
      { id: "route-014", label: "GPA Calculator", href: null, priority: "P1", active: false },
    ],
  },
  {
    id: "personal",
    label: "Personal",
    items: [
      { id: "route-015", label: "Personal Thoughts", href: null, priority: "P1", active: false },
      { id: "route-016", label: "Learning Tracker", href: null, priority: "P1", active: false },
      { id: "route-017", label: "Digital Library", href: null, priority: "P1", active: false },
      { id: "route-018", label: "Media Collection", href: null, priority: "P1", active: false },
      { id: "route-019", label: "Personal Gallery", href: null, priority: "P1", active: false },
      { id: "route-020", label: "Public Roadmap", href: null, priority: "P1", active: false },
    ],
  },
  {
    id: "website",
    label: "Website",
    items: [
      { id: "route-021", label: "About Website", href: null, priority: "P1", active: false },
      { id: "route-022", label: "Changelog", href: null, priority: "P1", active: false },
      { id: "route-023", label: "Benchmark", href: null, priority: "P1", active: false },
      { id: "route-024", label: "Technical Overview", href: null, priority: "P1", active: false },
      { id: "route-025", label: "Inspirations", href: null, priority: "P1", active: false },
      { id: "route-026", label: "Sitemap Graph", href: null, priority: "P1", active: false },
      { id: "route-027", label: "Website Statistics", href: null, priority: "P1", active: false },
      { id: "route-028", label: "Online Compiler", href: null, priority: "P2", active: false },
    ],
  },
  {
    id: "guestbook",
    label: "Guestbook",
    items: [
      { id: "route-029", label: "Guestbook", href: null, priority: "P1", active: false },
      { id: "route-030", label: "Feedback", href: null, priority: "P1", active: false },
    ],
  },
];

export function isNavItemActive(pathname: string, item: NavItem): boolean {
  if (!item.active || !item.href) return false;
  const baseHref = item.href.split("#")[0];
  if (baseHref === "/") {
    return pathname === "/";
  }
  if (item.href.includes("#")) {
    return false;
  }
  if (pathname === baseHref) return true;
  if (item.matchPrefixes?.some((prefix) => pathname.startsWith(`${prefix}/`))) {
    return true;
  }
  return false;
}

export function getActiveNavGroupId(pathname: string): string {
  for (const group of PUBLIC_NAV_GROUPS) {
    if (
      group.items.some((item) => {
        if (!item.active || !item.href) return false;
        const baseHref = item.href.split("#")[0];
        if (baseHref === "/") return pathname === "/";
        return pathname === baseHref || pathname.startsWith(`${baseHref}/`);
      })
    ) {
      return group.id;
    }
  }
  return "home";
}
