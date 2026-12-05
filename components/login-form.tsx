"use client";

import { useActionState, useState } from "react";
import { sendCode, verifyCode, type LoginState } from "@/app/entrar/actions";

const fieldClass =
  "h-12 w-full rounded-[10px] border border-line-strong bg-white px-3.5 text-[15px] text-ink focus:border-brand";
const primaryClass =
  "inline-flex h-12 w-full items-center justify-center rounded-[10px] bg-brand px-5 text-[15px] font-semibold text-white transition-colors hover:bg-brand-dark disabled:opacity-60";

/** Login sem senha: e-mail → código de 6 dígitos que chega no e-mail. */
export function LoginForm({ next }: { next: string }) {
  const initial: LoginState = { step: "email", email: "", next };
  const [emailState, emailAction, sending] = useActionState(sendCode, initial);
  const [codeState, codeAction, verifying] = useActionState(verifyCode, initial);
  // Volta para o passo do e-mail sem perder o que foi digitado.
  const [editingEmail, setEditingEmail] = useState(false);
  const [lastSent, setLastSent] = useState(emailState);

  if (lastSent !== emailState) {
    setLastSent(emailState);
    setEditingEmail(false);
  }

  const onCodeStep = emailState.step === "code" && !editingEmail;

  if (!onCodeStep) {
    return (
      <form action={emailAction} className="flex flex-col gap-4" noValidate>
        <input type="hidden" name="next" value={next} />
        <div className="flex flex-col gap-1.5">
          <label htmlFor="email" className="text-[13px] font-semibold">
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
            defaultValue={emailState.email}
            aria-invalid={Boolean(emailState.error)}
            aria-describedby={emailState.error ? "email-erro" : undefined}
            className={fieldClass}
          />
        </div>
        {emailState.error && (
          <p id="email-erro" role="alert" className="text-sm text-attention-dark">
            {emailState.error}
          </p>
        )}
        <button type="submit" disabled={sending} className={primaryClass}>
          {sending ? "Enviando…" : "Receber código por e-mail"}
        </button>
        <p className="text-[13px] leading-relaxed text-muted">
          Sem senha: a cada acesso enviamos um código para o seu e-mail. Se for a primeira vez, a conta é criada
          automaticamente.
        </p>
      </form>
    );
  }

  const error = codeState.email === emailState.email ? codeState.error : undefined;

  return (
    <div className="flex flex-col gap-4">
      <form action={codeAction} className="flex flex-col gap-4" noValidate>
        <input type="hidden" name="next" value={next} />
        <input type="hidden" name="email" value={emailState.email} />
        <p role="status" className="text-[15px] leading-relaxed">
          {emailState.info} Ele vale por alguns minutos.
        </p>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="token" className="text-[13px] font-semibold">
            Código de acesso
          </label>
          <input
            id="token"
            name="token"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]*"
            maxLength={10}
            required
            autoFocus
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "token-erro" : undefined}
            className={`${fieldClass} font-display text-xl tracking-[0.3em]`}
          />
        </div>
        {error && (
          <p id="token-erro" role="alert" className="text-sm text-attention-dark">
            {error}
          </p>
        )}
        <button type="submit" disabled={verifying} className={primaryClass}>
          {verifying ? "Conferindo…" : "Entrar"}
        </button>
      </form>

      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <button
          type="button"
          onClick={() => setEditingEmail(true)}
          className="min-h-11 font-semibold text-brand hover:text-brand-dark"
        >
          Trocar e-mail
        </button>
        <form action={emailAction}>
          <input type="hidden" name="next" value={next} />
          <input type="hidden" name="email" value={emailState.email} />
          <button
            type="submit"
            disabled={sending}
            className="min-h-11 font-semibold text-brand hover:text-brand-dark disabled:opacity-60"
          >
            {sending ? "Enviando…" : "Reenviar código"}
          </button>
        </form>
      </div>
    </div>
  );
}
