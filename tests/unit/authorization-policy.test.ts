import { describe, expect, it } from "vitest";
import type { AdminActor } from "../../src/lib/server/authorization";
import { verifySameOriginMutation } from "../../src/lib/server/authorization";
import {
  evaluateMediaAccess,
  evaluateProtectedContentAccess,
  evaluatePublicContentAccess,
  toAdminContentDto,
  toPublicContentDto,
  type AssetPolicyInput,
  type ContentPolicyNode,
} from "../../src/lib/server/content-policy";

const fullActor: AdminActor = {
  userId: "admin-1",
  email: "admin@example.invalid",
  sessionId: "session-1",
  secondFactorAt: new Date("2026-12-07T00:00:00Z"),
  fresh: true,
};

const verifiedAsset: AssetPolicyInput = {
  id: "asset-1",
  verified: true,
  distributionPermitted: true,
  status: "verified",
};

const unverifiedAsset: AssetPolicyInput = {
  id: "asset-2",
  verified: false,
  distributionPermitted: true,
  status: "staging",
};

const restrictedAsset: AssetPolicyInput = {
  id: "asset-3",
  verified: true,
  distributionPermitted: false,
  status: "verified",
};

describe("TASK-013 content visibility & authorization policy (ALG-010)", () => {
  it("allows FullAdmin protected read on Draft/Private/Archived and Trash only in trashContext (AZT-05, PVT-02)", () => {
    for (const status of ["draft", "scheduled", "published", "archived"] as const) {
      expect(evaluateProtectedContentAccess(fullActor, { kind: "project", publicationStatus: status })).toEqual({
        allowed: true,
      });
    }
    expect(evaluateProtectedContentAccess(fullActor, { kind: "project", publicationStatus: "trash" })).toEqual({
      allowed: false,
      reason: "TRASH_CONTEXT_REQUIRED",
    });
    expect(
      evaluateProtectedContentAccess(fullActor, { kind: "project", publicationStatus: "trash" }, { trashContext: true }),
    ).toEqual({ allowed: true });
    expect(evaluateProtectedContentAccess(null, { kind: "project", publicationStatus: "draft" })).toEqual({
      allowed: false,
      reason: "UNAUTHENTICATED",
    });
    expect(
      evaluateProtectedContentAccess(fullActor, { kind: "invalid_kind" as never, publicationStatus: "draft" }),
    ).toEqual({ allowed: false, reason: "FORBIDDEN" });
  });

  it("denies Draft, Scheduled, Archived, Trash, Private, and distributionHold on all public channels (PVT-01, ST-04)", () => {
    const channels = ["discovery", "direct", "rss", "sitemap", "search", "graph", "statistics"] as const;
    const blockedNodes: ContentPolicyNode[] = [
      { id: "1", kind: "project", publicationStatus: "draft", visibility: "public", distributionHold: false },
      { id: "2", kind: "project", publicationStatus: "scheduled", visibility: "public", distributionHold: false },
      { id: "3", kind: "project", publicationStatus: "archived", visibility: "public", distributionHold: false },
      { id: "4", kind: "project", publicationStatus: "trash", visibility: "public", distributionHold: false },
      { id: "5", kind: "project", publicationStatus: "published", visibility: "private", distributionHold: false },
      { id: "6", kind: "project", publicationStatus: "published", visibility: "public", distributionHold: true },
    ];
    for (const node of blockedNodes) {
      for (const channel of channels) {
        expect(evaluatePublicContentAccess(node, channel, { directContextValid: true })).toEqual({
          allowed: false,
          reason: "NOT_FOUND",
        });
      }
    }
  });

  it("allows Published Unlisted only on direct channel with valid context, never on discovery/search/rss (PVT-03)", () => {
    const unlisted: ContentPolicyNode = {
      id: "unlisted-1",
      kind: "project",
      publicationStatus: "published",
      visibility: "unlisted",
      distributionHold: false,
    };
    expect(evaluatePublicContentAccess(unlisted, "direct", { directContextValid: true })).toEqual({ allowed: true });
    expect(evaluatePublicContentAccess(unlisted, "direct", { directContextValid: false })).toEqual({
      allowed: false,
      reason: "NOT_FOUND",
    });
    for (const channel of ["discovery", "search", "rss", "sitemap", "graph", "statistics"] as const) {
      expect(evaluatePublicContentAccess(unlisted, channel)).toEqual({ allowed: false, reason: "NOT_FOUND" });
    }
  });

  it("enforces FAQ Public-only policy even on direct channel (AZT-10, PVT-04, ST-20)", () => {
    const unlistedFaq: ContentPolicyNode = {
      id: "faq-1",
      kind: "faq_item",
      publicationStatus: "published",
      visibility: "unlisted",
      distributionHold: false,
    };
    expect(evaluatePublicContentAccess(unlistedFaq, "direct", { directContextValid: true })).toEqual({
      allowed: false,
      reason: "NOT_FOUND",
    });
    expect(
      evaluatePublicContentAccess({ ...unlistedFaq, visibility: "public" }, "direct", { directContextValid: true }),
    ).toEqual({ allowed: true });
  });

  it("enforces parent permissions and fails closed on cyclic parent references", () => {
    const privateParent: ContentPolicyNode = {
      id: "parent-1",
      kind: "course_syllabus",
      publicationStatus: "published",
      visibility: "private",
      distributionHold: false,
    };
    const child: ContentPolicyNode = {
      id: "child-1",
      kind: "course_material",
      publicationStatus: "published",
      visibility: "public",
      distributionHold: false,
      parent: privateParent,
    };
    expect(evaluatePublicContentAccess(child, "direct", { directContextValid: true })).toEqual({
      allowed: false,
      reason: "NOT_FOUND",
    });

    const cycleA: ContentPolicyNode = {
      id: "cycle-a",
      kind: "project",
      publicationStatus: "published",
      visibility: "public",
      distributionHold: false,
    };
    const cycleB: ContentPolicyNode = {
      id: "cycle-b",
      kind: "project",
      publicationStatus: "published",
      visibility: "public",
      distributionHold: false,
      parent: cycleA,
    };
    cycleA.parent = cycleB;
    expect(evaluatePublicContentAccess(cycleA, "direct", { directContextValid: true })).toEqual({
      allowed: false,
      reason: "NOT_FOUND",
    });
  });

  it("enforces media verification, distribution permission, and content association (AZT-09, PVT-05, PVT-12)", () => {
    const publicContent: ContentPolicyNode = {
      id: "c-1",
      kind: "project",
      publicationStatus: "published",
      visibility: "public",
      distributionHold: false,
      assets: [verifiedAsset, unverifiedAsset, restrictedAsset],
    };
    const draftContent: ContentPolicyNode = {
      ...publicContent,
      id: "c-2",
      publicationStatus: "draft",
    };

    expect(evaluateMediaAccess({ mode: "public", asset: verifiedAsset, content: publicContent, directContextValid: true })).toEqual({
      allowed: true,
    });
    expect(evaluateMediaAccess({ mode: "public", asset: unverifiedAsset, content: publicContent, directContextValid: true })).toEqual({
      allowed: false,
      reason: "NOT_FOUND",
    });
    expect(evaluateMediaAccess({ mode: "public", asset: restrictedAsset, content: publicContent, directContextValid: true })).toEqual({
      allowed: false,
      reason: "NOT_FOUND",
    });
    expect(
      evaluateMediaAccess({
        mode: "public",
        asset: { ...verifiedAsset, id: "unlinked" },
        content: publicContent,
        directContextValid: true,
      }),
    ).toEqual({ allowed: false, reason: "NOT_FOUND" });
    expect(evaluateMediaAccess({ mode: "public", asset: verifiedAsset, content: draftContent, directContextValid: true })).toEqual({
      allowed: false,
      reason: "NOT_FOUND",
    });
    expect(evaluateMediaAccess({ mode: "admin", actor: fullActor, asset: unverifiedAsset, content: draftContent })).toEqual({
      allowed: true,
    });
  });

  it("strips internal and secret attributes in DTO allowlists (ST-11)", () => {
    const source = {
      id: "p-1",
      kind: "project" as const,
      slug: "demo-project",
      title: "Demo",
      summary: "Summary",
      body: "Body",
      publicationStatus: "published" as const,
      visibility: "public" as const,
      distributionHold: false,
      lockVersion: 3,
      objectKey: "private/r2/secret.pdf",
      senderEmail: "visitor@example.invalid",
      internalNotes: "admin note",
      passwordHash: "scrypt:secret",
      totpSecret: "JBSWY3DPEHPK3PXP",
      recoveryCodes: ["AAAA-BBBB"],
    };

    const pub = toPublicContentDto(source);
    expect(Object.keys(pub).sort()).toEqual([
      "body",
      "id",
      "kind",
      "publishedAt",
      "slug",
      "summary",
      "title",
      "updatedAt",
    ]);

    const admin = toAdminContentDto(source);
    expect(admin).not.toHaveProperty("objectKey");
    expect(admin).not.toHaveProperty("passwordHash");
    expect(admin).not.toHaveProperty("totpSecret");
    expect(admin).not.toHaveProperty("recoveryCodes");
    expect(admin).not.toHaveProperty("senderEmail");
  });

  it("rejects cross-origin or non-POST mutations (AZT-08, ST-07)", () => {
    const origin = "http://127.0.0.1:3105";
    const crossOrigin = new Request(`${origin}/api/admin/settings`, {
      method: "POST",
      headers: { origin: "https://evil.invalid" },
    });
    expect(verifySameOriginMutation(crossOrigin, origin)).toEqual({
      ok: false,
      code: "INVALID_ORIGIN",
      status: 403,
    });

    const getMutation = new Request(`${origin}/api/admin/settings`, {
      method: "GET",
      headers: { origin },
    });
    expect(verifySameOriginMutation(getMutation, origin)).toEqual({
      ok: false,
      code: "INVALID_ORIGIN",
      status: 403,
    });

    const validPost = new Request(`${origin}/api/admin/settings`, {
      method: "POST",
      headers: { origin },
    });
    expect(verifySameOriginMutation(validPost, origin)).toBeNull();
  });
});
