"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  AVATARS_BUCKET,
  CREW_IMAGES_BUCKET,
  DREAM_PHOTOS_BUCKET,
  EVENT_GALLERY_BUCKET,
  EVENT_IMAGES_BUCKET,
  ORGANIZER_LOGOS_BUCKET,
  PROFILE_MEDIA_BUCKET,
  VEHICLE_PHOTOS_BUCKET,
} from "@/lib/storage";

/**
 * Nástroje admina: ban, smazání účtu, eventu a pořadatele.
 * Oprávnění kontroluje databáze (funkce admin_*); serverový klíč se použije
 * jen na úložiště a přihlašování, a to až po úspěchu databázové funkce.
 */

const UUID = /^[0-9a-f-]{36}$/i;

export type ModerationError =
  | "not_allowed"
  | "cannot_ban_self"
  | "cannot_delete_self"
  | "user_is_admin"
  | "user_has_events"
  | "has_events"
  | "not_found"
  | "no_service_key"
  | "generic";

export type ModerationResult = { ok: true } | { ok: false; error: ModerationError };

const KNOWN: ModerationError[] = [
  "not_allowed",
  "cannot_ban_self",
  "cannot_delete_self",
  "user_is_admin",
  "user_has_events",
  "has_events",
  "not_found",
];

function fail(message: string | undefined): ModerationResult {
  const key = KNOWN.find((k) => k === message);
  return { ok: false, error: key ?? "generic" };
}

type AdminClient = NonNullable<ReturnType<typeof createAdminClient>>;

/** Smaže v úložišti všechno pod složkou (i podsložky). */
async function removeFolder(admin: AdminClient, bucket: string, folder: string, depth = 0): Promise<void> {
  if (depth > 4) return;
  const files: string[] = [];
  for (let offset = 0; ; offset += 1000) {
    const { data, error } = await admin.storage.from(bucket).list(folder, { limit: 1000, offset });
    if (error || !data?.length) break;
    for (const item of data) {
      const path = `${folder}/${item.name}`;
      // Složka nemá id
      if (item.id === null) await removeFolder(admin, bucket, path, depth + 1);
      else files.push(path);
    }
    if (data.length < 1000) break;
  }
  for (let i = 0; i < files.length; i += 500) {
    await admin.storage.from(bucket).remove(files.slice(i, i + 500));
  }
}

async function removeFolders(admin: AdminClient, items: Array<[string, string]>) {
  await Promise.all(items.map(([bucket, folder]) => removeFolder(admin, bucket, folder)));
}

/** Je přihlášený admin? (jen pro načtení dat před smazáním; rozhoduje stejně databáze) */
async function adminContext() {
  const supabase = await createClient();
  if (!supabase) return null;
  const { data } = await supabase.rpc("is_admin");
  if (!data) return null;
  return supabase;
}

function refresh() {
  revalidatePath("/", "layout");
}

/** Zablokovat / odblokovat uživatele: nepřihlásí se a jeho profil zmizí z webu. */
export async function setUserBanned(userId: string, banned: boolean, reason: string): Promise<ModerationResult> {
  if (!UUID.test(userId)) return { ok: false, error: "generic" };
  const supabase = await adminContext();
  if (!supabase) return { ok: false, error: "not_allowed" };
  const admin = createAdminClient();
  if (!admin) return { ok: false, error: "no_service_key" };

  const { error } = await supabase.rpc("admin_set_banned", {
    p_user_id: userId,
    p_banned: banned,
    p_reason: reason.slice(0, 500),
  });
  if (error) return fail(error.message);
  // Přihlášení: ban na ~100 let, zrušení „none“
  const { error: authError } = await admin.auth.admin.updateUserById(userId, {
    ban_duration: banned ? "876000h" : "none",
  });
  if (authError) return { ok: false, error: "generic" };
  refresh();
  return { ok: true };
}

/** Smazat účet natrvalo i s garáží, fotkami a přihláškami. */
export async function deleteUserAccount(userId: string): Promise<ModerationResult> {
  if (!UUID.test(userId)) return { ok: false, error: "generic" };
  const supabase = await adminContext();
  if (!supabase) return { ok: false, error: "not_allowed" };
  const admin = createAdminClient();
  if (!admin) return { ok: false, error: "no_service_key" };

  // Co smazat v úložišti – zjistit předem (po smazání účtu už to nepůjde)
  const [{ data: vehicles }, { data: crews }, { data: organizers }] = await Promise.all([
    admin.from("vehicles").select("id").eq("owner_id", userId),
    admin.from("crews").select("id").eq("founder_id", userId),
    admin.from("organizers").select("id, crew_id, profile_id"),
  ]);
  const crewIds = (crews ?? []).map((c) => c.id);
  const organizerIds = (organizers ?? [])
    .filter((o) => o.profile_id === userId || (o.crew_id && crewIds.includes(o.crew_id)))
    .map((o) => o.id);

  const { error } = await supabase.rpc("admin_delete_user", { p_user_id: userId });
  if (error) return fail(error.message);

  await removeFolders(admin, [
    [AVATARS_BUCKET, userId],
    [DREAM_PHOTOS_BUCKET, userId],
    [PROFILE_MEDIA_BUCKET, userId],
    ...(vehicles ?? []).map((v): [string, string] => [VEHICLE_PHOTOS_BUCKET, v.id]),
    ...crewIds.map((id): [string, string] => [CREW_IMAGES_BUCKET, id]),
    ...organizerIds.map((id): [string, string] => [ORGANIZER_LOGOS_BUCKET, id]),
  ]);
  refresh();
  return { ok: true };
}

/** Smazat event natrvalo (i s přihláškami, galerií a obrázkem). */
export async function deleteEventAsAdmin(eventId: string): Promise<ModerationResult> {
  if (!UUID.test(eventId)) return { ok: false, error: "generic" };
  const supabase = await adminContext();
  if (!supabase) return { ok: false, error: "not_allowed" };
  const admin = createAdminClient();
  if (!admin) return { ok: false, error: "no_service_key" };

  const { error } = await supabase.rpc("admin_delete_event", { p_event_id: eventId });
  if (error) return fail(error.message);
  await removeFolders(admin, [
    [EVENT_IMAGES_BUCKET, eventId],
    [EVENT_GALLERY_BUCKET, eventId],
  ]);
  refresh();
  return { ok: true };
}

/** Smazat pořadatele (jen bez eventů – hlídá `delete_organizer`). */
export async function deleteOrganizerAsAdmin(organizerId: string): Promise<ModerationResult> {
  if (!UUID.test(organizerId)) return { ok: false, error: "generic" };
  const supabase = await adminContext();
  if (!supabase) return { ok: false, error: "not_allowed" };
  const admin = createAdminClient();
  if (!admin) return { ok: false, error: "no_service_key" };

  const { error } = await supabase.rpc("delete_organizer", { p_organizer_id: organizerId });
  if (error) return fail(error.message);
  await removeFolders(admin, [[ORGANIZER_LOGOS_BUCKET, organizerId]]);
  refresh();
  return { ok: true };
}
