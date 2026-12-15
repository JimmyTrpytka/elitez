"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { MAX_ZONES } from "@/lib/zones-parse";

export type ZoneDraft = {
  id?: string;
  name: string;
  /** Limit míst jako text z políčka (prázdné = bez limitu) */
  capacity: string;
  approved_body: string;
  approved_body_en: string;
  paid_body: string;
  paid_body_en: string;
};

const EMPTY: ZoneDraft = {
  name: "",
  capacity: "",
  approved_body: "",
  approved_body_en: "",
  paid_body: "",
  paid_body_en: "",
};

const control =
  "h-11 w-full rounded-control border border-line bg-surface px-3 text-base font-normal text-ink focus:border-ink focus:outline-none";
const area =
  "rounded-control border border-line bg-surface px-3 py-2 text-base font-normal text-ink focus:border-ink focus:outline-none";

/**
 * Zóny pro registraci (Hala / Venek / Custom show…). Seznam se odešle jako JSON
 * v poli zones_json. Bez zón se výběr v přihlášce vůbec neukáže.
 */
export function ZonesEditor({ initial, paymentRequired }: { initial: ZoneDraft[]; paymentRequired: boolean }) {
  const t = useTranslations("Zones");
  const [items, setItems] = useState<ZoneDraft[]>(initial);

  const update = (i: number, patch: Partial<ZoneDraft>) =>
    setItems((cur) => cur.map((z, k) => (k === i ? { ...z, ...patch } : z)));
  const move = (i: number, dir: -1 | 1) =>
    setItems((cur) => {
      const j = i + dir;
      if (j < 0 || j >= cur.length) return cur;
      const next = [...cur];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });

  return (
    <div className="flex flex-col gap-4">
      <input type="hidden" name="zones_json" value={JSON.stringify(items)} />
      <p className="text-sm text-ink-soft">{t("editorIntro")}</p>
      {items.map((z, i) => (
        <div key={z.id ?? `new-${i}`} className="flex flex-col gap-3 rounded-control border border-line p-4">
          <div className="grid gap-3 sm:grid-cols-[1fr_10rem]">
            <label className="flex flex-col gap-1.5 text-sm font-medium text-ink">
              {t("nameLabel")}
              <input
                value={z.name}
                maxLength={60}
                onChange={(e) => update(i, { name: e.target.value })}
                placeholder={t("namePlaceholder")}
                className={control}
              />
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-medium text-ink">
              {t("capacityLabel")}
              <input
                value={z.capacity}
                inputMode="numeric"
                onChange={(e) => update(i, { capacity: e.target.value.replace(/\D/g, "").slice(0, 5) })}
                placeholder={t("capacityPlaceholder")}
                className={control}
              />
            </label>
          </div>
          <details className="rounded-control bg-muted px-3 py-2" open={Boolean(z.approved_body || z.paid_body)}>
            <summary className="cursor-pointer text-sm font-semibold text-ink">{t("textsSummary")}</summary>
            <div className="mt-3 flex flex-col gap-3">
              <label className="flex flex-col gap-1.5 text-sm font-medium text-ink">
                {t("approvedLabel")}
                <textarea
                  value={z.approved_body}
                  rows={3}
                  maxLength={3000}
                  onChange={(e) => update(i, { approved_body: e.target.value })}
                  placeholder={t("approvedPlaceholder")}
                  className={area}
                />
              </label>
              <label className="flex flex-col gap-1.5 text-sm font-medium text-ink">
                🇬🇧 {t("approvedEnLabel")}
                <textarea
                  value={z.approved_body_en}
                  rows={2}
                  maxLength={3000}
                  onChange={(e) => update(i, { approved_body_en: e.target.value })}
                  className={area}
                />
              </label>
              {paymentRequired || z.paid_body || z.paid_body_en ? (
                <>
                  <label className="flex flex-col gap-1.5 text-sm font-medium text-ink">
                    {t("paidLabel")}
                    <textarea
                      value={z.paid_body}
                      rows={3}
                      maxLength={3000}
                      onChange={(e) => update(i, { paid_body: e.target.value })}
                      placeholder={t("paidPlaceholder")}
                      className={area}
                    />
                  </label>
                  <label className="flex flex-col gap-1.5 text-sm font-medium text-ink">
                    🇬🇧 {t("paidEnLabel")}
                    <textarea
                      value={z.paid_body_en}
                      rows={2}
                      maxLength={3000}
                      onChange={(e) => update(i, { paid_body_en: e.target.value })}
                      className={area}
                    />
                  </label>
                </>
              ) : null}
            </div>
          </details>
          <div className="flex justify-end gap-1 text-sm">
            <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="rounded-full px-3 py-1 hover:bg-muted disabled:opacity-30" aria-label={t("moveUp")}>
              ↑
            </button>
            <button type="button" onClick={() => move(i, 1)} disabled={i === items.length - 1} className="rounded-full px-3 py-1 hover:bg-muted disabled:opacity-30" aria-label={t("moveDown")}>
              ↓
            </button>
            <button
              type="button"
              onClick={() => setItems((cur) => cur.filter((_, k) => k !== i))}
              className="rounded-full px-3 py-1 font-semibold text-danger hover:bg-muted"
            >
              {t("remove")}
            </button>
          </div>
        </div>
      ))}
      {items.length < MAX_ZONES ? (
        <button
          type="button"
          onClick={() => setItems((cur) => [...cur, { ...EMPTY }])}
          className="self-start rounded-full border border-line px-4 py-2 text-sm font-semibold text-ink hover:bg-muted"
        >
          + {t("add")}
        </button>
      ) : null}
    </div>
  );
}
