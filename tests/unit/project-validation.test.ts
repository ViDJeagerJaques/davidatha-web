import { describe, expect, it } from "vitest";
import {
  canPublishProject,
  normalizeOptionalHttpUrl,
  validateProjectDomainStatus,
  validateProjectPeriod,
  validateProjectTechnologies,
  validateRepositoryReferences,
} from "../../src/lib/project-validation";

describe("TASK-023 project domain validation", () => {
  it("enforces DEC-027 publish minimum (title, summary, contribution, and slug when non-private)", () => {
    expect(
      canPublishProject({
        title: "Portfolio Core",
        summary: "Ringkasan proyek",
        contribution: "Merancang arsitektur server",
        slug: "portfolio-core",
        destinationVisibility: "public",
      }),
    ).toBe(true);

    expect(
      canPublishProject({
        title: "Portfolio Core",
        summary: "",
        contribution: "Merancang arsitektur server",
        slug: "portfolio-core",
        destinationVisibility: "public",
      }),
    ).toBe(false);

    expect(
      canPublishProject({
        title: "Portfolio Core",
        summary: "Ringkasan proyek",
        contribution: "   ",
        slug: "portfolio-core",
        destinationVisibility: "public",
      }),
    ).toBe(false);

    expect(
      canPublishProject({
        title: "Portfolio Core",
        summary: "Ringkasan proyek",
        contribution: "Merancang arsitektur server",
        slug: null,
        destinationVisibility: "unlisted",
      }),
    ).toBe(false);

    expect(
      canPublishProject({
        title: "Portfolio Core",
        summary: "Ringkasan proyek",
        contribution: "Merancang arsitektur server",
        slug: null,
        destinationVisibility: "private",
      }),
    ).toBe(true);
  });

  it("validates project period dates and domain status", () => {
    expect(validateProjectPeriod("2026-01-01", "2026-06-01")).toEqual({
      ok: true,
      startedOn: "2026-01-01",
      completedOn: "2026-06-01",
    });
    expect(validateProjectPeriod("2026-06-01", "2026-01-01")).toEqual({ ok: false });
    expect(validateProjectPeriod("2026-02-30", null)).toEqual({ ok: false });

    expect(validateProjectDomainStatus("completed")).toEqual({ ok: true, value: "completed" });
    expect(validateProjectDomainStatus("unknown_status")).toEqual({ ok: false });
  });

  it("validates technologies and manual repository references while rejecting unsafe URLs", () => {
    expect(
      validateProjectTechnologies([
        { name: "TypeScript" },
        { name: "Next.js" },
      ]),
    ).toEqual({
      ok: true,
      items: [
        { name: "TypeScript", sortOrder: 0 },
        { name: "Next.js", sortOrder: 1 },
      ],
    });
    expect(
      validateProjectTechnologies([
        { name: "TypeScript" },
        { name: "typescript" },
      ]),
    ).toEqual({ ok: false });

    expect(
      validateRepositoryReferences([
        { url: "https://github.com/davidatha/web", label: "Repo utama", source: "manual" },
      ]),
    ).toEqual({
      ok: true,
      items: [
        { url: "https://github.com/davidatha/web", label: "Repo utama", source: "manual", sortOrder: 0 },
      ],
    });

    expect(
      validateRepositoryReferences([
        { url: "javascript:alert(1)", label: "XSS" },
      ]),
    ).toEqual({ ok: false });

    expect(normalizeOptionalHttpUrl("javascript:alert(1)")).toEqual({ ok: false });
    expect(normalizeOptionalHttpUrl("https://example.com/demo")).toEqual({
      ok: true,
      value: "https://example.com/demo",
    });
  });
});
