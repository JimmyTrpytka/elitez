"use client";

import { useRef, type ComponentProps } from "react";
import { useTranslations } from "next-intl";
import { TextareaField } from "@/components/ui/textarea";

type Mark = "bold" | "italic" | "underline" | "heading";
const WRAP: Record<Exclude<Mark, "heading">, string> = { bold: "**", italic: "*", underline: "__" };

/**
 * Textové pole s tlačítky formátování nad ním. Označ text a klepni na tlačítko –
 * kolem se doplní značky (**tučně**, *kurzíva*, __podtržení__, „# “ nadpis).
 */
export function RichTextareaField(props: ComponentProps<typeof TextareaField>) {
  const t = useTranslations("RichText");
  const wrapperRef = useRef<HTMLDivElement>(null);

  const apply = (mark: Mark) => {
    const el = wrapperRef.current?.querySelector("textarea");
    if (!el) return;
    const { selectionStart: start, selectionEnd: end, value } = el;
    if (mark === "heading") {
      const lineStart = value.lastIndexOf("\n", start - 1) + 1;
      const isHeading = value.startsWith("# ", lineStart);
      el.setRangeText(isHeading ? "" : "# ", lineStart, isHeading ? lineStart + 2 : lineStart, "end");
    } else {
      const m = WRAP[mark];
      const selected = value.slice(start, end);
      // Mezery na krajích výběru nechat venku (jinak by značka nefungovala)
      const lead = selected.match(/^\s*/)![0];
      const trail = selected.slice(lead.length).match(/\s*$/)![0];
      const core = selected.slice(lead.length, selected.length - trail.length);
      el.setRangeText(`${lead}${m}${core}${m}${trail}`, start, end, "select");
      if (!core) {
        const caret = start + lead.length + m.length;
        el.setSelectionRange(caret, caret);
      }
    }
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.focus();
  };

  const button = "h-8 min-w-8 rounded-md border border-line bg-surface px-2 text-sm text-ink hover:border-ink";
  return (
    <div ref={wrapperRef} className="flex flex-col gap-1.5">
      <TextareaField {...props} />
      <div className="-mt-1 flex flex-wrap items-center gap-1.5" role="toolbar" aria-label={t("toolbar")}>
        <button type="button" className={`${button} font-bold`} onClick={() => apply("bold")} title={t("bold")} aria-label={t("bold")}>
          B
        </button>
        <button type="button" className={`${button} italic`} onClick={() => apply("italic")} title={t("italic")} aria-label={t("italic")}>
          I
        </button>
        <button type="button" className={`${button} underline`} onClick={() => apply("underline")} title={t("underline")} aria-label={t("underline")}>
          U
        </button>
        <button type="button" className={`${button} font-display font-extrabold uppercase`} onClick={() => apply("heading")} title={t("heading")}>
          {t("headingShort")}
        </button>
        <span className="text-xs text-subtle">{t("hint")}</span>
      </div>
    </div>
  );
}
