import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { listLatestPublicVehicles } from "@/lib/data/vehicles";
import { pickRandom } from "@/lib/random";

/** „Mezitím tu parkuje“ – náhodné veřejné auto, ať stránka 404 nevede do slepé uličky. */
export async function RandomCar() {
  const [t, cars] = await Promise.all([getTranslations("NotFound"), listLatestPublicVehicles(8)]);
  const car = pickRandom(cars);
  if (!car) return null;
  const photo = car.cover?.urls.sm ?? car.cover?.urls.md ?? null;
  return (
    <div className="mt-12 border-t border-night-line pt-6 text-left">
      <p className="mb-3 font-display text-xs font-bold tracking-[0.2em] text-accent uppercase">{t("parked")}</p>
      <Link
        href={`/v/${car.id}`}
        className="flex items-center gap-4 rounded-card bg-night-soft p-3 transition-colors hover:bg-night-line"
      >
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo} alt="" loading="lazy" className="h-20 w-28 shrink-0 rounded-control object-cover" />
        ) : null}
        <span className="min-w-0">
          <span className="block truncate font-display text-xl font-bold text-white uppercase">
            {car.make} {car.model}
          </span>
          <span className="block truncate text-sm text-night-subtle">
            {car.year ? `${car.year} · ` : ""}
            {car.ownerUsername ? `@${car.ownerUsername}` : ""}
          </span>
        </span>
      </Link>
    </div>
  );
}
