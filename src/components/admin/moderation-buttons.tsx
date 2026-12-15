"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  deleteEventAsAdmin,
  deleteOrganizerAsAdmin,
  deleteUserAccount,
  setUserBanned,
  type ModerationResult,
} from "@/lib/admin/moderation";
import { Button } from "@/components/ui/button";

function useModeration() {
  const t = useTranslations("AdminModeration");
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const run = (fn: () => Promise<ModerationResult>, after?: () => void) =>
    startTransition(async () => {
      setError(null);
      const result = await fn();
      if (!result.ok) setError(t(`errors.${result.error}`));
      else after?.();
      router.refresh();
    });
  return { t, pending, error, run };
}

/** Dvoukrokové smazání (potvrzení přímo na stránce, ne window.confirm). */
function ConfirmDelete({
  label,
  question,
  confirmLabel,
  pending,
  disabled,
  disabledHint,
  onConfirm,
}: {
  label: string;
  question: string;
  confirmLabel: string;
  pending: boolean;
  disabled?: boolean;
  disabledHint?: string;
  onConfirm: () => void;
}) {
  const t = useTranslations("AdminModeration");
  const [open, setOpen] = useState(false);
  if (disabled) {
    return disabledHint ? <span className="text-xs text-subtle">{disabledHint}</span> : null;
  }
  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-sm font-semibold text-danger underline underline-offset-4"
      >
        {label}
      </button>
    );
  }
  return (
    <div className="flex flex-col gap-2 rounded-control bg-danger/5 p-3 ring-1 ring-danger/30">
      <p className="text-sm text-ink">{question}</p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={pending}
          onClick={onConfirm}
          className="h-9 rounded-full bg-danger px-4 text-sm font-semibold text-white disabled:opacity-50"
        >
          {confirmLabel}
        </button>
        <Button variant="ghost" onClick={() => setOpen(false)}>
          {t("cancel")}
        </Button>
      </div>
    </div>
  );
}

/** Uživatel: zablokovat / odblokovat a smazat účet. */
export function UserModeration({
  userId,
  name,
  banned,
  isAdmin,
  isSelf,
}: {
  userId: string;
  name: string;
  banned: boolean;
  isAdmin: boolean;
  isSelf: boolean;
}) {
  const { t, pending, error, run } = useModeration();
  const [banOpen, setBanOpen] = useState(false);
  const [reason, setReason] = useState("");
  if (isSelf || isAdmin) return null;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-4">
        {banned ? (
          <button
            type="button"
            disabled={pending}
            onClick={() => run(() => setUserBanned(userId, false, ""))}
            className="text-sm font-semibold text-ink underline underline-offset-4"
          >
            {t("unban")}
          </button>
        ) : !banOpen ? (
          <button
            type="button"
            onClick={() => setBanOpen(true)}
            className="text-sm font-semibold text-ink underline underline-offset-4"
          >
            {t("ban")}
          </button>
        ) : null}
        <ConfirmDelete
          label={t("deleteUser")}
          question={t("deleteUserQuestion", { name })}
          confirmLabel={t("deleteUserConfirm")}
          pending={pending}
          onConfirm={() => run(() => deleteUserAccount(userId))}
        />
      </div>
      {banOpen && !banned ? (
        <div className="flex flex-col gap-2 rounded-control border border-line p-3">
          <p className="text-sm text-ink">{t("banQuestion", { name })}</p>
          <input
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            maxLength={500}
            placeholder={t("banReasonPlaceholder")}
            className="h-10 rounded-control border border-line px-3 text-sm"
          />
          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              disabled={pending}
              onClick={() => run(() => setUserBanned(userId, true, reason), () => setBanOpen(false))}
            >
              {t("banConfirm")}
            </Button>
            <Button variant="ghost" onClick={() => setBanOpen(false)}>
              {t("cancel")}
            </Button>
          </div>
        </div>
      ) : null}
      {error ? <p className="text-xs font-semibold text-danger">{error}</p> : null}
    </div>
  );
}

/** Smazání eventu adminem (i s přihláškami). */
export function DeleteEventButton({
  eventId,
  title,
  registrations,
}: {
  eventId: string;
  title: string;
  registrations: number;
}) {
  const { t, pending, error, run } = useModeration();
  return (
    <div className="flex flex-col gap-1">
      <ConfirmDelete
        label={t("deleteEvent")}
        question={t("deleteEventQuestion", { title, count: registrations })}
        confirmLabel={t("deleteEventConfirm")}
        pending={pending}
        onConfirm={() => run(() => deleteEventAsAdmin(eventId))}
      />
      {error ? <p className="text-xs font-semibold text-danger">{error}</p> : null}
    </div>
  );
}

/** Smazání pořadatele adminem (jen bez eventů). */
export function DeleteOrganizerButton({
  organizerId,
  name,
  events,
}: {
  organizerId: string;
  name: string;
  events: number;
}) {
  const { t, pending, error, run } = useModeration();
  return (
    <div className="flex flex-col gap-1">
      <ConfirmDelete
        label={t("deleteOrganizer")}
        question={t("deleteOrganizerQuestion", { name })}
        confirmLabel={t("deleteOrganizerConfirm")}
        pending={pending}
        disabled={events > 0}
        disabledHint={t("organizerHasEvents", { count: events })}
        onConfirm={() => run(() => deleteOrganizerAsAdmin(organizerId))}
      />
      {error ? <p className="text-xs font-semibold text-danger">{error}</p> : null}
    </div>
  );
}
