import { Suspense } from "react";
import { RichText } from "@/components/ui/rich-text";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { Link, redirect } from "@/i18n/navigation";
import { formatEventDates } from "@/lib/dates";
import { getEventBySlug } from "@/lib/data/events";
import {
  getMyRegistrationsForEvent,
  getRegistrationFormContext,
} from "@/lib/data/registrations";
import { registrationWindow } from "@/lib/registration-window";
import { getEventQuestions } from "@/lib/data/questions";
import { translateTexts } from "@/lib/translate";
import { getEventZones } from "@/lib/data/zones";
import { PageShell } from "@/components/page-shell";
import { RegistrationForm } from "@/components/registrations/registration-form";
import { Alert } from "@/components/ui/alert";
import { buttonClasses } from "@/components/ui/button";
import { textLinkClass } from "@/components/auth/auth-shell";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Registration");
  return { title: t("formTitle"), robots: { index: false } };
}

export default async function RegisterPage({
  params,
}: PageProps<"/[locale]/e/[slug]/register">) {
  const tAuth = await getTranslations("Auth");
  return (
    <Suspense
      fallback={<p className="mx-auto max-w-2xl px-4 py-14 text-subtle">{tAuth("loading")}</p>}
    >
      <RegisterContent params={params} />
    </Suspense>
  );
}

async function RegisterContent({
  params,
}: {
  params: PageProps<"/[locale]/e/[slug]/register">["params"];
}) {
  const { slug } = await params;
  const [t, tEvents, locale, event, ctx] = await Promise.all([
    getTranslations("Registration"),
    getTranslations("Events"),
    getLocale(),
    getEventBySlug(decodeURIComponent(slug)),
    getRegistrationFormContext(),
  ]);
  if (!event) notFound();
  if (!ctx) {
    return redirect({
      href: { pathname: "/login", query: { next: `/${locale}/e/${event.slug}/register` } },
      locale,
    });
  }

  const back = (
    <Link href={`/e/${event.slug}`} className={textLinkClass}>
      ← {event.title}, {formatEventDates(event.starts_at, event.ends_at, locale, event.timezone)}
    </Link>
  );

  const win = registrationWindow(event, ctx.isVerified);
  let blocker: React.ReactNode = null;
  if (win.kind !== "open") {
    blocker = <Alert tone="info">{t("notOpenNow")}</Alert>;
  } else if (!ctx.username) {
    blocker = (
      <div className="flex flex-col items-start gap-4">
        <Alert tone="info">{t("needsUsername")}</Alert>
        <Link href="/account/profile" className={buttonClasses("secondary")}>
          {t("finishProfile")}
        </Link>
      </div>
    );
  } else if (ctx.vehicles.length === 0) {
    blocker = (
      <div className="flex flex-col items-start gap-4">
        <Alert tone="info">{t("needsVehicle")}</Alert>
        <Link href="/garage/new" className={buttonClasses("secondary")}>
          {t("addVehicle")}
        </Link>
      </div>
    );
  }

  const [mine, questions, zones] = blocker
    ? [[], [], []]
    : await Promise.all([
        getMyRegistrationsForEvent(event.id),
        getEventQuestions(event.id),
        getEventZones(event.id),
      ]);
  const taken = new Set(mine.filter((r) => r.status !== "cancelled").map((r) => r.vehicle_id));
  const vehicles = ctx.vehicles.map((v) => ({ ...v, alreadyRegistered: taken.has(v.id) }));
  if (!blocker && vehicles.every((v) => v.alreadyRegistered)) {
    blocker = <Alert tone="info">{t("allRegistered")}</Alert>;
  }

  // Důležité informace pro vystavovatele – musí je vidět PŘED odesláním přihlášky
  const exhibitorInfo = event.exhibitor_info
    ? ((await translateTexts([event.exhibitor_info], locale === "en" ? "en" : "cs"))?.[0]?.text || event.exhibitor_info)
    : null;

  return (
    <PageShell title={t("formTitle")} subtitle={back}>
      {exhibitorInfo ? (
        <section className="mb-8 rounded-card border-l-4 border-accent bg-muted p-5">
          <p className="font-display text-xl font-extrabold text-ink uppercase">{tEvents("exhibitorInfoTitle")}</p>
          <RichText text={exhibitorInfo} className="mt-2 leading-relaxed text-ink" />
        </section>
      ) : null}
      {blocker ?? (
        <RegistrationForm
          eventId={event.id}
          vehicles={vehicles}
          email={ctx.email}
          phone={ctx.lastPhone}
          minPhotos={event.min_photos}
          profilePrivate={ctx.profilePrivate}
          selectionCriteria={event.selection_criteria}
          questions={questions}
          zones={zones}
        />
      )}
    </PageShell>
  );
}
