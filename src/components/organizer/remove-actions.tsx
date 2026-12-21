"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { organizerCancelRegistration, organizerDeleteRegistration } from "@/lib/registrations/actions";
import { organizerCancelMediaRequest, organizerDeleteMediaRequest } from "@/lib/media/actions";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

type Kind = "registration" | "media";

/**
 * Pořadatel: „Zrušit“ (zůstane v přehledu, člověk dostane e-mail a může se přihlásit znovu)
 * a „Smazat“ (zmizí úplně, bez zprávy). Obojí s potvrzením přímo na stránce.
 */
export function RemoveActions({
  kind,
  id,
  canCancel,
  afterDeleteHref,
}: {
  kind: Kind;
  id: string;
  canCancel: boolean;
  /** Kam přejít po smazání (detail přihlášky už neexistuje) */
  afterDeleteHref?: string;
}) {
  const t = useTranslations("Removal");
  const router = useRouter();
  const [open, setOpen] = useState<"cancel" | "delete" | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);
  const [pending, startTransition] = useTransition();

  const run = (action: "cancel" | "delete") =>
    startTransition(async () => {
      setError(false);
      const result =
        action === "cancel"
          ? kind === "registration"
            ? await organizerCancelRegistration(id, message)
            : await organizerCancelMediaRequest(id, message)
          : kind === "registration"
            ? await organizerDeleteRegistration(id)
            : await organizerDeleteMediaRequest(id);
      if (!result.ok) {
        setError(true);
        return;
      }
      setOpen(null);
      setMessage("");
      if (action === "delete" && afterDeleteHref) router.push(afterDeleteHref);
      else router.refresh();
    });

  if (open === "cancel") {
    return (
      <div className="flex flex-col gap-3 rounded-control bg-danger/5 p-4 ring-1 ring-danger/30">
        <p className="text-sm text-ink">{kind === "registration" ? t("cancelRegistrationHint") : t("cancelMediaHint")}</p>
        <label className="flex flex-col gap-1 text-sm font-medium text-ink">
          {t("messageLabel")}
          <textarea
            value={message}
            maxLength={1000}
            rows={3}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full rounded-control border border-line px-3 py-2 text-sm font-normal text-ink focus:border-ink focus:outline-none"
          />
        </label>
        {error ? <Alert tone="error">{t("error")}</Alert> : null}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={pending}
            onClick={() => run("cancel")}
            className="h-10 rounded-full bg-danger px-4 text-sm font-semibold text-white disabled:opacity-50"
          >
            {t("confirmCancel")}
          </button>
          <Button variant="ghost" onClick={() => setOpen(null)}>
            {t("back")}
          </Button>
        </div>
      </div>
    );
  }

  if (open === "delete") {
    return (
      <div className="flex flex-col gap-3 rounded-control bg-danger/5 p-4 ring-1 ring-danger/30">
        <p className="text-sm text-ink">
          {kind === "registration" ? t("deleteRegistrationQuestion") : t("deleteMediaQuestion")}
        </p>
        {error ? <Alert tone="error">{t("error")}</Alert> : null}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={pending}
            onClick={() => run("delete")}
            className="h-10 rounded-full bg-danger px-4 text-sm font-semibold text-white disabled:opacity-50"
          >
            {t("confirmDelete")}
          </button>
          <Button variant="ghost" onClick={() => setOpen(null)}>
            {t("back")}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap gap-x-5 gap-y-2">
      {canCancel ? (
        <button
          type="button"
          onClick={() => setOpen("cancel")}
          className="text-sm font-semibold text-danger underline underline-offset-4"
        >
          {kind === "registration" ? t("cancelRegistration") : t("cancelMedia")}
        </button>
      ) : null}
      <button
        type="button"
        onClick={() => setOpen("delete")}
        className="text-sm font-semibold text-subtle underline underline-offset-4 hover:text-danger"
      >
        {t("delete")}
      </button>
    </div>
  );
}
