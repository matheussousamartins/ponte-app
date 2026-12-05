"use client";

import Link from "next/link";
import { useActionState } from "react";
import { resendConfirmation, signUp, type AuthFormState } from "@/app/entrar/actions";
import { MIN_PASSWORD_LENGTH } from "@/lib/auth-config";
import { PasswordField } from "./password-field";
import { fieldClass, labelClass, primaryButtonClass, textButtonClass } from "./styles";

/** Criar conta com nome, e-mail e senha. */
export function SignUpForm() {
  const [state, action, pending] = useActionState(signUp, {} as AuthFormState);
  const [resendState, resendAction, resending] = useActionState(resendConfirmation, {} as AuthFormState);

  // Cadastro feito: falta confirmar o e-mail.
  if (state.info) {
    const resendMessage = resendState.email === state.email ? (resendState.error ?? resendState.info) : undefined;
    return (
      <div className="flex flex-col gap-4">
        <p role="status" className="rounded-xl bg-brand-soft px-4 py-3.5 text-[15px] leading-relaxed text-ink">
          {state.info}
        </p>
        <p className="text-sm leading-relaxed text-muted">
          Não chegou? Confira o spam ou peça outro link.
        </p>
        <form action={resendAction} className="flex flex-col gap-1">
          <input type="hidden" name="email" value={state.email ?? ""} />
          <button type="submit" disabled={resending} className={`${textButtonClass} self-start`}>
            {resending ? "Reenviando…" : "Reenviar e-mail de confirmação"}
          </button>
          {resendMessage && (
            <p role="status" className={`text-sm ${resendState.error ? "text-attention-dark" : "text-success"}`}>
              {resendMessage}
            </p>
          )}
        </form>
        <Link href="/entrar" className={`${textButtonClass} inline-flex items-center self-start`}>
          Já confirmei · Entrar
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <form action={action} className="flex flex-col gap-4" noValidate>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="firstName" className={labelClass}>
            Como podemos te chamar?
          </label>
          <input
            id="firstName"
            name="firstName"
            type="text"
            autoComplete="given-name"
            maxLength={60}
            required
            autoFocus
            defaultValue={state.firstName}
            className={fieldClass}
          />
        </div>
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
            defaultValue={state.email}
            className={fieldClass}
          />
        </div>
        <PasswordField
          autoComplete="new-password"
          minLength={MIN_PASSWORD_LENGTH}
          hint={`Pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`}
          describedBy={state.error ? "cadastro-erro" : undefined}
        />
        {state.error && (
          <p id="cadastro-erro" role="alert" className="text-sm text-attention-dark">
            {state.error}
          </p>
        )}
        <button type="submit" disabled={pending} className={primaryButtonClass}>
          {pending ? "Criando conta…" : "Criar conta"}
        </button>
      </form>

      <p className="text-sm text-muted">
        Já tem conta?{" "}
        <Link href="/entrar" className="inline-flex min-h-11 items-center font-semibold text-brand hover:text-brand-dark">
          Entrar
        </Link>
      </p>
    </div>
  );
}
