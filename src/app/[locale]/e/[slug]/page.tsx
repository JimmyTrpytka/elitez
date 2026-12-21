import { Suspense } from "react";
import { RichText } from "@/components/ui/rich-text";
import type { Metadata } from "next";
import { translateTexts } from "@/lib/translate";
import { getEventShare, shareMetadata } from "@/lib/data/share";
import { ShareButton } from "@/components/share-button";
import { SocialLinks } from "@/components/social/social-links";
import { AddToCalendar } from "@/components/events/add-to-calendar";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { countryName } from "@/lib/countries";
import { formatDateTime, formatEventDates, formatTime, hasEnded } from "@/lib/dates";
import { getEventBySlug } from "@/lib/data/events";
import { countPendingRegistrations } from "@/lib/data/registrations";
import { listMyOrganizers } from "@/lib/organizer/current";
import { EventMap } from "@/components/events/event-map";
import { RegistrationBox } from "@/components/registrations/registration-box";
import { MediaSection } from "@/components/media/media-section";
import { listEventCohosts } from "@/lib/data/cohosts";
import { EventCohostBox } from "@/components/cohosts/event-cohost-box";
import { EventGallerySection } from "@/components/gallery/event-gallery-section";
import { EventAccessBadge, EventStatusBadge } from "@/components/events/status-badge";
import { Alert } from "@/components/ui/alert";
import { photoSrcSet } from "@/lib/images/srcset";
import { DisplayHeading } from "@/components/brand";
import { buttonClasses } from "@/components/ui/button";

export async function generateMetadata({ params }: PageProps<"/[locale]/e/[slug]">): Promise<Metadata> {
  const [{ slug }, t] = await Promise.all([params, getTranslations("Events")]);
  return shareMetadata(await getEventShare(slug), t("detailMetaTitle"));
}

export default async function EventDetailPage({ params, searchParams }: PageProps<"/[locale]/e/[slug]">) {
  const tAuth = await getTranslations("Auth");
  return (
    <Suspense fallback={<p className="mx-auto max-w-5xl px-4 py-14 text-subtle">{tAuth("loading")}</p>}>
      <EventDetail params={params} searchParams={searchParams} />
    </Suspense>
  );
}

function TextBlock({ title, text }: { title: string; text: string | null }) {
  if (!text) return null;
  return (
    <section className="mb-12">
      <h2 className="mb-4 font-display text-3xl font-extrabold text-white uppercase">{title}</h2>
      <RichText text={text} className="max-w-3xl leading-relaxed text-white/75" />
    </section>
  );
}

async function EventDetail({
  params,
  searchParams,
}: {
  params: PageProps<"/[locale]/e/[slug]">["params"];
  searchParams: PageProps<"/[locale]/e/[slug]">["searchParams"];
}) {
  const [{ slug }, { original }] = await Promise.all([params, searchParams]);
  const [t, tCat, locale, event, organizer] = await Promise.all([
    getTranslations("Events"),
    getTranslations("EventCategory"),
    getLocale(),
    getEventBySlug(decodeURIComponent(slug)),
    listMyOrganizers(),
  ]);
  // RLS: koncept a event na pozvánky vrátí databáze jen pořadateli
  if (!event) notFound();

  // Automatický překlad textů eventu do jazyka čtenáře (DeepL, s mezipamětí)
  const showOriginal = original === "1";
  const isOrganizer = organizer.some((o) => o.id === event.organizer_id);
  // Překlad, počet čekajících přihlášek a spolupořadatelé najednou (dřív jedno po druhém)
  const [translated, pendingCount, cohosts] = await Promise.all([
    showOriginal
      ? null
      : translateTexts(
          [
            event.description ?? "",
            event.program ?? "",
            event.selection_criteria ?? "",
            event.rules ?? "",
            event.exhibitor_info ?? "",
            event.tickets_note ?? "",
          ],
          locale === "en" ? "en" : "cs",
        ),
    isOrganizer ? countPendingRegistrations([event.id]).then((c) => c[event.id] ?? 0) : 0,
    listEventCohosts(event.id),
  ]);
  const anyTranslated = Boolean(translated?.some((x) => x.translated));
  const sourceLang = translated?.find((x) => x.translated)?.sourceLang ?? null;
  const texts = {
    description: translated?.[0]?.text || event.description,
    program: translated?.[1]?.text || event.program,
    selection: translated?.[2]?.text || event.selection_criteria,
    rules: translated?.[3]?.text || event.rules,
    exhibitor: translated?.[4]?.text || event.exhibitor_info,
    ticketsNote: translated?.[5]?.text || event.tickets_note,
  };
  const acceptedCohosts = cohosts.filter((c) => c.status === "accepted");

  const place = [event.venue_name, event.venue_address, event.country ? countryName(event.country, locale) : null]
    .filter(Boolean)
    .join(", ");
  // Navigace: podle souřadnic z mapy, jinak podle adresy
  const navigateUrl =
    event.lat !== null && event.lng !== null
      ? `https://www.google.com/maps/dir/?api=1&destination=${event.lat},${event.lng}`
      : place
        ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(place)}`
        : null;

  const facts: Array<[string, string] | [string, string, string | null]> = [
    [
      t("when"),
      `${formatEventDates(event.starts_at, event.ends_at, locale, event.timezone)}, ${formatTime(event.starts_at, locale, event.timezone)}–${formatTime(event.ends_at, locale, event.timezone)}`,
    ],
    ...(place ? [[t("where"), place, navigateUrl] as [string, string, string | null]] : []),
    [t("category"), tCat(event.category)],
    ...(event.capacity ? [[t("capacity"), t("capacityValue", { count: event.capacity })] as [string, string]] : []),
    ...(event.registration_opens_at
      ? [
          [t("registrationOpens"), formatDateTime(event.registration_opens_at, locale, event.timezone)] as [
            string,
            string,
          ],
        ]
      : []),
    ...(event.registration_closes_at
      ? [
          [t("registrationCloses"), formatDateTime(event.registration_closes_at, locale, event.timezone)] as [
            string,
            string,
          ],
        ]
      : []),
    ...(event.registration_verified_opens_at && event.verified_head_start_hours > 0
      ? [
          [t("verifiedOpens"), formatDateTime(event.registration_verified_opens_at, locale, event.timezone)] as [
            string,
            string,
          ],
        ]
      : []),
  ];

  return (
    <article className="flex-1 bg-night pb-20 text-night-text">
      {/* Úvodní fotka s názvem */}
      <header className="relative overflow-hidden">
        {event.cover.lg ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={event.cover.lg}
            {...photoSrcSet(event.cover.md, event.cover.lg)}
            fetchPriority="high"
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-70"
          />
        ) : null}
        <div aria-hidden className="glow-accent absolute inset-0" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-night via-night/60 to-night/10" />
        <div className="relative mx-auto flex min-h-[56svh] w-full max-w-5xl flex-col justify-end px-4 pt-24 pb-10 sm:min-h-[64svh] sm:px-6">
          <div className="reveal mb-4 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-accent px-3 py-1 text-xs font-bold tracking-[0.12em] text-ink uppercase">
              {formatEventDates(event.starts_at, event.ends_at, locale, event.timezone)}
            </span>
            <EventAccessBadge access={event.access} />
            {isOrganizer ? <EventStatusBadge status={event.status} /> : null}
          </div>
          <DisplayHeading as="h1" size="lg" className="reveal reveal-delay-1 text-white">
            {event.title}
          </DisplayHeading>
          {event.organizerName && acceptedCohosts.length ? (
            <p className="reveal reveal-delay-2 mt-3 text-white/70">
              {t("organizedByMany")}{" "}
              {[{ name: event.organizerName, slug: event.organizerSlug }, ...acceptedCohosts].map((o, i) => (
                <span key={o.slug ?? i}>
                  {i > 0 ? <span className="text-accent"> × </span> : null}
                  {o.slug ? (
                    <Link
                      href={`/o/${o.slug}`}
                      className="font-semibold text-white underline decoration-accent decoration-2 underline-offset-4"
                    >
                      {o.name}
                    </Link>
                  ) : (
                    o.name
                  )}
                </span>
              ))}
            </p>
          ) : event.organizerName ? (
            <p className="reveal reveal-delay-2 mt-3 text-white/70">
              {event.organizerSlug ? (
                <Link
                  href={`/o/${event.organizerSlug}`}
                  className="underline decoration-accent decoration-2 underline-offset-4 hover:text-white"
                >
                  {t("organizedBy", { name: event.organizerName })}
                </Link>
              ) : (
                t("organizedBy", { name: event.organizerName })
              )}
            </p>
          ) : null}
        </div>
      </header>

      <div className="mx-auto w-full max-w-5xl px-4 sm:px-6">
        <div className="mb-8 flex flex-wrap gap-3">
          {event.status !== "cancelled" && !hasEnded(event.ends_at) ? <AddToCalendar event={event} /> : null}
          <ShareButton title={event.title} />
          <SocialLinks links={event} className="items-center" />
        </div>
        <EventCohostBox event={event} myOrganizers={organizer} cohosts={cohosts} />
        {isOrganizer ? (
          <div className="mb-8 flex flex-wrap gap-3">
            {event.status !== "draft" ? (
              <Link href={`/organizer/events/${event.id}/registrations`} className={buttonClasses("primary")}>
                {t("registrations")}
                {pendingCount > 0 ? (
                  <span className="rounded-full bg-ink px-2 py-0.5 text-xs font-bold text-accent">
                    {t("pendingCount", { count: pendingCount })}
                  </span>
                ) : null}
              </Link>
            ) : null}
            <Link href={`/organizer/events/${event.id}`} className={buttonClasses("light")}>
              {t("manage")}
            </Link>
          </div>
        ) : null}

        {event.status === "cancelled" ? (
          <div className="mb-8">
            <Alert tone="error">{t("cancelledNotice")}</Alert>
          </div>
        ) : null}

        {anyTranslated || showOriginal ? (
          <p className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-night-subtle">
            <span aria-hidden>🌐</span>
            {showOriginal ? t("showingOriginal") : t("autoTranslated", { lang: sourceLang ?? "" })}
            <Link
              href={showOriginal ? `/e/${event.slug}` : { pathname: `/e/${event.slug}`, query: { original: "1" } }}
              className="font-semibold text-white underline decoration-accent decoration-2 underline-offset-4"
            >
              {showOriginal ? t("showTranslation") : t("showOriginal")}
            </Link>
          </p>
        ) : null}

        {texts.description ? (
          <RichText text={texts.description} className="mb-10 max-w-3xl text-lg leading-relaxed text-white/80" />
        ) : null}

        <dl className="mb-12 grid gap-x-8 gap-y-6 border-y border-white/10 py-8 sm:grid-cols-2">
          {facts.map(([label, value, href]) => (
            <div key={label}>
              <dt className="text-xs font-semibold tracking-[0.18em] text-night-subtle uppercase">{label}</dt>
              <dd className="mt-1 text-lg font-semibold text-white">{value}</dd>
              {href ? (
                <dd className="mt-2">
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent underline decoration-accent/50 decoration-2 underline-offset-4 hover:decoration-accent"
                  >
                    {t("navigate")} <span aria-hidden>↗</span>
                  </a>
                </dd>
              ) : null}
            </div>
          ))}
        </dl>

        {event.tickets_url && event.status === "published" ? (
          <section className="mb-12 flex flex-col gap-4 rounded-card bg-night-soft p-6 ring-1 ring-white/10 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div className="min-w-0">
              <p className="font-display text-3xl font-extrabold text-white uppercase">{t("ticketsTitle")}</p>
              {texts.ticketsNote ? <p className="mt-1 whitespace-pre-line text-white/75">{texts.ticketsNote}</p> : null}
            </div>
            <a
              href={event.tickets_url}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClasses("primary", "md", "shrink-0")}
            >
              {t("ticketsButton")} <span aria-hidden>↗</span>
            </a>
          </section>
        ) : null}

        {texts.exhibitor ? (
          <section className="mb-6 rounded-card border-l-4 border-accent bg-accent/10 p-6 sm:p-8">
            <p className="font-display text-2xl font-extrabold text-accent uppercase">{t("exhibitorInfoTitle")}</p>
            <RichText text={texts.exhibitor} className="mt-3 max-w-3xl leading-relaxed text-white" />
          </section>
        ) : null}

        <Suspense fallback={<div className="mb-12 h-32 rounded-card bg-night-soft" aria-hidden />}>
          <RegistrationBox event={event} />
        </Suspense>

        <Suspense fallback={null}>
          <MediaSection event={event} />
        </Suspense>

        <Suspense fallback={null}>
          <EventGallerySection eventId={event.id} title={event.title} />
        </Suspense>

        <TextBlock title={t("program")} text={texts.program} />
        <TextBlock title={t("selection")} text={texts.selection} />
        <TextBlock title={t("rules")} text={texts.rules} />

        {event.lat !== null && event.lng !== null ? (
          <section className="mb-12">
            <h2 className="mb-4 font-display text-3xl font-extrabold text-white uppercase">{t("mapTitle")}</h2>
            <EventMap lat={event.lat} lng={event.lng} label={t("mapTitle")} />
            {place ? <p className="mt-3 text-night-subtle">{place}</p> : null}
            {navigateUrl ? (
              <a href={navigateUrl} target="_blank" rel="noreferrer" className={buttonClasses("primary", "md", "mt-4")}>
                {t("navigate")}
              </a>
            ) : null}
          </section>
        ) : null}
      </div>
    </article>
  );
}
