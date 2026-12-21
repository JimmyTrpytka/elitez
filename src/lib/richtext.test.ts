import { describe, expect, it } from "vitest";
import { parseRich, richToEmailHtml, stripRich } from "./richtext";

describe("formátování textu", () => {
  it("tučně, kurzíva, podtržení", () => {
    const [[line]] = parseRich("Přijeď **v pátek** a *včas*, __nutné__!");
    expect(line.segments).toEqual([
      { text: "Přijeď " },
      { text: "v pátek", bold: true },
      { text: " a " },
      { text: "včas", italic: true },
      { text: ", " },
      { text: "nutné", underline: true },
      { text: "!" },
    ]);
  });

  it("vnořené značky", () => {
    const [[line]] = parseRich("**tučně a *kurzíva* dál**");
    expect(line.segments).toEqual([
      { text: "tučně a ", bold: true },
      { text: "kurzíva", bold: true, italic: true },
      { text: " dál", bold: true },
    ]);
  });

  it("nadpis a odstavce", () => {
    const p = parseRich("# Důležité\nřádek 2\n\n\ndruhý odstavec");
    expect(p).toHaveLength(2);
    expect(p[0][0]).toEqual({ heading: true, segments: [{ text: "Důležité" }] });
    expect(p[0][1].heading).toBe(false);
  });

  it("obyčejné hvězdičky a podtržítka nechá být", () => {
    expect(stripRich("5 * 3 = 15, uživatel denis_krivon")).toBe("5 * 3 = 15, uživatel denis_krivon");
    expect(stripRich("**neuzavřené")).toBe("**neuzavřené");
  });

  it("e-mail escapuje HTML", () => {
    const html = richToEmailHtml("**<script>**");
    expect(html).toContain("<strong>&lt;script&gt;</strong>");
    expect(html).not.toContain("<script>");
  });

  it("textová verze bez značek", () => {
    expect(stripRich("# Nadpis\n**A** *b* __c__")).toBe("Nadpis\nA b c");
  });
});
