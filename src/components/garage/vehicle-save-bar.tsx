"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { StickyActions } from "@/components/ui/sticky-actions";
import { flushPendingSaves } from "@/lib/pending-saves";

/** Přilepené „Uložit“ dole na stránce auta: odešle i rozepsanou úpravu a potvrdí uložení. */
export function VehicleSaveBar({ vehicleId }: { vehicleId: string }) {
  const t = useTranslations("VehicleSave");
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [failed, setFailed] = useState(false);

  return (
    <StickyActions note={failed ? t("saveFailed") : t("autosaveNote")}>
      <Button
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            setFailed(false);
            const ok = await flushPendingSaves();
            if (!ok) {
              setFailed(true);
              return;
            }
            router.push(`/garage/${vehicleId}?saved=1`);
            router.refresh();
            window.scrollTo({ top: 0, behavior: "smooth" });
          })
        }
      >
        {pending ? t("saving") : t("save")}
      </Button>
    </StickyActions>
  );
}
