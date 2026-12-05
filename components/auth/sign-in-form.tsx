"use client";

import Link from "next/link";
import { useActionState } from "react";
import { resendConfirmation, signIn, type AuthFormState } from "@/app/entrar/actions";
import { PasswordField } from "./password-field";
import { fieldClass, labelClass, primaryButtonClass, textButtonClass } from "./styles";

/** Entrar com e-mail e senha. */
export function SignInForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(signIn, {} as AuthFormState);
  const [resendState, resendAction, resending] = useActionState(resendConfirmation, {} as AuthFormState);
  const resendFor = resendState.email === state.email ? resendState : undefined;

  return (
    <div className="flex flex-col gap-4">
      <form action={action} className="flex flex-col gap-4" noValidate>
        <input type="hidden" name="next" value={next} />
        <div className="flex flex-col gap-1.5">
          <label htmlFor="email" className={labelClass}>
            E-mail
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
            aria-describedby={state.error ? "entrar-erro" : undefined}
            className={fieldClass}
          />
        </div>
        <PasswordField autoComplete="current-password" describedBy={state.error ? "entrar-erro" : undefined} />
        {state.error && (
          <p id="entrar-erro" role="alert" className="text-sm text-attention-dark">
            {state.error}
          </p>
        )}
        <button type="submit" disabled={pending} className={primaryButtonClass}>
          {pending ? "Entrando…" : "Entrar"}
        </button>
      </form>

      {state.needsConfirmation && (
        <form action={resendAction} className="flex flex-col gap-1">
          <input type="hidden" name="email" value={state.email ?? ""} />
          <button type="submit" disabled={resending} className={`${textButtonClass} self-start`}>
            {resending ? "Reenviando…" : "Reenviar e-mail de confirmação"}
          </button>
          {(resendFor?.info || resendFor?.error) && (
            <p role="status" className={`text-sm ${resendFor.error ? "text-attention-dark" : "text-success"}`}>
              {resendFor.error ?? resendFor.info}
            </p>
          )}
        </form>
      )}

      <p className="text-sm text-muted">
        Ainda não tem conta?{" "}
        <Link href="/cadastro" className="inline-flex min-h-11 items-center font-semibold text-brand hover:text-brand-dark">
          Criar conta
        </Link>
      </p>
    </div>
  );
}
