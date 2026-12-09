import "server-only";
import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import {
  contentItems,
  contentMedia,
  mediaAssets,
  nowActivities,
  profileCertificates,
  profileContactMethods,
  profiles,
  profileSocialLinks,
  websiteSettings,
} from "../../db/schema.ts";
import {
  validateCertificates,
  validateContactMethods,
  validateSocialLinks,
} from "../profile-validation.ts";
import {
  extractMediaAssetIds,
  parseStoredRichTextResult,
  validateRichTextInput,
} from "../rich-text.ts";
import { recordSecurityAudit } from "./audit-log.ts";
import type { AuthConfig } from "./auth-policy.ts";
import { runCmsMutation } from "./cms-idempotency.ts";
import {
  authorizeCmsMutation,
  CmsFailure,
  isCmsId,
  isInputRecord,
  isWritableVersion,
  mapCmsFailure,
  validateEmbeddedMedia,
  type CmsSaveResult,
  type CmsTransaction,
} from "./cms-draft.ts";
import {
  evaluatePublicContentAccess,
  VISIBILITIES,
  type AccessChannel,
  type PublicationStatus,
  type Visibility,
} from "./content-policy.ts";

export type PublicSocialLinkDto = {
  id: string;
  platform: string;
  label: string;
  url: string;
};

export type PublicCertificateDto = {
  id: string;
  title: string;
  issuer: string;
  issuedDate: string | null;
  credentialUrl: string | null;
  evidenceUrl: string | null;
};

export type PublicContactMethodDto = {
  id: string;
  methodType: string;
  label: string;
  value: string;
};

export type PublicProfileDto = {
  id: string;
  headline: string | null;
  bio: string | null;
  body: string | null;
  photoUrl: string | null;
  cvUrl: string | null;
  publishedAt: string | null;
  updatedAt: string;
  socialLinks: PublicSocialLinkDto[];
  certificates: PublicCertificateDto[];
  contacts: PublicContactMethodDto[];
};

export type PublicNowDto = {
  id: string;
  periodLabel: string | null;
  activitySummary: string | null;
  body: string | null;
  publishedAt: string | null;
  updatedAt: string;
};

const visibilityRank: Record<Visibility, number> = { private: 0, unlisted: 1, public: 2 };
const transitions: Record<string, Partial<Record<PublicationStatus, PublicationStatus>>> = {
  publish: { draft: "published" },
  archive: { published: "archived" },
  reopen: { archived: "draft" },
  trash: { draft: "trash", published: "trash", archived: "trash", scheduled: "trash" },
  restore: { trash: "draft" },
};

function isVisibility(value: unknown): value is Visibility {
  return typeof value === "string" && (VISIBILITIES as readonly string[]).includes(value);
}

async function resolveAuthoritativeDistributionHold(db: NodePgDatabase): Promise<boolean> {
  try {
    const [row] = await db
      .select({ value: websiteSettings.value })
      .from(websiteSettings)
      .where(eq(websiteSettings.settingKey, "distribution_hold"))
      .limit(1);
    const active = row?.value?.active;
    return typeof active === "boolean" ? active : true;
  } catch {
    return true;
  }
}

async function validateProfileMediaIds(
  tx: CmsTransaction,
  assetIds: string[],
  targetVisibility: Visibility,
) {
  const unique = [...new Set(assetIds.filter((id) => Boolean(id)))];
  if (unique.length === 0) return;
  const rows = await tx
    .select({
      id: mediaAssets.id,
      verificationStatus: mediaAssets.verificationStatus,
      distributionAllowed: mediaAssets.distributionAllowed,
      visibility: mediaAssets.visibility,
    })
    .from(mediaAssets)
    .where(inArray(mediaAssets.id, unique))
    .for("share");

  if (
    rows.length !== unique.length ||
    rows.some(
      (row) =>
        row.verificationStatus !== "verified" ||
        !row.distributionAllowed ||
        (targetVisibility !== "private" && row.visibility === "private"),
    )
  ) {
    throw new CmsFailure("INVALID_INPUT");
  }
}

async function syncProfileContentMedia(
  tx: CmsTransaction,
  profileId: string,
  photoId: string | null,
  attachmentIds: string[],
) {
  await tx.delete(contentMedia).where(eq(contentMedia.contentId, profileId));
  const pairs: Array<ReturnType<typeof sql>> = [];
  if (photoId) {
    pairs.push(sql`(${profileId}, ${photoId}, ${"avatar"}, ${0})`);
  }
  const uniqueAttachments = [...new Set(attachmentIds)];
  uniqueAttachments.forEach((mediaId, idx) => {
    pairs.push(sql`(${profileId}, ${mediaId}, ${"attachment"}, ${idx})`);
  });
  if (pairs.length > 0) {
    await tx.execute(
      sql`insert into ${contentMedia} (content_id, media_id, purpose, sort_order) values ${sql.join(pairs, sql`, `)} on conflict (content_id, media_id, purpose) do nothing`,
    );
  }
}

export async function getAdminProfileAndNow(db: NodePgDatabase) {
  const [profileRow] = await db
    .select({
      id: contentItems.id,
      slug: contentItems.slug,
      title: contentItems.title,
      body: contentItems.body,
      publicationStatus: contentItems.publicationStatus,
      visibility: contentItems.visibility,
      lockVersion: contentItems.lockVersion,
      publishedAt: contentItems.publishedAt,
      updatedAt: contentItems.updatedAt,
      headline: profiles.headline,
      bio: profiles.bio,
      photoId: profiles.photoId,
      cvMediaId: profiles.cvMediaId,
    })
    .from(contentItems)
    .innerJoin(profiles, eq(profiles.id, contentItems.id))
    .where(eq(contentItems.kind, "profile"))
    .orderBy(desc(contentItems.updatedAt))
    .limit(1);

  const socialLinks = profileRow
    ? await db
        .select({
          id: profileSocialLinks.id,
          platform: profileSocialLinks.platform,
          label: profileSocialLinks.label,
          url: profileSocialLinks.url,
          sortOrder: profileSocialLinks.sortOrder,
        })
        .from(profileSocialLinks)
        .where(eq(profileSocialLinks.profileId, profileRow.id))
        .orderBy(asc(profileSocialLinks.sortOrder))
    : [];

  const certificates = profileRow
    ? await db
        .select({
          id: profileCertificates.id,
          title: profileCertificates.title,
          issuer: profileCertificates.issuer,
          issuedDate: profileCertificates.issuedDate,
          credentialUrl: profileCertificates.credentialUrl,
          evidenceId: profileCertificates.evidenceId,
          sortOrder: profileCertificates.sortOrder,
        })
        .from(profileCertificates)
        .where(eq(profileCertificates.profileId, profileRow.id))
        .orderBy(asc(profileCertificates.sortOrder))
    : [];

  const contacts = profileRow
    ? await db
        .select({
          id: profileContactMethods.id,
          methodType: profileContactMethods.methodType,
          label: profileContactMethods.label,
          value: profileContactMethods.value,
          publicAllowed: profileContactMethods.publicAllowed,
          sortOrder: profileContactMethods.sortOrder,
        })
        .from(profileContactMethods)
        .where(eq(profileContactMethods.profileId, profileRow.id))
        .orderBy(asc(profileContactMethods.sortOrder))
    : [];

  const [nowRow] = await db
    .select({
      id: contentItems.id,
      slug: contentItems.slug,
      title: contentItems.title,
      body: contentItems.body,
      publicationStatus: contentItems.publicationStatus,
      visibility: contentItems.visibility,
      lockVersion: contentItems.lockVersion,
      publishedAt: contentItems.publishedAt,
      updatedAt: contentItems.updatedAt,
      periodLabel: nowActivities.periodLabel,
      activitySummary: nowActivities.activitySummary,
    })
    .from(contentItems)
    .innerJoin(nowActivities, eq(nowActivities.id, contentItems.id))
    .where(eq(contentItems.kind, "now_activity"))
    .orderBy(desc(contentItems.updatedAt))
    .limit(1);

  return {
    profile: profileRow
      ? {
          ...profileRow,
          publishedAt: profileRow.publishedAt ? profileRow.publishedAt.toISOString() : null,
          updatedAt: profileRow.updatedAt.toISOString(),
          socialLinks,
          certificates,
          contacts,
        }
      : null,
    nowActivity: nowRow
      ? {
          ...nowRow,
          publishedAt: nowRow.publishedAt ? nowRow.publishedAt.toISOString() : null,
          updatedAt: nowRow.updatedAt.toISOString(),
        }
      : null,
  };
}

export async function saveProfileDraft(
  request: Request,
  db: NodePgDatabase,
  config: AuthConfig,
  input: unknown,
): Promise<CmsSaveResult> {
  const auth = await authorizeCmsMutation(request, db, config);
  if (!auth.ok) return { ok: false, code: auth.code };
  if (!isInputRecord(input)) return { ok: false, code: "INVALID_INPUT" };

  const { id, lockVersion, idempotencyKey } = input;
  const isCreate = id === undefined || id === null;
  if (!isCreate && (!isCmsId(id) || !isWritableVersion(lockVersion))) {
    return { ok: false, code: "INVALID_INPUT" };
  }
  const numericLockVersion = isCreate ? 0 : (lockVersion as number);

  const headline = typeof input.headline === "string" ? input.headline.trim() || null : input.headline === null ? null : undefined;
  const bio = typeof input.bio === "string" ? input.bio.trim() || null : input.bio === null ? null : undefined;
  const photoId = input.photoId === null || input.photoId === undefined ? null : isCmsId(input.photoId) ? input.photoId : "INVALID";
  const cvMediaId = input.cvMediaId === null || input.cvMediaId === undefined ? null : isCmsId(input.cvMediaId) ? input.cvMediaId : "INVALID";
  if (photoId === "INVALID" || cvMediaId === "INVALID") {
    return { ok: false, code: "INVALID_INPUT" };
  }

  let bodySerialized: string | null | undefined;
  if (Object.hasOwn(input, "body")) {
    const validatedBody = validateRichTextInput(input.body);
    if (!validatedBody.ok) return { ok: false, code: "INVALID_INPUT" };
    bodySerialized = validatedBody.serialized;
  }

  const socialCheck = validateSocialLinks(input.socialLinks ?? []);
  const certCheck = validateCertificates(input.certificates ?? []);
  const contactCheck = validateContactMethods(input.contacts ?? []);
  if (!socialCheck.ok || !certCheck.ok || !contactCheck.ok) {
    return { ok: false, code: "INVALID_INPUT" };
  }

  try {
    const result = await runCmsMutation(
      db,
      {
        operation: isCreate ? "draft.create" : "draft.update",
        key: idempotencyKey,
        actorRef: auth.actor.userId,
        input: {
          kind: "profile",
          id: isCreate ? null : id,
          lockVersion: numericLockVersion,
          headline: headline ?? null,
          bio: bio ?? null,
          ...(bodySerialized !== undefined ? { body: bodySerialized } : {}),
          photoId,
          cvMediaId,
          socialLinks: socialCheck.items,
          certificates: certCheck.items,
          contacts: contactCheck.items,
        },
      },
      async (tx) => {
        let targetId: string;
        let nextLockVersion: number;
        let targetVisibility: Visibility = "private";
        let effectiveBody: string | null | undefined = bodySerialized;

        if (isCreate) {
          const [existingProfile] = await tx
            .select({ id: profiles.id })
            .from(profiles)
            .limit(1);
          if (existingProfile) {
            throw new CmsFailure("CONFLICT");
          }
          const { rows: [created] } = await tx.execute<{ id: string; lockVersion: number }>(sql`
            insert into ${contentItems} (kind, title, slug, body)
            values (${"profile"}, ${headline ?? "Profil Pemilik"}, ${"profile"}, ${bodySerialized ?? null})
            returning id, lock_version as "lockVersion"
          `);
          await tx.insert(profiles).values({
            id: created.id,
            headline: headline ?? null,
            bio: bio ?? null,
            photoId,
            cvMediaId,
          });
          targetId = created.id;
          nextLockVersion = created.lockVersion;
        } else {
          const scope = and(
            eq(contentItems.id, id as string),
            eq(contentItems.kind, "profile"),
            eq(contentItems.publicationStatus, "draft"),
          );
          const [prior] = await tx
            .select({ body: contentItems.body, visibility: contentItems.visibility })
            .from(contentItems)
            .where(scope)
            .for("update");
          if (!prior) {
            const [anyRow] = await tx.select({ id: contentItems.id }).from(contentItems).where(eq(contentItems.id, id as string));
            throw new CmsFailure(anyRow ? "CONFLICT" : "NOT_FOUND");
          }
          targetVisibility = prior.visibility;
          if (effectiveBody === undefined) effectiveBody = prior.body;

          const [updated] = await tx
            .update(contentItems)
            .set({
              ...(headline !== undefined ? { title: headline ?? "Profil Pemilik" } : {}),
              ...(bodySerialized !== undefined ? { body: bodySerialized } : {}),
              updatedAt: sql`now()`,
              lockVersion: sql`${contentItems.lockVersion} + 1`,
            })
            .where(and(scope, eq(contentItems.lockVersion, lockVersion as number)))
            .returning({ id: contentItems.id, lockVersion: contentItems.lockVersion });
          if (!updated) throw new CmsFailure("CONFLICT");

          await tx
            .update(profiles)
            .set({
              ...(headline !== undefined ? { headline } : {}),
              ...(bio !== undefined ? { bio } : {}),
              photoId,
              cvMediaId,
            })
            .where(eq(profiles.id, updated.id));

          targetId = updated.id;
          nextLockVersion = updated.lockVersion;
        }

        const certEvidenceIds = certCheck.items.map((c) => c.evidenceId).filter((v): v is string => Boolean(v));
        const bodyParsed = parseStoredRichTextResult(effectiveBody);
        const bodyAssetIds = bodyParsed.ok ? extractMediaAssetIds(bodyParsed.doc) : [];
        const nonPhotoMediaIds = [...certEvidenceIds, ...bodyAssetIds, ...(cvMediaId ? [cvMediaId] : [])];
        await validateProfileMediaIds(tx, [...nonPhotoMediaIds, ...(photoId ? [photoId] : [])], targetVisibility);

        await tx.delete(profileSocialLinks).where(eq(profileSocialLinks.profileId, targetId));
        if (socialCheck.items.length > 0) {
          const socialPairs = socialCheck.items.map(
            (s) => sql`(${targetId}, ${s.platform}, ${s.label}, ${s.url}, ${s.sortOrder})`,
          );
          await tx.execute(
            sql`insert into ${profileSocialLinks} (profile_id, platform, label, url, sort_order) values ${sql.join(socialPairs, sql`, `)}`,
          );
        }

        await tx.delete(profileCertificates).where(eq(profileCertificates.profileId, targetId));
        if (certCheck.items.length > 0) {
          const certPairs = certCheck.items.map(
            (c) => sql`(${targetId}, ${c.title}, ${c.issuer}, ${c.issuedDate}, ${c.credentialUrl}, ${c.evidenceId}, ${c.sortOrder})`,
          );
          await tx.execute(
            sql`insert into ${profileCertificates} (profile_id, title, issuer, issued_date, credential_url, evidence_id, sort_order) values ${sql.join(certPairs, sql`, `)}`,
          );
        }

        await tx.delete(profileContactMethods).where(eq(profileContactMethods.profileId, targetId));
        if (contactCheck.items.length > 0) {
          const contactPairs = contactCheck.items.map(
            (c) => sql`(${targetId}, ${c.methodType}, ${c.label}, ${c.value}, ${c.publicAllowed}, ${c.sortOrder})`,
          );
          await tx.execute(
            sql`insert into ${profileContactMethods} (profile_id, method_type, label, value, public_allowed, sort_order) values ${sql.join(contactPairs, sql`, `)}`,
          );
        }

        await syncProfileContentMedia(tx, targetId, photoId, nonPhotoMediaIds);
        await recordSecurityAudit(tx, {
          action: "cms.profile_save",
          outcome: "success",
          actorRef: auth.actor.userId,
          targetRef: targetId,
          metadata: {
            socialCount: socialCheck.items.length,
            certificateCount: certCheck.items.length,
            publicContactCount: contactCheck.items.filter((c) => c.publicAllowed).length,
          },
        });
        return { id: targetId, lockVersion: nextLockVersion };
      },
    );
    return { ok: true, ...result };
  } catch (error) {
    return mapCmsFailure(error);
  }
}

export async function saveNowDraft(
  request: Request,
  db: NodePgDatabase,
  config: AuthConfig,
  input: unknown,
): Promise<CmsSaveResult> {
  const auth = await authorizeCmsMutation(request, db, config);
  if (!auth.ok) return { ok: false, code: auth.code };
  if (!isInputRecord(input)) return { ok: false, code: "INVALID_INPUT" };

  const { id, lockVersion, idempotencyKey } = input;
  const isCreate = id === undefined || id === null;
  if (!isCreate && (!isCmsId(id) || !isWritableVersion(lockVersion))) {
    return { ok: false, code: "INVALID_INPUT" };
  }
  const numericLockVersion = isCreate ? 0 : (lockVersion as number);

  const periodLabel = typeof input.periodLabel === "string" ? input.periodLabel.trim() || null : input.periodLabel === null ? null : undefined;
  const activitySummary = typeof input.activitySummary === "string" ? input.activitySummary.trim() || null : input.activitySummary === null ? null : undefined;
  let bodySerialized: string | null | undefined;
  if (Object.hasOwn(input, "body")) {
    const validatedBody = validateRichTextInput(input.body);
    if (!validatedBody.ok) return { ok: false, code: "INVALID_INPUT" };
    bodySerialized = validatedBody.serialized;
  }

  try {
    const result = await runCmsMutation(
      db,
      {
        operation: isCreate ? "draft.create" : "draft.update",
        key: idempotencyKey,
        actorRef: auth.actor.userId,
        input: {
          kind: "now_activity",
          id: isCreate ? null : id,
          lockVersion: numericLockVersion,
          periodLabel: periodLabel ?? null,
          activitySummary: activitySummary ?? null,
          ...(bodySerialized !== undefined ? { body: bodySerialized } : {}),
        },
      },
      async (tx) => {
        if (isCreate) {
          const [existing] = await tx.select({ id: nowActivities.id }).from(nowActivities).limit(1);
          if (existing) throw new CmsFailure("CONFLICT");
          const { rows: [created] } = await tx.execute<{ id: string; lockVersion: number }>(sql`
            insert into ${contentItems} (kind, title, slug, body)
            values (${"now_activity"}, ${periodLabel ?? "Now"}, ${"now"}, ${bodySerialized ?? null})
            returning id, lock_version as "lockVersion"
          `);
          await tx.insert(nowActivities).values({
            id: created.id,
            periodLabel: periodLabel ?? null,
            activitySummary: activitySummary ?? null,
          });
          if (bodySerialized !== undefined) {
            await validateEmbeddedMedia(tx, bodySerialized, "private");
          }
          await recordSecurityAudit(tx, {
            action: "cms.now_save",
            outcome: "success",
            actorRef: auth.actor.userId,
            targetRef: created.id,
          });
          return created;
        }

        const scope = and(
          eq(contentItems.id, id as string),
          eq(contentItems.kind, "now_activity"),
          eq(contentItems.publicationStatus, "draft"),
        );
        const [prior] = await tx
          .select({ visibility: contentItems.visibility })
          .from(contentItems)
          .where(scope)
          .for("update");
        if (!prior) {
          const [anyRow] = await tx.select({ id: contentItems.id }).from(contentItems).where(eq(contentItems.id, id as string));
          throw new CmsFailure(anyRow ? "CONFLICT" : "NOT_FOUND");
        }
        if (bodySerialized !== undefined) {
          await validateEmbeddedMedia(tx, bodySerialized, prior.visibility);
        }
        const [updated] = await tx
          .update(contentItems)
          .set({
            ...(periodLabel !== undefined ? { title: periodLabel ?? "Now" } : {}),
            ...(bodySerialized !== undefined ? { body: bodySerialized } : {}),
            updatedAt: sql`now()`,
            lockVersion: sql`${contentItems.lockVersion} + 1`,
          })
          .where(and(scope, eq(contentItems.lockVersion, lockVersion as number)))
          .returning({ id: contentItems.id, lockVersion: contentItems.lockVersion });
        if (!updated) throw new CmsFailure("CONFLICT");

        await tx
          .update(nowActivities)
          .set({
            ...(periodLabel !== undefined ? { periodLabel } : {}),
            ...(activitySummary !== undefined ? { activitySummary } : {}),
          })
          .where(eq(nowActivities.id, updated.id));

        await recordSecurityAudit(tx, {
          action: "cms.now_save",
          outcome: "success",
          actorRef: auth.actor.userId,
          targetRef: updated.id,
        });
        return updated;
      },
    );
    return { ok: true, ...result };
  } catch (error) {
    return mapCmsFailure(error);
  }
}

export async function mutateProfileOrNowLifecycle(
  request: Request,
  db: NodePgDatabase,
  config: AuthConfig,
  input: unknown,
): Promise<CmsSaveResult> {
  const auth = await authorizeCmsMutation(request, db, config);
  if (!auth.ok) return { ok: false, code: auth.code };
  if (!isInputRecord(input)) return { ok: false, code: "INVALID_INPUT" };

  const { id, lockVersion, action, visibility, confirmation, idempotencyKey } = input;
  if (
    !isCmsId(id) ||
    !isWritableVersion(lockVersion) ||
    typeof action !== "string" ||
    (action !== "visibility" && !Object.hasOwn(transitions, action)) ||
    (action === "visibility" ? !isVisibility(visibility) : Object.hasOwn(input, "visibility"))
  ) {
    return { ok: false, code: "INVALID_INPUT" };
  }

  let confirmedVisibility: Visibility | undefined;
  if (Object.hasOwn(input, "confirmation")) {
    if (
      !isInputRecord(confirmation) ||
      confirmation.confirmed !== true ||
      confirmation.id !== id ||
      confirmation.lockVersion !== lockVersion ||
      confirmation.action !== action ||
      !isVisibility(confirmation.visibility)
    ) {
      return { ok: false, code: "FORBIDDEN" };
    }
    confirmedVisibility = confirmation.visibility;
  }

  try {
    const result = await runCmsMutation(
      db,
      {
        operation: `project.${action}` as "project.publish",
        key: idempotencyKey,
        actorRef: auth.actor.userId,
        input: { id, lockVersion, visibility: isVisibility(visibility) ? visibility : undefined, confirmedVisibility },
      },
      async (tx) => {
        const [root] = await tx
          .select({
            id: contentItems.id,
            kind: contentItems.kind,
            body: contentItems.body,
            publicationStatus: contentItems.publicationStatus,
            visibility: contentItems.visibility,
            lockVersion: contentItems.lockVersion,
          })
          .from(contentItems)
          .where(and(eq(contentItems.id, id), inArray(contentItems.kind, ["profile", "now_activity"])))
          .for("update");
        if (!root) throw new CmsFailure("NOT_FOUND");
        if (root.lockVersion !== lockVersion) throw new CmsFailure("CONFLICT");

        const status = root.publicationStatus;
        const nextStatus =
          action === "visibility" && ["draft", "published", "archived"].includes(status)
            ? status
            : transitions[action]?.[status];
        if (!nextStatus || (isVisibility(visibility) && visibility === root.visibility)) {
          throw new CmsFailure("INVALID_INPUT");
        }

        const destination = isVisibility(visibility) ? visibility : root.visibility;
        const requiresConfirmation =
          action === "publish" ||
          (action === "visibility" && status === "published" && visibilityRank[destination] > visibilityRank[root.visibility]);

        if (requiresConfirmation) {
          if (confirmedVisibility !== destination) throw new CmsFailure("FORBIDDEN");
        }

        if (requiresConfirmation || (action === "visibility" && destination !== "private")) {
          await validateEmbeddedMedia(tx, root.body, destination);
          if (root.kind === "profile") {
            const [prof] = await tx
              .select({ photoId: profiles.photoId, cvMediaId: profiles.cvMediaId })
              .from(profiles)
              .where(eq(profiles.id, root.id));
            const certs = await tx
              .select({ evidenceId: profileCertificates.evidenceId })
              .from(profileCertificates)
              .where(eq(profileCertificates.profileId, root.id));
            const mediaIds = [
              prof?.photoId ?? null,
              prof?.cvMediaId ?? null,
              ...certs.map((c) => c.evidenceId),
            ].filter((v): v is string => Boolean(v));
            await validateProfileMediaIds(tx, mediaIds, destination);
          }
        }

        const [saved] = await tx
          .update(contentItems)
          .set({
            publicationStatus: nextStatus === status ? undefined : nextStatus,
            visibility: destination === root.visibility ? undefined : destination,
            publishedAt: action === "publish" ? sql`now()` : action === "reopen" || action === "restore" ? null : undefined,
            trashedAt: action === "trash" ? sql`now()` : action === "restore" ? null : undefined,
            updatedAt: sql`now()`,
            lockVersion: sql`${contentItems.lockVersion} + 1`,
          })
          .where(and(eq(contentItems.id, id), eq(contentItems.lockVersion, lockVersion)))
          .returning({ id: contentItems.id, lockVersion: contentItems.lockVersion });
        if (!saved) throw new CmsFailure("CONFLICT");

        await recordSecurityAudit(tx, {
          action: "cms.lifecycle",
          outcome: "success",
          actorRef: auth.actor.userId,
          targetRef: id,
          metadata: {
            kind: root.kind,
            operation: action,
            fromStatus: status,
            toStatus: nextStatus,
            fromVisibility: root.visibility,
            toVisibility: destination,
            sourceVersion: lockVersion,
            resultVersion: saved.lockVersion,
          },
        });
        return saved;
      },
    );
    return { ok: true, ...result };
  } catch (error) {
    return mapCmsFailure(error);
  }
}

export async function getPublicProfileBundle(
  db: NodePgDatabase,
  channel: AccessChannel,
  options?: { directContextValid?: boolean },
): Promise<PublicProfileDto | null> {
  const distributionHold = await resolveAuthoritativeDistributionHold(db);
  if (distributionHold) return null;

  const [row] = await db
    .select({
      id: contentItems.id,
      body: contentItems.body,
      publicationStatus: contentItems.publicationStatus,
      visibility: contentItems.visibility,
      publishedAt: contentItems.publishedAt,
      updatedAt: contentItems.updatedAt,
      headline: profiles.headline,
      bio: profiles.bio,
      photoId: profiles.photoId,
      cvMediaId: profiles.cvMediaId,
    })
    .from(contentItems)
    .innerJoin(profiles, eq(profiles.id, contentItems.id))
    .where(and(eq(contentItems.kind, "profile"), eq(contentItems.publicationStatus, "published")))
    .limit(1);

  if (!row) return null;
  const access = evaluatePublicContentAccess(
    {
      id: row.id,
      kind: "profile",
      publicationStatus: row.publicationStatus,
      visibility: row.visibility,
      distributionHold,
    },
    channel,
    options,
  );
  if (!access.allowed) return null;

  const [socialRows, certRows, contactRows] = await Promise.all([
    db
      .select({
        id: profileSocialLinks.id,
        platform: profileSocialLinks.platform,
        label: profileSocialLinks.label,
        url: profileSocialLinks.url,
      })
      .from(profileSocialLinks)
      .where(eq(profileSocialLinks.profileId, row.id))
      .orderBy(asc(profileSocialLinks.sortOrder)),
    db
      .select({
        id: profileCertificates.id,
        title: profileCertificates.title,
        issuer: profileCertificates.issuer,
        issuedDate: profileCertificates.issuedDate,
        credentialUrl: profileCertificates.credentialUrl,
        evidenceId: profileCertificates.evidenceId,
      })
      .from(profileCertificates)
      .where(eq(profileCertificates.profileId, row.id))
      .orderBy(asc(profileCertificates.sortOrder)),
    db
      .select({
        id: profileContactMethods.id,
        methodType: profileContactMethods.methodType,
        label: profileContactMethods.label,
        value: profileContactMethods.value,
      })
      .from(profileContactMethods)
      .where(and(eq(profileContactMethods.profileId, row.id), eq(profileContactMethods.publicAllowed, true)))
      .orderBy(asc(profileContactMethods.sortOrder)),
  ]);

  const mediaIds = [
    row.photoId,
    row.cvMediaId,
    ...certRows.map((c) => c.evidenceId),
  ].filter((v): v is string => Boolean(v));
  const eligibleMedia = new Set<string>();
  if (mediaIds.length > 0) {
    const assets = await db
      .select({
        id: mediaAssets.id,
        verificationStatus: mediaAssets.verificationStatus,
        distributionAllowed: mediaAssets.distributionAllowed,
        visibility: mediaAssets.visibility,
      })
      .from(mediaAssets)
      .where(inArray(mediaAssets.id, [...new Set(mediaIds)]));
    for (const a of assets) {
      if (
        a.verificationStatus === "verified" &&
        a.distributionAllowed &&
        (a.visibility === "public" || (a.visibility === "unlisted" && channel === "direct" && options?.directContextValid))
      ) {
        eligibleMedia.add(a.id);
      }
    }
  }

  const gatewayUrl = (assetId: string | null) =>
    assetId && eligibleMedia.has(assetId)
      ? `/api/media/${assetId}?contentId=${encodeURIComponent(row.id)}`
      : null;

  return {
    id: row.id,
    headline: row.headline,
    bio: row.bio,
    body: row.body,
    photoUrl: gatewayUrl(row.photoId),
    cvUrl: gatewayUrl(row.cvMediaId),
    publishedAt: row.publishedAt ? row.publishedAt.toISOString() : null,
    updatedAt: row.updatedAt.toISOString(),
    socialLinks: socialRows,
    certificates: certRows.map((c) => ({
      id: c.id,
      title: c.title,
      issuer: c.issuer,
      issuedDate: c.issuedDate,
      credentialUrl: c.credentialUrl,
      evidenceUrl: gatewayUrl(c.evidenceId),
    })),
    contacts: contactRows,
  };
}

export async function getPublicNowBundle(
  db: NodePgDatabase,
  channel: AccessChannel,
  options?: { directContextValid?: boolean },
): Promise<PublicNowDto | null> {
  const distributionHold = await resolveAuthoritativeDistributionHold(db);
  if (distributionHold) return null;

  const [row] = await db
    .select({
      id: contentItems.id,
      body: contentItems.body,
      publicationStatus: contentItems.publicationStatus,
      visibility: contentItems.visibility,
      publishedAt: contentItems.publishedAt,
      updatedAt: contentItems.updatedAt,
      periodLabel: nowActivities.periodLabel,
      activitySummary: nowActivities.activitySummary,
    })
    .from(contentItems)
    .innerJoin(nowActivities, eq(nowActivities.id, contentItems.id))
    .where(and(eq(contentItems.kind, "now_activity"), eq(contentItems.publicationStatus, "published")))
    .limit(1);

  if (!row) return null;
  const access = evaluatePublicContentAccess(
    {
      id: row.id,
      kind: "now_activity",
      publicationStatus: row.publicationStatus,
      visibility: row.visibility,
      distributionHold,
    },
    channel,
    options,
  );
  if (!access.allowed) return null;

  return {
    id: row.id,
    periodLabel: row.periodLabel,
    activitySummary: row.activitySummary,
    body: row.body,
    publishedAt: row.publishedAt ? row.publishedAt.toISOString() : null,
    updatedAt: row.updatedAt.toISOString(),
  };
}
