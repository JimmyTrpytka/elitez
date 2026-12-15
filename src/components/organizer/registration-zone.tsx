"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  confirmRegistrationPayment,
  offerRegistrationZone,
  setRegistrationZone,
  type SimpleResult,
} from "@/lib/registrations/actions";
import { Button } from "@/components/ui/button";
import type { RegistrationStatus } from "@/lib/data/registrations";

type ZoneChoice = { id: string; name: string; left: number | null };

/** Pořadatel: zóna přihlášky, nabídka jiné zóny a potvrzení platby. */
export function RegistrationZone({
  registrationId,
  status,
  zoneId,
  offeredZoneId,
  offerMessage,
  zones,
  paymentRequired,
  paidAt,
}: {
  registrationId: string;
  status: RegistrationStatus;
  zoneId: string | null;
  offeredZoneId: string | null;
  offerMessage: string | null;
  zones: ZoneChoice[];
  paymentRequired: boolean;
  paidAt: string | null;
}) {
  const t = useTranslations("Zones");
  const tErrors = useTranslations("RegistrationErrors");
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [offering, setOffering] = useState(false);
  const [offerZone, setOfferZone] = useState(zones.find((z) => z.id !== zoneId)?.id ?? "");
  const [message, setMessage] = useState("");

  const run = (fn: () => Promise<SimpleResult>) =>
    startTransition(async () => {
      setError(null);
      const result = await fn();
      if (!result.ok) setError(tErrors(result.error));
      else setOffering(false);
      router.refresh();
    });

  const label = (z: ZoneChoice) =>
    z.left === null ? z.name : `${z.name} (${z.left > 0 ? t("chipLeft", { count: z.left }) : t("chipFull")})`;
  const offerable = status === "pending" || status === "waitlist";
  const offered = zones.find((z) => z.id === offeredZoneId);
  const selectClass = "h-10 rounded-control border border-line bg-white px-3 text-sm text-ink";

  return (
    <div className="flex flex-col gap-4">
      {zones.length ? (
        <label className="flex flex-wrap items-center gap-3 text-sm">
          <span className="text-subtle">{t("zoneOfRegistration")}</span>
          <select
            className={selectClass}
            value={zoneId ?? ""}
            disabled={pending || status === "cancelled" || status === "rejected"}
            onChange={(e) => e.target.value && run(() => setRegistrationZone(registrationId, e.target.value))}
          >
            {zoneId ? null : <option value="">—</option>}
            {zones.map((z) => (
              <option key={z.id} value={z.id}>
                {label(z)}
              </option>
            ))}
          </select>
        </label>
      ) : null}

      {zones.length > 1 && offerable ? (
        offered ? (
          <div className="rounded-control bg-muted px-4 py-3 text-sm">
            <p className="font-semibold text-ink">{t("offerSent", { zone: offered.name })}</p>
            {offerMessage ? <p className="mt-1 whitespace-pre-line text-ink-soft">{offerMessage}</p> : null}
            <button
              type="button"
              disabled={pending}
              onClick={() => run(() => offerRegistrationZone(registrationId, null, ""))}
              className="mt-2 font-semibold text-ink underline underline-offset-4"
            >
              {t("offerWithdraw")}
            </button>
          </div>
        ) : offering ? (
          <div className="flex flex-col gap-3 rounded-control border border-line p-4">
            <label className="flex flex-wrap items-center gap-3 text-sm">
              <span className="text-subtle">{t("offerZoneLabel")}</span>
              <select className={selectClass} value={offerZone} onChange={(e) => setOfferZone(e.target.value)}>
                {zones
                  .filter((z) => z.id !== zoneId)
                  .map((z) => (
                    <option key={z.id} value={z.id}>
                      {label(z)}
                    </option>
                  ))}
              </select>
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={1000}
              rows={3}
              placeholder={t("offerMessagePlaceholder")}
              className="rounded-control border border-line px-3 py-2 text-sm text-ink"
            />
            <p className="text-xs text-subtle">{t("offerExplain")}</p>
            <div className="flex flex-wrap gap-2">
              <Button
                disabled={pending || !offerZone}
                onClick={() => run(() => offerRegistrationZone(registrationId, offerZone, message))}
              >
                {t("offerSend")}
              </Button>
              <Button variant="ghost" onClick={() => setOffering(false)}>
                {t("offerCancel")}
              </Button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setOffering(true)}
            className="self-start text-sm font-semibold text-ink underline underline-offset-4"
          >
            {t("offerOpen")}
          </button>
        )
      ) : null}

      {paymentRequired && status === "approved" ? (
        paidAt ? (
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span className="rounded-full bg-success-soft px-3 py-1 font-semibold text-success">{t("paidBadge")}</span>
            <button
              type="button"
              disabled={pending}
              onClick={() => run(() => confirmRegistrationPayment(registrationId, false))}
              className="font-semibold text-ink underline underline-offset-4"
            >
              {t("unmarkPaid")}
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span className="rounded-full bg-accent px-3 py-1 font-semibold text-ink">{t("awaitingPaymentBadge")}</span>
            <Button variant="secondary" disabled={pending} onClick={() => run(() => confirmRegistrationPayment(registrationId, true))}>
              {t("markPaid")}
            </Button>
          </div>
        )
      ) : null}

      {error ? <p className="text-sm text-danger">{error}</p> : null}
    </div>
  );
}
