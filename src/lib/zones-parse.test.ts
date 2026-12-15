import { describe, expect, it } from "vitest";
import { parseZonesJson } from "./zones-parse";

describe("parseZonesJson", () => {
  it("prázdné = žádné zóny", () => {
    expect(parseZonesJson("")).toEqual({ ok: true, items: [] });
  });
  it("zóny s limitem i bez, prázdný řádek se vynechá", () => {
    const res = parseZonesJson(
      JSON.stringify([
        { name: " Hala ", capacity: "120", approved_body: "Příjezd v pátek" },
        { name: "Venek", capacity: "" },
        { name: "  " },
      ]),
    );
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.items).toHaveLength(2);
    expect(res.items[0]).toMatchObject({ name: "Hala", capacity: 120, approved_body: "Příjezd v pátek", paid_body: null });
    expect(res.items[1]).toMatchObject({ name: "Venek", capacity: null });
  });
  it("odmítne stejný název dvakrát", () => {
    expect(parseZonesJson(JSON.stringify([{ name: "Hala" }, { name: "hala" }])).ok).toBe(false);
  });
  it("odmítne nesmyslný limit", () => {
    expect(parseZonesJson(JSON.stringify([{ name: "Hala", capacity: "abc" }])).ok).toBe(false);
    expect(parseZonesJson(JSON.stringify([{ name: "Hala", capacity: "0" }])).ok).toBe(false);
  });
  it("zachová id existující zóny", () => {
    const id = "00000000-0000-4000-d000-0000000000a1";
    const res = parseZonesJson(JSON.stringify([{ id, name: "Hala" }]));
    expect(res.ok && res.items[0].id).toBe(id);
  });
});
