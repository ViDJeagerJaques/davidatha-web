import { describe, expect, it } from "vitest";
import { getActiveNavGroupId, isNavItemActive, PUBLIC_NAV_GROUPS } from "../../src/lib/navigation";

describe("TASK-024 public navigation catalog", () => {
  it("defines the exact seven SITEMAP groups without Academic Transcript or fake P1/P2 links", () => {
    expect(PUBLIC_NAV_GROUPS.map((g) => g.label)).toEqual([
      "Home",
      "Profile",
      "Portfolio",
      "Campus",
      "Personal",
      "Website",
      "Guestbook",
    ]);

    const allItems = PUBLIC_NAV_GROUPS.flatMap((g) => g.items);
    expect(allItems.some((item) => item.label.toLowerCase().includes("transcript"))).toBe(false);

    for (const item of allItems) {
      if (item.priority === "P0") {
        expect(item.active).toBe(true);
        expect(item.href).toMatch(/^\//);
      } else {
        expect(item.active).toBe(false);
        expect(item.href).toBeNull();
      }
    }
  });

  it("resolves active navigation items and groups accurately", () => {
    const homeItem = PUBLIC_NAV_GROUPS[0]!.items[0]!;
    const projectsItem = PUBLIC_NAV_GROUPS[2]!.items[0]!;

    expect(isNavItemActive("/", homeItem)).toBe(true);
    expect(isNavItemActive("/profile", homeItem)).toBe(false);
    expect(isNavItemActive("/portfolio/projects", projectsItem)).toBe(true);
    expect(isNavItemActive("/portfolio/projects/my-slug", projectsItem)).toBe(true);

    expect(getActiveNavGroupId("/")).toBe("home");
    expect(getActiveNavGroupId("/now")).toBe("home");
    expect(getActiveNavGroupId("/profile")).toBe("profile");
    expect(getActiveNavGroupId("/contact")).toBe("profile");
    expect(getActiveNavGroupId("/portfolio/projects")).toBe("portfolio");
    expect(getActiveNavGroupId("/portfolio/github")).toBe("portfolio");
  });
});
