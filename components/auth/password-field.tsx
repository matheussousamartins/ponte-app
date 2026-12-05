"use client";

import { useState } from "react";
import { fieldClass, labelClass } from "./styles";

/** Campo de senha com botão para mostrar/ocultar. */
export function PasswordField({
  autoComplete,
  hint,
  minLength,
  describedBy,
}: {
  autoComplete: "current-password" | "new-password";
  hint?: string;
  minLength?: number;
  describedBy?: string;
}) {
  const [visible, setVisible] = useState(false);
  const ids = [hint ? "senha-dica" : null, describedBy].filter(Boolean).join(" ") || undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor="password" className={labelClass}>
        Senha
      </label>
      <div className="relative">
        <input
          id="password"
          name="password"
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          minLength={minLength}
          required
          aria-describedby={ids}
          className={`${fieldClass} pr-24`}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-pressed={visible}
          aria-controls="password"
          className="absolute inset-y-0 right-0 min-w-11 px-3.5 text-[13px] font-semibold text-brand hover:text-brand-dark"
        >
          {visible ? "Ocultar" : "Mostrar"}
        </button>
      </div>
      {hint && (
        <span id="senha-dica" className="text-[13px] text-muted">
          {hint}
        </span>
      )}
    </div>
  );
}
