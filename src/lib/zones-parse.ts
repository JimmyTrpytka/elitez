/** Kontrola zón z editoru (zones_json) před uložením. Bez závislostí → testy. */

export const MAX_ZONES = 10;

export type ParsedZone = {
  id: string | null;
  name: string;
  capacity: number | null;
  approved_body: string | null;
  approved_body_en: string | null;
  paid_body: string | null;
  paid_body_en: string | null;
};

const UUID = /^[0-9a-f-]{36}$/i;

function optText(v: unknown, max: number): string | null | undefined {
  if (typeof v !== "string") return null;
  const t = v.trim();
  if (!t) return null;
  return t.length > max ? undefined : t;
}

export function parseZonesJson(raw: string): { ok: true; items: ParsedZone[] } | { ok: false } {
  if (!raw.trim()) return { ok: true, items: [] };
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return { ok: false };
  }
  if (!Array.isArray(data) || data.length > MAX_ZONES) return { ok: false };
  const items: ParsedZone[] = [];
  const names = new Set<string>();
  for (const z of data) {
    if (!z || typeof z !== "object") return { ok: false };
    const r = z as Record<string, unknown>;
    const name = typeof r.name === "string" ? r.name.trim() : "";
    // Prázdný řádek (bez názvu) se tiše vynechá
    if (!name) continue;
    if (name.length > 60) return { ok: false };
    const key = name.toLocaleLowerCase("cs");
    if (names.has(key)) return { ok: false };
    names.add(key);

    const capRaw = typeof r.capacity === "string" ? r.capacity.trim() : typeof r.capacity === "number" ? String(r.capacity) : "";
    let capacity: number | null = null;
    if (capRaw) {
      if (!/^\d+$/.test(capRaw)) return { ok: false };
      capacity = Number(capRaw);
      if (capacity < 1 || capacity > 10000) return { ok: false };
    }
    const texts = {
      approved_body: optText(r.approved_body, 3000),
      approved_body_en: optText(r.approved_body_en, 3000),
      paid_body: optText(r.paid_body, 3000),
      paid_body_en: optText(r.paid_body_en, 3000),
    };
    if (Object.values(texts).some((v) => v === undefined)) return { ok: false };
    items.push({
      id: typeof r.id === "string" && UUID.test(r.id) ? r.id : null,
      name,
      capacity,
      approved_body: texts.approved_body ?? null,
      approved_body_en: texts.approved_body_en ?? null,
      paid_body: texts.paid_body ?? null,
      paid_body_en: texts.paid_body_en ?? null,
    });
  }
  return { ok: true, items };
}
