"use client";

/** Rozbalovací anglická verze textu (pro členy, kteří mají web v angličtině). */
export function EnglishVersion({
  summary,
  hint,
  open,
  children,
}: {
  summary: string;
  hint: string;
  open: boolean;
  children: React.ReactNode;
}) {
  return (
    <details open={open} className="-mt-2 rounded-control border border-line px-4 py-3">
      <summary className="cursor-pointer text-sm font-semibold text-ink">🇬🇧 {summary}</summary>
      <p className="mt-1 mb-3 text-xs text-subtle">{hint}</p>
      {children}
    </details>
  );
}
