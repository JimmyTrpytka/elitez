import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { createClient } from "@/lib/supabase/server";
import { PageShell } from "@/components/page-shell";
import { DeleteOrganizerButton } from "@/components/admin/moderation-buttons";
import { textLinkClass } from "@/components/auth/auth-shell";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("AdminModeration");
  return { title: t("organizersTitle"), robots: { index: false } };
}

export default async function AdminOrganizersPage() {
  const [t, tAuth] = await Promise.all([getTranslations("AdminModeration"), getTranslations("Auth")]);
  return (
    <PageShell
      width="lg"
      title={t("organizersTitle")}
      subtitle={
        <Link href="/account" className={textLinkClass}>
          {t("backToAccount")}
        </Link>
      }
    >
      <Suspense fallback={<p className="text-subtle">{tAuth("loading")}</p>}>
        <OrganizersList />
      </Suspense>
    </PageShell>
  );
}

/** Všichni pořadatelé – jen pro admina (kontroluje databáze). */
async function OrganizersList() {
  const [t, supabase] = await Promise.all([getTranslations("AdminModeration"), createClient()]);
  if (!supabase) notFound();
  const { data, error } = await supabase.rpc("admin_list_organizers");
  if (error) notFound();
  const organizers = data ?? [];

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-ink-soft">{t("organizersIntro")}</p>
      <ul className="flex flex-col gap-3">
        {organizers.map((o) => (
          <li
            key={o.id}
            className="flex flex-col gap-3 rounded-card border border-line p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0">
              <Link href={`/o/${o.slug}`} className="font-semibold text-ink hover:underline">
                {o.name}
              </Link>
              <p className="mt-0.5 text-sm text-subtle">
                {[
                  o.is_crew ? t("crewOrganizer") : t("personOrganizer"),
                  o.owner_username ? `@${o.owner_username}` : null,
                  o.status === "approved" ? null : t("organizerSuspended"),
                  t("events", { count: Number(o.events) }),
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </div>
            <DeleteOrganizerButton organizerId={o.id} name={o.name} events={Number(o.events)} />
          </li>
        ))}
      </ul>
    </div>
  );
}
