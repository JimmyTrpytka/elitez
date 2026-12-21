import { createTranslator } from "next-intl";
import cs from "@/i18n/messages/cs.json";
import en from "@/i18n/messages/en.json";
import { formatEventDates } from "@/lib/dates";
import { fillPlaceholders } from "./placeholders";
import { richToEmailHtml, stripRich } from "@/lib/richtext";

export { fillPlaceholders };

/**
 * Šablony e-mailů (texty jsou v překladech, jmenný prostor „Email“).
 * Vše, co zadal uživatel (zpráva pořadatele, název eventu, jméno), se escapuje.
 */
export type EmailTemplate =
  | "registration_received"
  | "registration_approved"
  | "registration_rejected"
  | "registration_waitlist"
  | "registration_promoted"
  | "registration_info_requested"
  | "registration_zone_offered"
  | "registration_paid"
  | "attendance_confirm_request"
  | "media_request_received"
  | "media_approved"
  | "media_rejected"
  | "media_cancelled"
  | "registration_cancelled_by_organizer"
  | "broadcast"
  | "feedback";

export type EmailPayload = {
  name?: string | null;
  event_title?: string;
  event_slug?: string;
  event_starts_at?: string;
  event_ends_at?: string;
  event_timezone?: string;
  vehicle?: string | null;
  reason?: string | null;
  message?: string | null;
  participant_info?: string | null;
  participant_info_en?: string | null;
  rejection_info?: string | null;
  rejection_info_en?: string | null;
  zone?: string | null;
  offered_zone?: string | null;
  zone_info?: string | null;
  zone_info_en?: string | null;
  payment_required?: boolean | null;
  payment_info?: string | null;
  payment_info_en?: string | null;
  reg_number?: number | null;
  media_info?: string | null;
  media_info_en?: string | null;
  subject?: string;
  body?: string;
  page?: string;
  from?: string;
};

export type RenderedEmail = { subject: string; html: string; text: string };

const MESSAGES = { cs, en } as const;
type EmailLocale = keyof typeof MESSAGES;

export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Odstavce s formátováním pořadatele (**tučně**, *kurzíva*, __podtržení__, „# “ nadpis) – vše escapované. */
function paragraphs(text: string): string {
  return richToEmailHtml(text);
}


function layout(opts: {
  locale: EmailLocale;
  heading: string;
  bodyHtml: string;
  button?: { label: string; url: string };
  footer: string;
}): string {
  const button = opts.button
    ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 24px"><tr><td style="background:#ffd60a;border-radius:999px"><a href="${escapeHtml(opts.button.url)}" style="display:inline-block;padding:14px 28px;font-size:16px;font-weight:700;color:#0a0a0a;text-decoration:none">${escapeHtml(opts.button.label)}</a></td></tr></table>`
    : "";
  return `<!doctype html>
<html lang="${opts.locale}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(opts.heading)}</title></head>
<body style="margin:0;padding:0;background:#f5f5f7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f7;padding:32px 16px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:20px">
<tr><td style="padding:28px 32px 0"><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:#ffd60a;margin-right:8px"></span><span style="font-size:16px;font-weight:700;letter-spacing:0.2em;color:#0a0a0a">ELITEZ</span></td></tr>
<tr><td style="padding:24px 32px 8px"><h1 style="margin:0 0 20px;font-size:26px;line-height:1.2;color:#0a0a0a">${escapeHtml(opts.heading)}</h1>${opts.bodyHtml}${button}</td></tr>
<tr><td style="padding:20px 32px 28px;border-top:1px solid #e5e5ea;font-size:13px;line-height:1.5;color:#6e6e73">${escapeHtml(opts.footer)}</td></tr>
</table></td></tr></table></body></html>`;
}

export function renderEmail(
  template: EmailTemplate,
  localeValue: string,
  payload: EmailPayload,
): RenderedEmail {
  const locale: EmailLocale = localeValue === "en" ? "en" : "cs";
  const messages = MESSAGES[locale];
  const t = createTranslator({ locale, messages, namespace: "Email" });
  const tReason = createTranslator({ locale, messages, namespace: "RejectionReason" });

  const site = siteUrl();
  const name = payload.name?.trim() || t("defaultName");
  const eventTitle = payload.event_title ?? "";
  const when =
    payload.event_starts_at && payload.event_ends_at
      ? formatEventDates(
          payload.event_starts_at,
          payload.event_ends_at,
          locale,
          payload.event_timezone ?? undefined,
        )
      : "";
  const eventUrl = payload.event_slug ? `${site}/${locale}/e/${payload.event_slug}` : site;
  const myUrl = `${site}/${locale}/account/registrations`;
  const vehicle = payload.vehicle ?? "";
  const vars = { name, event: eventTitle, when, vehicle };
  // Texty pořadatele: anglická verze pro anglicky mluvící příjemce (je-li vyplněná)
  const pick = (cs?: string | null, en?: string | null) =>
    (locale === "en" ? en?.trim() || cs?.trim() : cs?.trim() || en?.trim()) || "";
  const participantInfo = pick(payload.participant_info, payload.participant_info_en);
  const rejectionInfo = pick(payload.rejection_info, payload.rejection_info_en);
  const zoneInfo = pick(payload.zone_info, payload.zone_info_en);
  const paymentInfo = payload.payment_required ? pick(payload.payment_info, payload.payment_info_en) : "";
  const mediaInfo = pick(payload.media_info, payload.media_info_en);
  // Schválení: zóna, pokyny k platbě (je-li potřeba), text zóny, informace pro účastníky
  const approvedExtras = () => {
    let extra = "";
    if (payload.zone) extra += `\n\n${t("zoneLine", { zone: payload.zone })}`;
    if (payload.payment_required) {
      extra += `\n\n${t("paymentRequired")}`;
      if (payload.reg_number) extra += `\n**${t("regNumber", { number: String(payload.reg_number) })}**`;
      if (paymentInfo) extra += `\n${paymentInfo}`;
    }
    if (zoneInfo) extra += `\n\n${zoneInfo}`;
    if (participantInfo) extra += `\n\n${t("participantInfo")}\n${participantInfo}`;
    return extra;
  };

  let subject: string;
  let heading: string;
  let text: string;
  let button = { label: t("buttonMyRegistrations"), url: myUrl };

  switch (template) {
    case "registration_received":
      subject = t("received.subject", { event: eventTitle });
      heading = t("received.heading");
      text = t("received.body", vars);
      break;
    case "registration_approved":
      subject = t("approved.subject", { event: eventTitle });
      heading = t("approved.heading");
      text = t("approved.body", vars) + approvedExtras();
      button = { label: t("buttonEvent"), url: eventUrl };
      break;
    case "registration_promoted":
      subject = t("promoted.subject", { event: eventTitle });
      heading = t("promoted.heading");
      text = t("promoted.body", vars) + approvedExtras();
      button = { label: t("buttonEvent"), url: eventUrl };
      break;
    case "attendance_confirm_request":
      subject = t("attendance.subject", { event: eventTitle });
      heading = t("attendance.heading");
      text = t("attendance.body", vars);
      button = { label: t("attendance.button"), url: myUrl };
      break;
    case "registration_info_requested":
      subject = t("infoRequested.subject", { event: eventTitle });
      heading = t("infoRequested.heading");
      text = t("infoRequested.body", vars);
      if (payload.message) text += `\n\n${payload.message}`;
      button = { label: t("buttonMyRegistrations"), url: myUrl };
      break;
    case "registration_zone_offered":
      subject = t("zoneOffered.subject", { event: eventTitle });
      heading = t("zoneOffered.heading");
      text = t("zoneOffered.body", { ...vars, zone: payload.offered_zone ?? "" });
      if (payload.message) text += `\n\n${t("organizerMessage")}\n${payload.message}`;
      button = { label: t("zoneOffered.button"), url: myUrl };
      break;
    case "registration_paid":
      subject = t("paid.subject", { event: eventTitle });
      heading = t("paid.heading");
      text = t("paid.body", vars);
      if (payload.zone) text += `\n\n${t("zoneLine", { zone: payload.zone })}`;
      if (zoneInfo) text += `\n\n${zoneInfo}`;
      button = { label: t("buttonEvent"), url: eventUrl };
      break;
    case "media_request_received":
      subject = t("mediaReceived.subject", { event: eventTitle });
      heading = t("mediaReceived.heading");
      text = t("mediaReceived.body", vars);
      button = { label: t("buttonEvent"), url: eventUrl };
      break;
    case "media_approved":
      subject = t("mediaApproved.subject", { event: eventTitle });
      heading = t("mediaApproved.heading");
      text = t("mediaApproved.body", vars);
      if (mediaInfo) text += `\n\n${mediaInfo}`;
      if (payload.message) text += `\n\n${t("organizerMessage")}\n${payload.message}`;
      button = { label: t("buttonEvent"), url: eventUrl };
      break;
    case "media_rejected":
      subject = t("mediaRejected.subject", { event: eventTitle });
      heading = t("mediaRejected.heading");
      // Vlastní text pořadatele nahradí výchozí odmítnutí
      text = mediaInfo ? `${t("greeting", { name })}\n\n${mediaInfo}` : t("mediaRejected.body", vars);
      if (payload.message) text += `\n\n${t("organizerMessage")}\n${payload.message}`;
      button = { label: t("buttonEvent"), url: eventUrl };
      break;
    case "media_cancelled":
      subject = t("mediaCancelled.subject", { event: eventTitle });
      heading = t("mediaCancelled.heading");
      text = t("mediaCancelled.body", vars);
      if (payload.message) text += `\n\n${t("organizerMessage")}\n${payload.message}`;
      button = { label: t("buttonEvent"), url: eventUrl };
      break;
    case "registration_cancelled_by_organizer":
      subject = t("cancelledByOrganizer.subject", { event: eventTitle });
      heading = t("cancelledByOrganizer.heading");
      text = t("cancelledByOrganizer.body", vars);
      if (payload.message) text += `\n\n${t("organizerMessage")}\n${payload.message}`;
      button = { label: t("buttonEvent"), url: eventUrl };
      break;
    case "registration_waitlist":
      subject = t("waitlist.subject", { event: eventTitle });
      heading = t("waitlist.heading");
      text = t("waitlist.body", vars);
      break;
    case "registration_rejected": {
      const reasonKey = (["capacity", "criteria", "incomplete", "other"] as const).find(
        (r) => r === payload.reason,
      );
      subject = t("rejected.subject", { event: eventTitle });
      heading = t("rejected.heading");
      text = t("rejected.body", vars);
      text += `\n\n${t("rejected.reason")}: ${tReason(reasonKey ?? "other")}`;
      if (payload.message) text += `\n\n${payload.message}`;
      if (rejectionInfo) text += `\n\n${rejectionInfo}`;
      break;
    }
    case "feedback":
      subject = t("feedback.subject");
      heading = t("feedback.heading");
      text = `${t("feedback.from")}: ${payload.from ?? "—"}\n${t("feedback.page")}: ${payload.page || "—"}\n\n${payload.message ?? ""}`;
      button = { label: t("feedback.button"), url: `${site}/${locale}/admin/feedback` };
      break;
    case "broadcast":
      subject = `${payload.subject ?? ""} – ${eventTitle}`;
      heading = payload.subject ?? eventTitle;
      text = fillPlaceholders(payload.body ?? "", name, eventTitle);
      button = { label: t("buttonEvent"), url: eventUrl };
      break;
  }

  const footer = t("footer");
  return {
    subject,
    html: layout({ locale, heading, bodyHtml: paragraphs(text), button, footer }),
    text: `${heading}\n\n${stripRich(text)}\n\n${button.label}: ${button.url}\n\n—\n${footer}`,
  };
}
