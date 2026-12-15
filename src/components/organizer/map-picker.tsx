"use client";

import { useRef, useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { MapView } from "@/components/map/map-view";
import { geocodeAddress } from "@/lib/organizer/geocode";

/**
 * Výběr místa eventu: podle vyplněné adresy (tlačítko „Najít podle adresy“)
 * nebo kliknutím do mapy. Hodnoty jdou do formuláře skrytými poli.
 */
export function MapPicker({
  initial,
}: {
  initial: { lat: number; lng: number } | null;
}) {
  const t = useTranslations("EventForm");
  const rootRef = useRef<HTMLDivElement>(null);
  const [point, setPoint] = useState(initial);
  const [label, setLabel] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [searching, startSearch] = useTransition();

  function findByAddress() {
    const form = rootRef.current?.closest("form");
    const value = (name: string) => {
      const el = form?.elements.namedItem(name);
      return el instanceof HTMLInputElement || el instanceof HTMLSelectElement ? el.value.trim() : "";
    };
    const address = value("venue_address");
    const query = address || value("venue_name");
    setNotFound(false);
    if (!query) {
      setNotFound(true);
      return;
    }
    startSearch(async () => {
      // Nejdřív přesná adresa, když nic, tak i s názvem místa
      let res = await geocodeAddress(query, value("country") || null);
      if (!res.ok && address && value("venue_name")) {
        res = await geocodeAddress(`${value("venue_name")}, ${address}`, value("country") || null);
      }
      if (res.ok) {
        setPoint({ lat: res.lat, lng: res.lng });
        setLabel(res.label);
      } else setNotFound(true);
    });
  }

  const googleUrl = point ? `https://www.google.com/maps/search/?api=1&query=${point.lat},${point.lng}` : null;

  return (
    <div ref={rootRef} className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-medium text-ink">{t("mapLabel")}</p>
        <button
          type="button"
          onClick={findByAddress}
          disabled={searching}
          className="rounded-full border border-line bg-surface px-3 py-1.5 text-sm font-semibold text-ink hover:border-ink disabled:opacity-50"
        >
          {searching ? t("mapSearching") : t("mapFindByAddress")}
        </button>
      </div>
      <MapView
        point={point}
        onPick={(p) => {
          setPoint(p);
          setLabel(null);
          setNotFound(false);
        }}
        ariaLabel={t("mapLabel")}
      />
      {notFound ? <p className="text-sm text-danger">{t("mapNotFound")}</p> : null}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-xs text-subtle">
        <span className="min-w-0">
          {point
            ? label
              ? t("mapFound", { place: label })
              : t("mapPicked", { lat: point.lat.toFixed(5), lng: point.lng.toFixed(5) })
            : t("mapHint")}
        </span>
        {point ? (
          <span className="flex gap-4">
            {googleUrl ? (
              <a
                href={googleUrl}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-ink underline underline-offset-4"
              >
                {t("mapCheckGoogle")} ↗
              </a>
            ) : null}
            <button
              type="button"
              onClick={() => {
                setPoint(null);
                setLabel(null);
              }}
              className="font-semibold text-ink underline underline-offset-4"
            >
              {t("mapClear")}
            </button>
          </span>
        ) : null}
      </div>
      <input type="hidden" name="lat" value={point ? point.lat.toFixed(6) : ""} />
      <input type="hidden" name="lng" value={point ? point.lng.toFixed(6) : ""} />
    </div>
  );
}
