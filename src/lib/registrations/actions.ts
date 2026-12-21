"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { hasLocale } from "next-intl";
import { routing } from "@/i18n/routing";
import { Constants } from "@/lib/supabase/database.types";
import type { Enums } from "@/lib/supabase/database.types";
import { createClient } from "@/lib/supabase/server";
import { processEmailOutbox } from "@/lib/email/outbox";
import { answersFromForm } from "@/lib/data/questions";

const UUID = /^[0-9a-f-]{36}$/i;

/** Chyby z databáze (text výjimky) → klíče překladů. */
const KNOWN_ERRORS = [
  "not_signed_in",
  "event_unavailable",
  "invite_only",
  "username_required",
  "verified_only",
  "registration_not_set",
  "not_open_yet",
  "registration_closed",
  "vehicle_invalid",
  "private_ack_required",
  "consent_required",
  "contact_invalid",
  "already_registered",
  "not_allowed",
  "not_cancellable",
  "event_started",
  "cancelled",
  "message_too_long",
  "not_enough_photos",
  "not_editable",
  "crew_only",
  "invalid_rating",
  "answer_required",
  "answers_invalid",
  "message_required",
  "confirm_not_open",
  "zone_required",
  "zone_invalid",
  "zone_full",
  "not_offerable",
  "no_offer",
  "not_approved",
] as const;

export type RegistrationErrorKey = (typeof KNOWN_ERRORS)[number] | "generic";

function toErrorKey(message: string | undefined): RegistrationErrorKey {
  return (KNOWN_ERRORS as readonly string[]).includes(message ?? "")
    ? (message as RegistrationErrorKey)
    : "generic";
}

function text(formData: FormData, name: string): string {
  const v = formData.get(name);
  return typeof v === "string" ? v : "";
}

/** Po změně: obnovit stránky a po odeslání odpovědi odeslat frontu e-mailů. */
function refresh() {
  revalidatePath("/", "layout");
  after(async () => {
    await processEmailOutbox();
  });
}

export type RegistrationFormState =
  | { status: "idle" }
  | { status: "error"; error: RegistrationErrorKey };

/** Odeslání přihlášky (všechny kontroly dělá databázová funkce register_for_event). */
export async function submitRegistration(
  _prev: RegistrationFormState,
  formData: FormData,
): Promise<RegistrationFormState> {
  const localeValue = text(formData, "locale");
  const locale = hasLocale(routing.locales, localeValue) ? localeValue : routing.defaultLocale;
  const eventId = text(formData, "event_id");
  const vehicleId = text(formData, "vehicle_id");
  const zoneId = text(formData, "zone_id");
  if (zoneId && !UUID.test(zoneId)) return { status: "error", error: "zone_invalid" };
  if (!UUID.test(eventId)) return { status: "error", error: "event_unavailable" };
  if (!UUID.test(vehicleId)) return { status: "error", error: "vehicle_invalid" };

  const supabase = await createClient();
  if (!supabase) return { status: "error", error: "generic" };

  const { data, error } = await supabase.rpc("register_for_event", {
    p_event_id: eventId,
    p_vehicle_id: vehicleId,
    p_phone: text(formData, "phone"),
    p_email: text(formData, "email"),
    p_message: text(formData, "message"),
    p_consent: formData.get("consent") === "on",
    p_private_ack: formData.get("private_ack") === "on",
    p_answers: answersFromForm(formData),
    ...(zoneId ? { p_zone_id: zoneId } : {}),
  });
  if (error || !data) return { status: "error", error: toErrorKey(error?.message) };

  refresh();
  redirect(`/${locale}/account/registrations?sent=${data.id}`);
}

export type SimpleResult = { ok: true } | { ok: false; error: RegistrationErrorKey };

export async function cancelMyRegistration(registrationId: string): Promise<SimpleResult> {
  if (!UUID.test(registrationId)) return { ok: false, error: "not_allowed" };
  const supabase = await createClient();
  if (!supabase) return { ok: false, error: "generic" };
  const { error } = await supabase.rpc("cancel_registration", {
    p_registration_id: registrationId,
  });
  if (error) return { ok: false, error: toErrorKey(error.message) };
  refresh();
  return { ok: true };
}

/** Úprava čekající přihlášky (telefon, e-mail, zpráva) – kontroluje databáze. */
export async function updateMyRegistration(input: {
  registrationId: string;
  phone: string;
  email: string;
  message: string;
}): Promise<SimpleResult> {
  if (!UUID.test(input.registrationId)) return { ok: false, error: "not_allowed" };
  const supabase = await createClient();
  if (!supabase) return { ok: false, error: "generic" };
  const { error } = await supabase.rpc("update_registration", {
    p_registration_id: input.registrationId,
    p_phone: input.phone.slice(0, 40),
    p_email: input.email.slice(0, 260),
    p_message: input.message.slice(0, 1100),
  });
  if (error) return { ok: false, error: toErrorKey(error.message) };
  revalidatePath("/", "layout");
  return { ok: true };
}

export type DecisionResult =
  | { ok: true; status: Enums<"registration_status"> }
  | { ok: false; error: RegistrationErrorKey };

/** Rozhodnutí pořadatele (oprávnění a kapacitu kontroluje databáze). */
export async function decideRegistration(input: {
  registrationId: string;
  decision: Enums<"registration_status">;
  reason?: Enums<"rejection_reason">;
  message?: string;
}): Promise<DecisionResult> {
  if (!UUID.test(input.registrationId)) return { ok: false, error: "not_allowed" };
  const decisions: readonly string[] = ["approved", "rejected", "waitlist", "pending"];
  if (!decisions.includes(input.decision)) return { ok: false, error: "not_allowed" };
  const reason =
    input.reason && (Constants.public.Enums.rejection_reason as readonly string[]).includes(input.reason)
      ? input.reason
      : undefined;

  const supabase = await createClient();
  if (!supabase) return { ok: false, error: "generic" };
  const { data, error } = await supabase.rpc("decide_registration", {
    p_registration_id: input.registrationId,
    p_decision: input.decision,
    p_reason: reason,
    p_message: input.message?.slice(0, 1000),
  });
  if (error || !data) return { ok: false, error: toErrorKey(error?.message) };
  refresh();
  return { ok: true, status: data.status };
}

/** Interní poznámka pořadatele k přihlášce (uchazeč ji nevidí – hlídá RLS). */
export async function saveRegistrationNote(
  registrationId: string,
  note: string,
): Promise<SimpleResult> {
  if (!UUID.test(registrationId)) return { ok: false, error: "not_allowed" };
  const supabase = await createClient();
  if (!supabase) return { ok: false, error: "generic" };
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { ok: false, error: "not_signed_in" };

  const trimmed = note.trim().slice(0, 2000);
  const { error } = trimmed
    ? await supabase.from("event_registration_notes").upsert({
        registration_id: registrationId,
        note: trimmed,
        updated_at: new Date().toISOString(),
        updated_by: auth.user.id,
      })
    : await supabase.from("event_registration_notes").delete().eq("registration_id", registrationId);
  if (error) return { ok: false, error: "not_allowed" };
  refresh();
  return { ok: true };
}

/** Interní hodnocení 1–5 hvězd (null = smazat). Oprávnění kontroluje databáze. */
export async function setRegistrationRating(
  registrationId: string,
  rating: number | null,
): Promise<SimpleResult> {
  if (!UUID.test(registrationId)) return { ok: false, error: "not_allowed" };
  if (rating !== null && !(Number.isInteger(rating) && rating >= 1 && rating <= 5))
    return { ok: false, error: "invalid_rating" };
  const supabase = await createClient();
  if (!supabase) return { ok: false, error: "generic" };
  const { error } = await supabase.rpc("set_registration_rating", {
    p_registration_id: registrationId,
    // Generované typy neznají null u parametru funkce; databáze null přijímá (= smazat hodnocení)
    p_rating: rating as number,
  });
  if (error) return { ok: false, error: toErrorKey(error.message) };
  revalidatePath("/", "layout");
  return { ok: true };
}

export type ReleaseResult = { ok: true; count: number } | { ok: false; error: RegistrationErrorKey };

/** Odeslání všech neodeslaných rozhodnutí eventu najednou (e-maily jdou frontou). */
export async function releaseDecisions(eventId: string): Promise<ReleaseResult> {
  if (!UUID.test(eventId)) return { ok: false, error: "not_allowed" };
  const supabase = await createClient();
  if (!supabase) return { ok: false, error: "generic" };
  const { data, error } = await supabase.rpc("release_registration_decisions", {
    p_event_id: eventId,
  });
  if (error) return { ok: false, error: toErrorKey(error.message) };
  refresh();
  return { ok: true, count: data ?? 0 };
}

/** Pořadatel požádá uchazeče o doplnění (fotky, informace). Přijde mu upozornění a e-mail. */
export async function requestRegistrationInfo(
  registrationId: string,
  message: string,
): Promise<SimpleResult> {
  if (!UUID.test(registrationId)) return { ok: false, error: "not_allowed" };
  const supabase = await createClient();
  if (!supabase) return { ok: false, error: "generic" };
  const { error } = await supabase.rpc("request_registration_info", {
    p_registration_id: registrationId,
    p_message: message.slice(0, 1100),
  });
  if (error) return { ok: false, error: toErrorKey(error.message) };
  refresh();
  return { ok: true };
}

/** Uchazeč odpoví na žádost o doplnění. Pořadatel dostane upozornění. */
export async function replyRegistrationInfo(
  registrationId: string,
  reply: string,
): Promise<SimpleResult> {
  if (!UUID.test(registrationId)) return { ok: false, error: "not_allowed" };
  const supabase = await createClient();
  if (!supabase) return { ok: false, error: "generic" };
  const { error } = await supabase.rpc("reply_registration_info", {
    p_registration_id: registrationId,
    p_reply: reply.slice(0, 1100),
  });
  if (error) return { ok: false, error: toErrorKey(error.message) };
  refresh();
  return { ok: true };
}

/** Člen potvrdí, že na event přijede (jen schválená přihláška v okně potvrzení). */
export async function confirmMyAttendance(registrationId: string): Promise<SimpleResult> {
  if (!UUID.test(registrationId)) return { ok: false, error: "not_allowed" };
  const supabase = await createClient();
  if (!supabase) return { ok: false, error: "generic" };
  const { error } = await supabase.rpc("confirm_attendance", { p_registration_id: registrationId });
  if (error) return { ok: false, error: toErrorKey(error.message) };
  revalidatePath("/", "layout");
  return { ok: true };
}


/** Člen přijme / odmítne nabídku jiné zóny (kontroluje databáze). */
export async function respondZoneOffer(registrationId: string, accept: boolean): Promise<SimpleResult> {
  if (!UUID.test(registrationId)) return { ok: false, error: "not_allowed" };
  const supabase = await createClient();
  if (!supabase) return { ok: false, error: "generic" };
  const { error } = await supabase.rpc("respond_zone_offer", {
    p_registration_id: registrationId,
    p_accept: accept,
  });
  if (error) return { ok: false, error: toErrorKey(error.message) };
  refresh();
  return { ok: true };
}

/** Pořadatel přesune přihlášku do jiné zóny. */
export async function setRegistrationZone(registrationId: string, zoneId: string): Promise<SimpleResult> {
  if (!UUID.test(registrationId) || !UUID.test(zoneId)) return { ok: false, error: "not_allowed" };
  const supabase = await createClient();
  if (!supabase) return { ok: false, error: "generic" };
  const { error } = await supabase.rpc("set_registration_zone", {
    p_registration_id: registrationId,
    p_zone_id: zoneId,
  });
  if (error) return { ok: false, error: toErrorKey(error.message) };
  refresh();
  return { ok: true };
}

/** Pořadatel nabídne jinou zónu (zoneId null = zrušit nabídku). Člen dostane e-mail. */
export async function offerRegistrationZone(
  registrationId: string,
  zoneId: string | null,
  message: string,
): Promise<SimpleResult> {
  if (!UUID.test(registrationId) || (zoneId !== null && !UUID.test(zoneId))) return { ok: false, error: "not_allowed" };
  const supabase = await createClient();
  if (!supabase) return { ok: false, error: "generic" };
  const { error } = await supabase.rpc("offer_registration_zone", {
    p_registration_id: registrationId,
    p_zone_id: zoneId,
    p_message: message.slice(0, 1000),
  });
  if (error) return { ok: false, error: toErrorKey(error.message) };
  refresh();
  return { ok: true };
}

/** Pořadatel označí schválenou přihlášku jako zaplacenou (Potvrzeno) nebo značku zruší. */
export async function confirmRegistrationPayment(registrationId: string, paid: boolean): Promise<SimpleResult> {
  if (!UUID.test(registrationId)) return { ok: false, error: "not_allowed" };
  const supabase = await createClient();
  if (!supabase) return { ok: false, error: "generic" };
  const { error } = await supabase.rpc("confirm_registration_payment", {
    p_registration_id: registrationId,
    p_paid: paid,
  });
  if (error) return { ok: false, error: toErrorKey(error.message) };
  refresh();
  return { ok: true };
}

/** Pořadatel zruší přihlášku (i zaplacenou): člověk dostane e-mail a může se přihlásit znovu. */
export async function organizerCancelRegistration(registrationId: string, message: string): Promise<SimpleResult> {
  if (!UUID.test(registrationId)) return { ok: false, error: "not_allowed" };
  const supabase = await createClient();
  if (!supabase) return { ok: false, error: "generic" };
  const { error } = await supabase.rpc("organizer_cancel_registration", {
    p_registration_id: registrationId,
    p_message: message.trim().slice(0, 1000),
  });
  if (error) return { ok: false, error: toErrorKey(error.message) };
  refresh();
  return { ok: true };
}

/** Pořadatel přihlášku úplně smaže (testy, omyly) – bez zprávy. */
export async function organizerDeleteRegistration(registrationId: string): Promise<SimpleResult> {
  if (!UUID.test(registrationId)) return { ok: false, error: "not_allowed" };
  const supabase = await createClient();
  if (!supabase) return { ok: false, error: "generic" };
  const { error } = await supabase.rpc("organizer_delete_registration", { p_registration_id: registrationId });
  if (error) return { ok: false, error: toErrorKey(error.message) };
  refresh();
  return { ok: true };
}
