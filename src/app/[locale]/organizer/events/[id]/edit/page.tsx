import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getMyEvent, getMyOrganizerForEvent, listMySeasons } from "@/lib/data/events";
import { PageShell } from "@/components/page-shell";
import { EventForm } from "@/components/organizer/event-form";
import { toEventFormValues } from "@/components/organizer/event-form-values";
import { getParticipantInfo } from "@/lib/data/registrations";
import { getMediaTexts } from "@/lib/data/media";
import { getEventZones, getZoneTexts } from "@/lib/data/zones";
import { getEventQuestions } from "@/lib/data/questions";
import { textLinkClass } from "@/components/auth/auth-shell";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Organizer");
  return { title: t("editEvent"), robots: { index: false } };
}

export default async function EditEventPage({
  params,
}: PageProps<"/[locale]/organizer/events/[id]/edit">) {
  const tAuth = await getTranslations("Auth");
  return (
    <Suspense
      fallback={<p className="mx-auto max-w-2xl px-4 py-14 text-subtle">{tAuth("loading")}</p>}
    >
      <EditEvent params={params} />
    </Suspense>
  );
}

async function EditEvent({
  params,
}: {
  params: PageProps<"/[locale]/organizer/events/[id]/edit">["params"];
}) {
  const { id } = await params;
  const [t, organizer] = await Promise.all([getTranslations("Organizer"), getMyOrganizerForEvent(id)]);
  if (!organizer) notFound();
  const [event, seasons] = await Promise.all([
    getMyEvent(organizer.id, id),
    listMySeasons(organizer.id),
  ]);
  if (!event) notFound();
  const [participantInfo, questions, zones, mediaTexts] = await Promise.all([
    getParticipantInfo(event.id),
    getEventQuestions(event.id),
    getEventZones(event.id),
    getMediaTexts(event.id),
  ]);
  const zoneTexts = await getZoneTexts(zones.map((z) => z.id));

  return (
    <PageShell
      title={t("editEvent")}
      subtitle={
        <Link href={`/organizer/events/${event.id}`} className={textLinkClass}>
          {t("backToEvent")}
        </Link>
      }
    >
      <EventForm
        allowCrewOnly={Boolean(organizer.crew_id)}
        values={toEventFormValues(event, participantInfo, questions, zones, zoneTexts, mediaTexts)}
        seasons={seasons.map((s) => ({ id: s.id, name: s.name, year: s.year }))}
      />
    </PageShell>
  );
}
