"use client";

import { useState, type InputHTMLAttributes } from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/cn";
import { EyeIcon, EyeOffIcon } from "@/components/icons";
import { FieldMessage, fieldBorder } from "./field-message";

type PasswordFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label: string;
  name: string;
  hint?: string;
  error?: string;
};

/** Pole pro heslo s okem, které napsané heslo ukáže nebo skryje. */
export function PasswordField({ label, name, hint, error, className, id, ...props }: PasswordFieldProps) {
  const t = useTranslations("Auth");
  const [visible, setVisible] = useState(false);
  const inputId = id ?? name;
  const messageId = `${inputId}-message`;
  return (
    <div className="flex flex-col gap-1.5" data-field={name}>
      <label htmlFor={inputId} className="text-sm font-medium text-ink">
        {label}
      </label>
      <div className="relative">
        <input
          id={inputId}
          name={name}
          type={visible ? "text" : "password"}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          aria-invalid={error ? true : undefined}
          aria-describedby={hint || error ? messageId : undefined}
          className={cn(
            "h-12 w-full rounded-control border bg-surface pr-12 pl-4 text-base text-ink placeholder:text-subtle",
            "transition-colors focus:outline-none",
            fieldBorder(error),
            className,
          )}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? t("hidePassword") : t("showPassword")}
          title={visible ? t("hidePassword") : t("showPassword")}
          aria-controls={inputId}
          className="absolute inset-y-0 right-0 flex w-12 cursor-pointer items-center justify-center rounded-control text-subtle hover:text-ink"
        >
          {visible ? <EyeOffIcon /> : <EyeIcon />}
        </button>
      </div>
      <FieldMessage id={messageId} hint={hint} error={error} />
    </div>
  );
}
