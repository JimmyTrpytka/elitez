import { Suspense } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { buttonClasses } from "@/components/ui/button";
import { RevGauge } from "@/components/not-found/rev-gauge";
import { RandomCar } from "@/components/not-found/random-car";

export default function NotFound() {
  const t = useTranslations("NotFound");
  return (
    <div className="flex flex-1 bg-night text-night-text">
      <div className="mx-auto w-full max-w-xl px-4 py-16 text-center sm:px-6 sm:py-20">
        <RevGauge label={t("gaugeLabel")} />
        <p className="mt-4 font-display text-7xl leading-none font-extrabold text-accent">404</p>
        <h1 className="mt-3 font-display text-3xl font-extrabold text-white uppercase sm:text-4xl">{t("title")}</h1>
        <p className="mx-auto mt-3 max-w-md text-night-subtle">{t("text")}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className={buttonClasses("primary", "lg")}>
            {t("back")}
          </Link>
          <Link href="/events" className={buttonClasses("outlineDark", "lg")}>
            {t("events")}
          </Link>
          <Link href="/leaderboard" className={buttonClasses("outlineDark", "lg")}>
            {t("leaderboard")}
          </Link>
        </div>
        <Suspense fallback={null}>
          <RandomCar />
        </Suspense>
      </div>
    </div>
  );
}
