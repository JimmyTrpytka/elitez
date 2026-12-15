"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { respondZoneOffer } from "@/lib/registrations/actions";
import { Button } from "@/components/ui/button";

/** Nabídka jiné zóny od pořadatele – člen přijme (přesun + schválení) nebo odmítne. */
export function ZoneOffer({
  registrationId,
  zone,
  offeredZone,
  message,
}: {
  registrationId: string;
  zone: string | null;
  offeredZone: string;
  message: string | null;
}) {
  const t = useTranslations("Zones");
  const tErrors = useTranslations("RegistrationErrors");
  const tCommon = useTranslations("Common");
  const router = useRouter();
  const [confirmDecline, setConfirmDecline] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const respond = (accept: boolean) =>
    startTransition(async () => {
      const result = await respondZoneOffer(registrationId, accept);
      if (!result.ok) setError(tErrors(result.error));
      setConfirmDecline(false);
      router.refresh();
    });

  return (
    <div className="flex flex-col gap-3 rounded-control border-l-4 border-accent bg-muted px-4 py-3">
      <p className="font-semibold text-ink">
        {zone ? t("offerTitleFrom", { from: zone, to: offeredZone }) : t("offerTitle", { to: offeredZone })}
      </p>
      {message ? <p className="text-sm whitespace-pre-line text-ink-soft">{message}</p> : null}
      <p className="text-sm text-ink-soft">{t("offerHint")}</p>
      {confirmDecline ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-ink">{t("declineConfirmText")}</span>
          <button
            type="button"
            disabled={pending}
            onClick={() => respond(false)}
            className="h-9 rounded-full bg-danger px-4 text-sm font-semibold text-white disabled:opacity-50"
          >
            {t("declineConfirm")}
          </button>
          <Button variant="ghost" onClick={() => setConfirmDecline(false)}>
            {tCommon("cancel")}
          </Button>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          <Button variant="primary" disabled={pending} onClick={() => respond(true)}>
            {t("accept", { zone: offeredZone })}
          </Button>
          <Button variant="secondary" disabled={pending} onClick={() => setConfirmDecline(true)}>
            {t("decline")}
          </Button>
        </div>
      )}
      {error ? <p className="text-sm text-danger">{error}</p> : null}
    </div>
  );
}
