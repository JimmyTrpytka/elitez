import { createClient } from "@/lib/supabase/server";

export type EventZone = {
  id: string;
  name: string;
  capacity: number | null;
};

export type EventZoneWithCounts = EventZone & { approved: number; waitlist: number };

export type EventZoneTexts = {
  zone_id: string;
  approved_body: string | null;
  approved_body_en: string | null;
  paid_body: string | null;
  paid_body_en: string | null;
};

/** Zóny eventu v pořadí (RLS: kdo vidí event, vidí zóny). */
export async function getEventZones(eventId: string): Promise<EventZone[]> {
  const supabase = await createClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from("event_zones")
    .select("id, name, capacity, position, created_at")
    .eq("event_id", eventId)
    .order("position", { ascending: true })
    .order("created_at", { ascending: true });
  return (data ?? []).map((z) => ({ id: z.id, name: z.name, capacity: z.capacity }));
}

/** Zóny s počty schválených a čekajících (veřejné počty, jen viditelný event). */
export async function getEventZonesWithCounts(eventId: string): Promise<EventZoneWithCounts[]> {
  const supabase = await createClient();
  if (!supabase) return [];
  const [zones, { data: counts }] = await Promise.all([
    getEventZones(eventId),
    supabase.rpc("event_zone_counts", { p_event_id: eventId }),
  ]);
  const byId = new Map((counts ?? []).map((c) => [c.zone_id, c]));
  return zones.map((z) => ({
    ...z,
    approved: byId.get(z.id)?.approved ?? 0,
    waitlist: byId.get(z.id)?.waitlist ?? 0,
  }));
}

/** Texty zón (RLS: pořadatel všechny, schválený jen svou zónu). */
export async function getZoneTexts(zoneIds: string[]): Promise<Map<string, EventZoneTexts>> {
  const supabase = await createClient();
  if (!supabase || zoneIds.length === 0) return new Map();
  const { data } = await supabase
    .from("event_zone_texts")
    .select("zone_id, approved_body, approved_body_en, paid_body, paid_body_en")
    .in("zone_id", zoneIds);
  return new Map((data ?? []).map((t) => [t.zone_id, t]));
}

/** Text v jazyce čtenáře (anglicky, je-li vyplněný; jinak česky). */
export function localizedText(cs: string | null | undefined, en: string | null | undefined, locale: string) {
  return (locale === "en" ? en || cs : cs || en) || null;
}
