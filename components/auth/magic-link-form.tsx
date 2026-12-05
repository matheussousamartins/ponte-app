"use client";

import { useActionState } from "react";
import { sendMagicLink, type AuthFormState } from "@/app/entrar/actions";
import { fieldClass, labelClass, primaryButtonClass } from "./styles";

/**
 * Entrar por link mágico (sem senha). Desligado por enquanto: só aparece com
 * LOGIN_METHOD = "magic-link" em lib/auth-config.ts.
 */
export function MagicLinkForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(sendMagicLink, {} as AuthFormState);

  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <input type="hidden" name="next" value={next} />
      <div className="flex flex-col gap-1.5">
        <label htmlFor="email" className={labelClass}>
          Seu e-mail
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          required
          autoFocus
          defaultValue={state.email}
          aria-describedby={state.error ? "link-erro" : undefined}
          className={fieldClass}
        />
      </div>
      {state.error && (
        <p id="link-erro" role="alert" className="text-sm text-attention-dark">
          {state.error}
        </p>
      )}
      {state.info && (
        <p role="status" className="rounded-xl bg-brand-soft px-4 py-3.5 text-[15px] leading-relaxed text-ink">
          {state.info}
        </p>
      )}
      <button type="submit" disabled={pending} className={primaryButtonClass}>
        {pending ? "Enviando…" : state.info ? "Enviar de novo" : "Receber link de acesso"}
      </button>
      <p className="text-[13px] leading-relaxed text-muted">
        Sem senha: enviamos um link para o seu e-mail. Se for a primeira vez, a conta é criada automaticamente.
      </p>
    </form>
  );
}
