import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { formatDateTime } from "@/lib/dates";
import type { EventView } from "@/lib/data/events";
import {
  getMyRegistrationsForEvent,
  getParticipantInfo,
  participantInfoFor,
  getRegistrationFormContext,
} from "@/lib/data/registrations";
import { attendanceWindowOpen, registrationWindow } from "@/lib/registration-window";
import { AttendanceConfirm } from "./attendance-confirm";
import { RegistrationStatusBadge } from "./status-badge";
import { buttonClasses } from "@/components/ui/button";
import { StickyRegisterBar } from "./sticky-register-bar";

/** Box „Registrace“ na detailu eventu – podle stavu eventu a uživatele. */
export async function RegistrationBox({ event }: { event: EventView }) {
  const [t, locale, ctx] = await Promise.all([
    getTranslations("Registration"),
    getLocale(),
    getRegistrationFormContext(),
  ]);
  const [mine, participantTexts] = ctx
    ? await Promise.all([getMyRegistrationsForEvent(event.id), getParticipantInfo(event.id)])
    : [[], null];
  const participantInfo = participantInfoFor(participantTexts, locale);
  const win = registrationWindow(event, ctx?.isVerified ?? false);
  const attendanceOpen = attendanceWindowOpen(event.starts_at, event.confirm_days_before);
  const fmt = (iso: string) => formatDateTime(iso, locale, event.timezone);

  let headline: string;
  let detail: string | null = null;
  let action: React.ReactNode = null;

  switch (win.kind) {
    case "open":
      headline = t("open");
      detail = win.closesAt ? t("openUntil", { date: fmt(win.closesAt) }) : null;
      action = ctx ? (
        <Link href={`/e/${event.slug}/register`} className={buttonClasses("primary", "lg")}>
          {mine.length ? t("registerAnother") : t("register")}
        </Link>
      ) : (
        <Link
          href={{ pathname: "/login", query: { next: `/${locale}/e/${event.slug}/register` } }}
          className={buttonClasses("primary", "lg")}
        >
          {t("loginToRegister")}
        </Link>
      );
      break;
    case "not_open_yet":
      headline = t("opensAt", { date: fmt(win.opensAt) });
      detail = win.verifiedOpensAt
        ? t("verifiedEarlier", { date: fmt(win.verifiedOpensAt) })
        : null;
      break;
    case "verified_only":
      headline = t("verifiedOnly");
      detail = t("verifiedOnlyText");
      break;
    case "invite_only":
      headline = t("inviteOnly");
      break;
    case "not_set":
      headline = t("notSet");
      break;
    case "cancelled":
      headline = t("eventCancelled");
      break;
    case "closed":
      headline = t("closed");
      detail =
        win.reason === "started" && win.startsAt
          ? t("closedStarted", { date: fmt(win.startsAt) })
          : win.reason === "deadline" && event.registration_closes_at
            ? t("closedDeadline", { date: fmt(event.registration_closes_at) })
            : null;
      break;
    default:
      headline = t("closed");
  }

  // Na mobilu je box až pod popisem → přilepená lišta s tlačítkem (jen když se dá přihlásit a ještě nejsi)
  const stickyAction =
    win.kind === "open" && !mine.length ? (
      ctx ? (
        <Link href={`/e/${event.slug}/register`} className={buttonClasses("primary", "md")}>
          {t("stickyRegister")}
        </Link>
      ) : (
        <Link
          href={{ pathname: "/login", query: { next: `/${locale}/e/${event.slug}/register` } }}
          className={buttonClasses("primary", "md")}
        >
          {t("stickyRegister")}
        </Link>
      )
    ) : null;

  return (
    <>
    {stickyAction ? (
      <StickyRegisterBar targetId="registrace" title={headline} detail={detail}>
        {stickyAction}
      </StickyRegisterBar>
    ) : null}
    <div id="registrace" className="mb-12 flex scroll-mt-24 flex-col gap-4 rounded-card bg-night-soft p-6 ring-1 ring-accent/30 sm:p-8">
      <div>
        <p className="font-display text-3xl font-extrabold text-white uppercase">{headline}</p>
        {detail ? <p className="mt-1 text-sm text-night-subtle">{detail}</p> : null}
        {win.kind === "open" && event.capacity ? (
          <p className="mt-1 text-sm text-night-subtle">{t("capacityNote", { count: event.capacity })}</p>
        ) : null}
      </div>
      {participantInfo ? (
        <div id="ucastnici" className="scroll-mt-24 rounded-control bg-accent/10 p-4 ring-1 ring-accent/40">
          <p className="font-display text-lg font-extrabold tracking-wide text-accent uppercase">
            {t("participantInfoTitle")}
          </p>
          <p className="mt-1 text-xs text-night-subtle">{t("participantInfoHint")}</p>
          <p className="mt-3 whitespace-pre-line text-white">{participantInfo}</p>
        </div>
      ) : null}
      {mine.length ? (
        <ul className="flex flex-col gap-2">
          {mine.map((r) => (
            <li
              key={r.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-control bg-white/5 px-4 py-3"
            >
              <span className="font-semibold text-white">
                {r.vehicle ? `${r.vehicle.make} ${r.vehicle.model}` : "—"}
              </span>
              <RegistrationStatusBadge status={r.status} />
              {r.status === "approved" && attendanceOpen ? (
                <div className="w-full">
                  <AttendanceConfirm registrationId={r.id} confirmed={Boolean(r.attendance_confirmed_at)} dark />
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
      <div className="flex flex-wrap gap-3">
        {action}
        {mine.length ? (
          <Link href="/account/registrations" className={buttonClasses("outlineDark", "lg")}>
            {t("myRegistrations")}
          </Link>
        ) : null}
      </div>
    </div>
    </>
  );
}
