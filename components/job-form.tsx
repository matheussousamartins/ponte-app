"use client";

import { useActionState, useState } from "react";
import { MicIcon } from "./icons";
import { startInterview, type FormState } from "@/app/actions";
import { areas, sampleJob, stages } from "@/lib/mock-data";

/** Formulário "cole a vaga". Salva a vaga no Supabase, abre a sessão e vai para a entrevista. */
export function JobForm() {
  const [state, formAction, pending] = useActionState(startInterview, {} as FormState);
  const [description, setDescription] = useState(sampleJob.description);
  const [area, setArea] = useState<string>(areas[0]);
  const [stage, setStage] = useState<string>(stages[0]);

  const fieldClass =
    "h-11 rounded-[10px] border border-line-strong bg-white px-3 text-sm text-ink focus:border-brand";

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="vaga" className="text-[13px] font-semibold">
          Descrição ou link da vaga
        </label>
        <textarea
          id="vaga"
          name="description"
          rows={5}
          required
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full resize-y rounded-xl border border-line-strong bg-[#fbfcfd] px-4 py-3.5 text-sm leading-relaxed text-ink focus:border-brand"
        />
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <div className="flex min-w-[180px] flex-1 flex-col gap-1.5">
          <label htmlFor="area" className="text-[13px] font-semibold">
            Área
          </label>
          <select id="area" name="area" value={area} onChange={(e) => setArea(e.target.value)} className={fieldClass}>
            {areas.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
        </div>
        <div className="flex min-w-[220px] flex-1 flex-col gap-1.5">
          <label htmlFor="etapa" className="text-[13px] font-semibold">
            Etapa
          </label>
          <select id="etapa" name="stage" value={stage} onChange={(e) => setStage(e.target.value)} className={fieldClass}>
            {stages.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-11 items-center gap-2 rounded-[10px] bg-brand px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark disabled:opacity-60"
        >
          <MicIcon size={18} />
          {pending ? "Preparando…" : "Começar entrevista"}
        </button>
      </div>

      {state.error && (
        <p role="alert" className="text-sm text-attention-dark">
          {state.error}
        </p>
      )}
    </form>
  );
}
