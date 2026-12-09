import { describe, expect, it } from "vitest";
import {
  isSafeContactValue,
  isSafeHttpUrl,
  validateCertificates,
  validateContactMethods,
  validateSocialLinks,
} from "../../src/lib/profile-validation";

describe("TASK-022 profile, social, certificate, and contact validation", () => {
  it("accepts safe http(s) social URLs and rejects dangerous protocols", () => {
    expect(isSafeHttpUrl("https://github.com/ViDJeagerJaques")).toBe(true);
    expect(isSafeHttpUrl("http://localhost:3000/about")).toBe(true);
    expect(isSafeHttpUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeHttpUrl("data:text/html,<script>")).toBe(false);
    expect(isSafeHttpUrl("vbscript:msgbox(1)")).toBe(false);
    expect(isSafeHttpUrl("/relative-only")).toBe(false);

    expect(
      validateSocialLinks([{ platform: "GitHub", label: "ViDJeagerJaques", url: "https://github.com/ViDJeagerJaques" }]).ok,
    ).toBe(true);
    expect(
      validateSocialLinks([{ platform: "X", label: "bad", url: "javascript:alert(1)" }]),
    ).toEqual({ ok: false });
  });

  it("validates certificates and contact methods strictly", () => {
    expect(
      validateCertificates([
        {
          title: "Cloud Practitioner",
          issuer: "Provider",
          issuedDate: "2026-12",
          credentialUrl: "https://example.com/cert/1",
          evidenceId: "11111111-1111-4111-8111-111111111111",
        },
      ]).ok,
    ).toBe(true);
    expect(
      validateCertificates([{ title: "Bad", issuer: "Org", credentialUrl: "javascript:alert(1)" }]),
    ).toEqual({ ok: false });

    expect(isSafeContactValue("email", "contact@example.com")).toBe(true);
    expect(isSafeContactValue("email", "not-an-email")).toBe(false);
    expect(isSafeContactValue("other", "javascript:alert(1)")).toBe(false);

    const contacts = validateContactMethods([
      { methodType: "email", label: "Email Publik", value: "hello@example.com", publicAllowed: true },
      { methodType: "other", label: "Alamat Rumah", value: "Jl. Privat No. 1", publicAllowed: false },
    ]);
    expect(contacts.ok).toBe(true);
  });
});
