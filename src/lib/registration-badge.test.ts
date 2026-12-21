import { describe, expect, it } from "vitest";
import { cardRegistrationBadge } from "./registration-window";

const now = new Date("2026-11-22T12:00:00Z");
const base = {
  status: "published" as const,
  access: "public" as const,
  starts_at: "2026-12-04T09:00:00Z",
  registration_opens_at: "2026-11-20T09:00:00Z",
  registration_verified_opens_at: null,
  registration_closes_at: null,
};

describe("štítek registrace na kartě eventu", () => {
  it("otevřená registrace (obsazenost se veřejně neukazuje)", () => {
    expect(cardRegistrationBadge(base, now)).toEqual({ kind: "open" });
  });
  it("před otevřením ukáže datum", () => {
    expect(cardRegistrationBadge({ ...base, registration_opens_at: "2026-11-25T09:00:00Z" }, now)).toEqual({
      kind: "soon",
      opensAt: "2026-11-25T09:00:00Z",
    });
  });
  it("po uzávěrce, u zrušeného a bez nastavené registrace nic", () => {
    expect(cardRegistrationBadge({ ...base, registration_closes_at: "2026-11-21T09:00:00Z" }, now)).toBeNull();
    expect(cardRegistrationBadge({ ...base, status: "cancelled" }, now)).toBeNull();
    expect(cardRegistrationBadge({ ...base, registration_opens_at: null }, now)).toBeNull();
  });
});
