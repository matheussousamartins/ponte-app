"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { areas, stages } from "@/lib/mock-data";
import { completeInterview, createInterview, restartInterview } from "@/lib/data/interviews";
import { updateFirstName } from "@/lib/data/profile";

export type FormState = { error?: string };

/** Início → "Começar entrevista": salva a vaga, abre a sessão e vai para a entrevista. */
export async function startInterview(_prev: FormState, formData: FormData): Promise<FormState> {
  const description = String(formData.get("description") ?? "").trim();
  const area = String(formData.get("area") ?? "");
  const stage = String(formData.get("stage") ?? "");

  if (description.length < 20) return { error: "Cole a descrição da vaga (pelo menos algumas linhas)." };
  if (description.length > 20000) return { error: "A descrição está muito longa. Cole só o essencial da vaga." };
  if (!(areas as readonly string[]).includes(area) || !(stages as readonly string[]).includes(stage)) {
    return { error: "Escolha a área e a etapa da entrevista." };
  }

  let sessionId: string;
  try {
    sessionId = await createInterview({ description, area, stage });
  } catch (error) {
    console.error(error);
    return { error: "Não foi possível começar a entrevista. Tente de novo em instantes." };
  }
  redirect(`/entrevista?sessao=${sessionId}`);
}

/** Relatório → "Treinar de novo": nova sessão para a mesma vaga. */
export async function trainAgain(formData: FormData) {
  const sessionId = await restartInterview(String(formData.get("jobId") ?? ""));
  redirect(`/entrevista?sessao=${sessionId}`);
}

/** Entrevista → "Encerrar e ver relatório". Quem navega para /relatorio é o componente. */
export async function finishInterview(sessionId: string, answeredCount: number): Promise<{ ok: boolean }> {
  try {
    await completeInterview(sessionId, answeredCount);
  } catch (error) {
    console.error(error);
    return { ok: false };
  }
  revalidatePath("/relatorio");
  return { ok: true };
}

/** Primeiro acesso → "Como podemos te chamar?". */
export async function saveFirstName(_prev: FormState, formData: FormData): Promise<FormState> {
  const firstName = String(formData.get("firstName") ?? "").trim().replace(/\s+/g, " ");
  if (!firstName) return { error: "Digite como você quer ser chamado." };
  if (firstName.length > 60) return { error: "Use um nome mais curto (até 60 letras)." };

  try {
    await updateFirstName(firstName);
  } catch (error) {
    console.error(error);
    return { error: "Não foi possível salvar. Tente de novo." };
  }
  redirect("/");
}
