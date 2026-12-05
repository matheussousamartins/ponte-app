"use client";

import { useActionState } from "react";
import { saveFirstName, type FormState } from "@/app/actions";

export function NameForm() {
  const [state, action, pending] = useActionState(saveFirstName, {} as FormState);

  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="firstName" className="text-[13px] font-semibold">
          Seu primeiro nome
        </label>
        <input
          id="firstName"
          name="firstName"
          type="text"
          autoComplete="given-name"
          maxLength={60}
          required
          autoFocus
          aria-invalid={Boolean(state.error)}
          aria-describedby={state.error ? "nome-erro" : undefined}
          className="h-12 w-full rounded-[10px] border border-line-strong bg-white px-3.5 text-[15px] text-ink focus:border-brand"
        />
      </div>
      {state.error && (
        <p id="nome-erro" role="alert" className="text-sm text-attention-dark">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-12 w-full items-center justify-center rounded-[10px] bg-brand px-5 text-[15px] font-semibold text-white transition-colors hover:bg-brand-dark disabled:opacity-60"
      >
        {pending ? "Salvando…" : "Continuar"}
      </button>
    </form>
  );
}
