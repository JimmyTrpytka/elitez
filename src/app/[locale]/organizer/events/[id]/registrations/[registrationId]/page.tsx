import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { countryName } from "@/lib/countries";
import { formatDateTime } from "@/lib/dates";
import { getMyEvent, getMyOrganizerForEvent } from "@/lib/data/events";
import {
  getRegistrationDetail,
  listEventRegistrations,
  type RegistrationSort,
  type RegistrationStatus,
} from "@/lib/data/registrations";
import { StarRating } from "@/components/organizer/star-rating";
import { RequestInfo } from "@/components/organizer/request-info";
import { formatAnswer, getEventQuestions } from "@/lib/data/questions";
import { hpToKw } from "@/lib/validation";
import { PageShell } from "@/components/page-shell";
import { Avatar } from "@/components/avatar";
import { RegistrationDecision } from "@/components/organizer/registration-decision";
import { RegistrationNote } from "@/components/organizer/registration-note";
import { RegistrationZone } from "@/components/organizer/registration-zone";
import { RemoveActions } from "@/components/organizer/remove-actions";
import { getEventZonesWithCounts } from "@/lib/data/zones";
import { RegistrationStatusBadge } from "@/components/registrations/status-badge";
import { Badge } from "@/components/ui/badge";
import { PhotoGrid } from "@/components/lightbox";
import { Card } from "@/components/ui/card";
import { textLinkClass } from "@/components/auth/auth-shell";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Applications");
  return { title: t("detailTitle"), robots: { index: false } };
}

type Params = PageProps<"/[locale]/organizer/events/[id]/registrations/[registrationId]">["params"];
type SearchParams = PageProps<"/[locale]/organizer/events/[id]/registrations/[registrationId]">["searchParams"];

const STATUSES: Array<RegistrationStatus | "all"> = [
  "pending",
  "approved",
  "waitlist",
  "rejected",
  "cancelled",
  "all",
];

export default async function RegistrationDetailPage({
  params,
  searchParams,
}: PageProps<"/[locale]/organizer/events/[id]/registrations/[registrationId]">) {
  const tAuth = await getTranslations("Auth");
  return (
    <Suspense
      fallback={<p className="mx-auto max-w-4xl px-4 py-14 text-subtle">{tAuth("loading")}</p>}
    >
      <RegistrationDetailContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function RegistrationDetailContent({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const [{ id, registrationId }, sp] = await Promise.all([params, searchParams]);
  const [t, tQuestions, tVehicle, tMods, tReasons, tZones, tRemoval, locale, organizer] = await Promise.all([
    getTranslations("Applications"),
    getTranslations("Questions"),
    getTranslations("Vehicle"),
    getTranslations("Mods"),
    getTranslations("RejectionReason"),
    getTranslations("Zones"),
    getTranslations("Removal"),
    getLocale(),
    getMyOrganizerForEvent(id),
  ]);
  if (!organizer) notFound();
  const [event, reg] = await Promise.all([
    getMyEvent(organizer.id, id),
    getRegistrationDetail(registrationId),
  ]);
  if (!event || !reg || reg.event_id !== event.id) notFound();

  // Navigace v rámci seznamu, ze kterého pořadatel přišel (stejný filtr a řazení)
  const status =
    typeof sp.status === "string" && (STATUSES as string[]).includes(sp.status)
      ? (sp.status as RegistrationStatus | "all")
      : "pending";
  const verifiedOnly = sp.verified === "1";
  const sort: RegistrationSort = sp.sort === "rating" ? "rating" : "time";
  const zoneFilter =
    typeof sp.zone === "string" && /^[0-9a-f-]{36}$/i.test(sp.zone) ? sp.zone : undefined;
  const listQuery = {
    status,
    ...(verifiedOnly ? { verified: "1" } : {}),
    ...(sort === "rating" ? { sort: "rating" } : {}),
    ...(zoneFilter ? { zone: zoneFilter } : {}),
  };
  const [{ rows: order }, questions, zones] = await Promise.all([
    listEventRegistrations(event.id, {
      status,
      verifiedOnly,
      verifiedFirst: event.verified_priority,
      sort,
      withCovers: false,
      zoneId: zoneFilter,
    }),
    getEventQuestions(event.id),
    getEventZonesWithCounts(event.id),
  ]);
  const zoneChoices = zones.map((z) => ({
    id: z.id,
    name: z.name,
    left: z.capacity === null ? null : Math.max(0, z.capacity - z.approved),
  }));
  const answers = (reg.answers ?? {}) as Record<string, unknown>;
  const index = order.findIndex((r) => r.id === reg.id);
  const others = order.filter((r) => r.id !== reg.id);
  const next = index >= 0 ? order[index + 1] : others[0];
  const prev = index > 0 ? order[index - 1] : undefined;
  const detailHref = (regId: string) => ({
    pathname: `/organizer/events/${event.id}/registrations/${regId}`,
    query: listQuery,
  });
  const qs = new URLSearchParams(listQuery).toString();
  const nextHref = next
    ? `/${locale}/organizer/events/${event.id}/registrations/${next.id}?${qs}`
    : null;

  const v = reg.vehicle;
  const a = reg.applicant;
  const name = a?.display_name ?? a?.username ?? "—";
  const specs: Array<[string, string]> = v
    ? [
        [tVehicle("typeLabel"), tVehicle(`types.${v.type}`)],
        [tVehicle("categoryLabel"), tVehicle(`categories.${v.category}`)],
        ...(v.year ? [[tVehicle("yearLabel"), String(v.year)] as [string, string]] : []),
        ...(v.engine ? [[tVehicle("engineLabel"), v.engine] as [string, string]] : []),
        ...(v.power_hp
          ? [[t("power"), `${v.power_hp} k / ${hpToKw(v.power_hp)} kW`] as [string, string]]
          : []),
      ]
    : [];

  return (
    <PageShell
      title={v ? `${v.make} ${v.model}` : t("detailTitle")}
      subtitle={
        <span className="flex flex-wrap items-center gap-3">
          <Link
            href={{ pathname: `/organizer/events/${event.id}/registrations`, query: listQuery }}
            className={textLinkClass}
          >
            {t("backToList")}
          </Link>
          <RegistrationStatusBadge status={reg.status} />
          <span className="text-sm font-semibold text-ink">{tZones("regNumber", { number: reg.reg_number })}</span>
          {v?.visibility === "private" ? (
            <span className="rounded-full bg-ink px-2.5 py-0.5 text-xs font-semibold text-white">
              {t("privateVehicle")}
            </span>
          ) : null}
        </span>
      }
    >
      <div className="flex flex-col gap-6">
        <nav className="flex items-center justify-between gap-3 text-sm" aria-label={t("navLabel")}>
          {prev ? (
            <Link href={detailHref(prev.id)} className={textLinkClass}>
              ← {t("prev")}
            </Link>
          ) : (
            <span />
          )}
          {index >= 0 ? (
            <span className="text-subtle">{t("position", { current: index + 1, total: order.length })}</span>
          ) : null}
          {next ? (
            <Link href={detailHref(next.id)} className={textLinkClass}>
              {t("next")} →
            </Link>
          ) : (
            <span className="text-subtle">{t("lastOne")}</span>
          )}
        </nav>
        <Card>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">{t("decisionTitle")}</h2>
            {reg.status !== "cancelled" ? (
              <span className="flex items-center gap-2 text-sm text-subtle">
                {t("ratingLabel")}
                <StarRating key={reg.id} registrationId={reg.id} initial={reg.review?.rating ?? null} />
              </span>
            ) : null}
          </div>
          {reg.status === "rejected" ? (
            <p className="mb-4 text-sm text-ink-soft">
              {t("rejectedWith", { reason: tReasons(reg.rejection_reason ?? "other") })}
              {reg.decision_message ? ` „${reg.decision_message}“` : ""}
            </p>
          ) : null}
          {reg.status === "approved" && event.confirm_days_before ? (
            <p
              className={
                reg.attendance_confirmed_at
                  ? "mb-4 text-sm font-semibold text-success"
                  : "mb-4 text-sm text-ink-soft"
              }
            >
              {reg.attendance_confirmed_at
                ? t("attendanceConfirmedAt", {
                    date: formatDateTime(reg.attendance_confirmed_at, locale, event.timezone),
                  })
                : reg.confirm_requested_at
                  ? t("attendanceWaiting")
                  : t("attendanceNotYet", { count: event.confirm_days_before })}
            </p>
          ) : null}
          {zones.length || event.payment_required ? (
            <div className="mb-5 border-b border-line pb-5">
              <RegistrationZone
                key={reg.id}
                registrationId={reg.id}
                status={reg.status}
                zoneId={reg.zone_id}
                offeredZoneId={reg.offered_zone_id}
                offerMessage={reg.offer_message}
                zones={zoneChoices}
                paymentRequired={event.payment_required}
                paidAt={reg.paid_at}
              />
            </div>
          ) : null}
          <RegistrationDecision
            key={reg.id}
            registrationId={reg.id}
            status={reg.status}
            draftStatus={reg.review?.draft_status ?? null}
            holdDecisions={event.hold_decisions}
            nextHref={nextHref}
          />
        </Card>

        <Card>
          <h2 className="mb-3 text-lg font-semibold">{tRemoval("title")}</h2>
          <RemoveActions
            key={reg.id}
            kind="registration"
            id={reg.id}
            canCancel={reg.status !== "cancelled"}
            afterDeleteHref={`/organizer/events/${event.id}/registrations`}
          />
        </Card>

        <Card>
          <h2 className="mb-1 text-lg font-semibold">{t("infoTitle")}</h2>
          <p className="mb-4 text-sm text-subtle">{t("infoHint")}</p>
          <RequestInfo
            key={reg.id}
            registrationId={reg.id}
            request={reg.info_request}
            requestedAt={reg.info_requested_at}
            reply={reg.info_reply}
            repliedAt={reg.info_replied_at}
            canRequest={reg.status === "pending" || reg.status === "waitlist"}
          />
        </Card>

        {questions.length ? (
          <Card>
            <h2 className="mb-4 text-lg font-semibold">{tQuestions("answersTitle")}</h2>
            <dl className="grid gap-4 sm:grid-cols-2">
              {questions.map((q) => {
                const value = formatAnswer(answers[q.id], q.kind, {
                  yes: tQuestions("yes"),
                  no: tQuestions("no"),
                });
                return (
                  <div key={q.id}>
                    <dt className="text-sm text-subtle">{q.label}</dt>
                    <dd className="font-semibold text-ink">{value || "—"}</dd>
                  </div>
                );
              })}
            </dl>
          </Card>
        ) : null}

        {v?.photos.length ? (
          <PhotoGrid
            photos={v.photos.map((p) => ({ id: p.id, thumb: p.md, medium: p.md, full: p.lg ?? p.md }))}
            alt={`${v.make} ${v.model}`}
          />
        ) : (
          <p className="rounded-card bg-muted p-6 text-ink-soft">{t("noPhotos")}</p>
        )}

        <Card>
          <h2 className="mb-4 text-lg font-semibold">{t("vehicleTitle")}</h2>
          <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {specs.map(([label, value]) => (
              <div key={label}>
                <dt className="text-sm text-subtle">{label}</dt>
                <dd className="font-semibold text-ink">{value}</dd>
              </div>
            ))}
          </dl>
          {v?.description ? (
            <p className="mt-5 whitespace-pre-line text-ink-soft">{v.description}</p>
          ) : null}
          {v?.story ? (
            <details className="mt-4">
              <summary className="cursor-pointer text-sm font-semibold text-ink">{t("story")}</summary>
              <p className="mt-2 whitespace-pre-line text-ink-soft">{v.story}</p>
            </details>
          ) : null}
          {v?.mods.length ? (
            <ul className="mt-5 divide-y divide-line rounded-control border border-line">
              {v.mods.map((m) => (
                <li key={m.id} className="flex gap-4 px-4 py-2.5 text-sm">
                  <span className="w-32 shrink-0 text-subtle">{tMods(`categories.${m.category}`)}</span>
                  <span className="text-ink">{m.description}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </Card>

        <Card>
          <h2 className="mb-4 text-lg font-semibold">{t("applicantTitle")}</h2>
          <div className="flex items-center gap-4">
            <Avatar url={a?.avatarUrl ?? null} name={name} size={56} />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-semibold text-ink">{name}</p>
                {a?.verified_at ? <Badge>Verified</Badge> : null}
              </div>
              <p className="text-sm text-subtle">
                @{a?.username ?? "—"}
                {a?.city || a?.country
                  ? ` · ${[a?.city, a?.country ? countryName(a.country, locale) : null].filter(Boolean).join(", ")}`
                  : ""}
              </p>
            </div>
          </div>
          <dl className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-sm text-subtle">{t("phone")}</dt>
              <dd>
                <a href={`tel:${reg.contact_phone}`} className={textLinkClass}>
                  {reg.contact_phone}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-sm text-subtle">{t("email")}</dt>
              <dd className="break-all">
                <a href={`mailto:${reg.contact_email}`} className={textLinkClass}>
                  {reg.contact_email}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-sm text-subtle">{t("submittedAt")}</dt>
              <dd className="font-semibold text-ink">
                {formatDateTime(reg.created_at, locale, event.timezone)}
              </dd>
            </div>
            {reg.otherRegistrations > 0 ? (
              <div>
                <dt className="text-sm text-subtle">{t("otherRegistrationsLabel")}</dt>
                <dd className="font-semibold text-ink">
                  {t("otherRegistrations", { count: reg.otherRegistrations })}
                </dd>
              </div>
            ) : null}
          </dl>
          {reg.message ? (
            <div className="mt-5 rounded-control bg-muted px-4 py-3">
              <p className="text-sm text-subtle">{t("messageFromApplicant")}</p>
              <p className="mt-1 whitespace-pre-line text-ink">{reg.message}</p>
            </div>
          ) : null}
        </Card>

        <Card>
          <h2 className="mb-1 text-lg font-semibold">{t("noteTitle")}</h2>
          <p className="mb-4 text-sm text-subtle">{t("noteHint")}</p>
          <RegistrationNote registrationId={reg.id} initial={reg.note} />
        </Card>
      </div>
    </PageShell>
  );
}
