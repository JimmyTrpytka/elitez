import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { formatDateTime } from "@/lib/dates";
import { createClient } from "@/lib/supabase/server";
import { PageShell } from "@/components/page-shell";
import { DeleteEventButton } from "@/components/admin/moderation-buttons";
import { textLinkClass } from "@/components/auth/auth-shell";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("AdminModeration");
  return { title: t("eventsTitle"), robots: { index: false } };
}

export default async function AdminEventsPage() {
  const [t, tAuth] = await Promise.all([getTranslations("AdminModeration"), getTranslations("Auth")]);
  return (
    <PageShell
      width="lg"
      title={t("eventsTitle")}
      subtitle={
        <Link href="/account" className={textLinkClass}>
          {t("backToAccount")}
        </Link>
      }
    >
      <Suspense fallback={<p className="text-subtle">{tAuth("loading")}</p>}>
        <EventsList />
      </Suspense>
    </PageShell>
  );
}

/** Všechny eventy (i koncepty) – jen pro admina (kontroluje databáze). */
async function EventsList() {
  const [t, tStatus, locale, supabase] = await Promise.all([
    getTranslations("AdminModeration"),
    getTranslations("EventStatus"),
    getLocale(),
    createClient(),
  ]);
  if (!supabase) notFound();
  const { data, error } = await supabase.rpc("admin_list_events");
  if (error) notFound();
  const events = data ?? [];

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-ink-soft">{t("eventsIntro")}</p>
      <ul className="flex flex-col gap-3">
        {events.map((e) => (
          <li
            key={e.id}
            className="flex flex-col gap-3 rounded-card border border-line p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0">
              <Link href={`/e/${e.slug}`} className="font-semibold text-ink hover:underline">
                {e.title}
              </Link>
              <p className="mt-0.5 text-sm text-subtle">
                {[
                  formatDateTime(e.starts_at, locale),
                  e.organizer_name,
                  tStatus(e.status),
                  t("registrations", { count: Number(e.registrations) }),
                ].join(" · ")}
              </p>
            </div>
            <DeleteEventButton eventId={e.id} title={e.title} registrations={Number(e.registrations)} />
          </li>
        ))}
      </ul>
    </div>
  );
}
