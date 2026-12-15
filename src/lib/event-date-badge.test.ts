import { describe, expect, it } from "vitest";
import { eventDateBadge as dateParts } from "./dates";

const tz = "Europe/Prague";

describe("dateParts (štítek data na kartě)", () => {
  it("jednodenní akce", () => {
    expect(dateParts("2027-06-19T08:00:00Z", "2027-06-19T18:00:00Z", "cs", tz)).toMatchObject({ day: "19.", multiDay: false });
  });
  it("dvoudenní akce ve stejném měsíci", () => {
    const p = dateParts("2027-06-19T08:00:00Z", "2027-06-20T16:00:00Z", "cs", tz);
    expect(p.day).toBe("19–20");
    expect(p.month).not.toContain("–");
  });
  it("přes konec měsíce", () => {
    const p = dateParts("2027-10-31T08:00:00Z", "2027-11-01T16:00:00Z", "cs", tz);
    expect(p.day).toBe("31–1");
    expect(p.month).toContain("–");
  });
  it("konec po půlnoci UTC, ale stejný pražský den", () => {
    expect(dateParts("2027-06-19T08:00:00Z", "2027-06-19T21:30:00Z", "cs", tz).multiDay).toBe(false);
  });
});
