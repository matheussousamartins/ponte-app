"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { MicIcon } from "./icons";
import { areas, sampleJob, stages } from "@/lib/mock-data";

export const JOB_STORAGE_KEY = "ponte:vaga";

export type SavedJob = { description: string; area: string; stage: string };

/** Formulário "cole a vaga". Por enquanto guarda a vaga no navegador e abre a entrevista. */
export function JobForm() {
  const router = useRouter();
  const [description, setDescription] = useState(sampleJob.description);
  const [area, setArea] = useState<string>(areas[0]);
  const [stage, setStage] = useState<string>(stages[0]);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const job: SavedJob = { description, area, stage };
    try {
      sessionStorage.setItem(JOB_STORAGE_KEY, JSON.stringify(job));
    } catch {
      // Sem armazenamento disponível: segue com a vaga de exemplo.
    }
    router.push("/entrevista");
  }

  const fieldClass =
    "h-11 rounded-[10px] border border-line-strong bg-white px-3 text-sm text-ink focus:border-brand";

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="vaga" className="text-[13px] font-semibold">
          Descrição ou link da vaga
        </label>
        <textarea
          id="vaga"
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
          <select id="area" value={area} onChange={(e) => setArea(e.target.value)} className={fieldClass}>
            {areas.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
        </div>
        <div className="flex min-w-[220px] flex-1 flex-col gap-1.5">
          <label htmlFor="etapa" className="text-[13px] font-semibold">
            Etapa
          </label>
          <select id="etapa" value={stage} onChange={(e) => setStage(e.target.value)} className={fieldClass}>
            {stages.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          className="inline-flex h-11 items-center gap-2 rounded-[10px] bg-brand px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark"
        >
          <MicIcon size={18} />
          Começar entrevista
        </button>
      </div>
    </form>
  );
}
