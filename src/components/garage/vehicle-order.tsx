"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { reorderVehicles } from "@/lib/garage/actions";

type OrderItem = { id: string; title: string; year: number | null; photoUrl: string | null };

/** Změna pořadí aut v garáži – šipky nahoru/dolů (na mobilu spolehlivější než přetahování). */
export function VehicleOrder({ vehicles }: { vehicles: OrderItem[] }) {
  const t = useTranslations("VehicleOrder");
  const tCommon = useTranslations("Common");
  /** null = zavřeno */
  const [items, setItems] = useState<OrderItem[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [pending, startTransition] = useTransition();

  if (!items) {
    return (
      <div className="mb-4 flex justify-end">
        <Button type="button" variant="secondary" onClick={() => setItems(vehicles)}>
          ↑↓ {t("open")}
        </Button>
      </div>
    );
  }

  const move = (index: number, by: -1 | 1) => {
    const next = [...items];
    [next[index], next[index + by]] = [next[index + by], next[index]];
    setItems(next);
  };

  const save = () => {
    setFailed(false);
    startTransition(async () => {
      const res = await reorderVehicles(items.map((v) => v.id));
      if (res.ok) setItems(null);
      else setFailed(true);
    });
  };

  const arrow =
    "flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-line text-lg text-ink hover:border-ink disabled:cursor-default disabled:opacity-30 disabled:hover:border-line";

  return (
    <section className="mb-6 rounded-card border border-line p-4 sm:p-5" aria-label={t("title")}>
      <h2 className="font-semibold text-ink">{t("title")}</h2>
      <p className="mt-1 text-sm text-subtle">{t("hint")}</p>
      <ol className="mt-4 grid grid-cols-1 gap-2">
        {items.map((v, i) => (
          <li key={v.id} className="flex items-center gap-2 rounded-control bg-muted sm:gap-3 p-2">
            <span className="w-5 text-center text-sm font-semibold text-subtle tabular-nums">{i + 1}</span>
            <span className="h-12 w-14 shrink-0 overflow-hidden rounded-control bg-line">
              {v.photoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={v.photoUrl} alt="" className="h-full w-full object-cover" />
              ) : null}
            </span>
            <span className="min-w-0 flex-1">
              <span className="line-clamp-2 leading-tight font-semibold break-words text-ink">{v.title}</span>
              {v.year ? <span className="block text-sm text-subtle">{v.year}</span> : null}
            </span>
            <button type="button" className={arrow} disabled={pending || i === 0} onClick={() => move(i, -1)} aria-label={t("up", { title: v.title })}>
              ↑
            </button>
            <button type="button" className={arrow} disabled={pending || i === items.length - 1} onClick={() => move(i, 1)} aria-label={t("down", { title: v.title })}>
              ↓
            </button>
          </li>
        ))}
      </ol>
      {failed ? (
        <div className="mt-3">
          <Alert tone="error">{t("error")}</Alert>
        </div>
      ) : null}
      <div className="mt-4 flex flex-wrap gap-3">
        <Button type="button" onClick={save} disabled={pending}>
          {pending ? tCommon("saving") : t("save")}
        </Button>
        <Button type="button" variant="secondary" onClick={() => setItems(null)} disabled={pending}>
          {tCommon("cancel")}
        </Button>
      </div>
    </section>
  );
}
