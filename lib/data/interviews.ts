import { createClient } from "@/lib/supabase/server";
import {
  interviewQuestions,
  report as sampleReport,
  type InterviewAnswer,
  type InterviewQuestion,
  type JobPosting,
  type Report,
} from "@/lib/mock-data";

export type InterviewSessionData = {
  id: string;
  jobId: string;
  stage: string;
  status: "in_progress" | "completed";
  questions: InterviewQuestion[];
  job: JobPosting;
};

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (value: string) => UUID_RE.test(value);

/** Título da vaga: a primeira linha da descrição colada. */
export function jobTitleFrom(description: string) {
  const firstLine = description.trim().split("\n")[0]?.trim() ?? "";
  return (firstLine || "Vaga sem título").slice(0, 90);
}

/**
 * Perguntas da sessão. Por enquanto as de exemplo; na próxima etapa, a IA gera a partir da vaga
 * (aí esta função passa a receber a vaga).
 */
function questionsFor(): InterviewQuestion[] {
  return interviewQuestions;
}

/** Guarda a vaga e abre uma sessão de entrevista para ela. Devolve o id da sessão. */
export async function createInterview(input: Omit<JobPosting, "title">) {
  const supabase = await createClient();
  const job: JobPosting = { ...input, title: jobTitleFrom(input.description) };

  const { data: jobRow, error: jobError } = await supabase.from("jobs").insert(job).select("id").single();
  if (jobError) throw new Error(`Erro ao salvar a vaga: ${jobError.message}`);

  return insertSession(jobRow.id, job);
}

/** Nova sessão para uma vaga já salva ("Treinar de novo"). */
export async function restartInterview(jobId: string) {
  if (!isUuid(jobId)) throw new Error("Vaga inválida.");
  const supabase = await createClient();
  const { data: job, error } = await supabase
    .from("jobs")
    .select("title, description, area, stage")
    .eq("id", jobId)
    .single<JobPosting>();
  if (error) throw new Error(`Vaga não encontrada: ${error.message}`);

  return insertSession(jobId, job);
}

async function insertSession(jobId: string, job: JobPosting) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("interview_sessions")
    .insert({ job_id: jobId, stage: job.stage, questions: questionsFor() })
    .select("id")
    .single();
  if (error) throw new Error(`Erro ao abrir a sessão: ${error.message}`);
  return data.id as string;
}

type SessionRow = {
  id: string;
  job_id: string;
  stage: string;
  status: "in_progress" | "completed";
  questions: InterviewQuestion[];
  started_at: string;
  jobs: JobPosting;
};

async function getSessionRow(sessionId: string) {
  if (!isUuid(sessionId)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("interview_sessions")
    .select("id, job_id, stage, status, questions, started_at, jobs (title, description, area, stage)")
    .eq("id", sessionId)
    .maybeSingle<SessionRow>();
  if (error) throw new Error(`Erro ao ler a sessão: ${error.message}`);
  return data;
}

/** Sessão da pessoa logada, ou null se não existir (ou for de outra pessoa). */
export async function getInterviewSession(sessionId: string): Promise<InterviewSessionData | null> {
  const row = await getSessionRow(sessionId);
  if (!row) return null;
  return {
    id: row.id,
    jobId: row.job_id,
    stage: row.stage,
    status: row.status,
    questions: row.questions,
    job: row.jobs,
  };
}

/**
 * Encerra a sessão: guarda as respostas e gera o relatório.
 * As respostas e o relatório ainda são simulados (resposta de exemplo e relatório de exemplo);
 * na próxima etapa entram a transcrição real e o relatório da IA.
 */
export async function completeInterview(sessionId: string, answeredCount: number) {
  const row = await getSessionRow(sessionId);
  if (!row) throw new Error("Sessão não encontrada.");

  const count = Math.max(0, Math.min(Math.floor(answeredCount) || 0, row.questions.length));
  const answers: InterviewAnswer[] = row.questions
    .slice(0, count)
    .map((q) => ({ questionId: q.id, transcript: q.sampleAnswer }));

  const endedAt = new Date();
  const minutes = Math.max(1, Math.round((endedAt.getTime() - new Date(row.started_at).getTime()) / 60000));

  const supabase = await createClient();
  const { error: sessionError } = await supabase
    .from("interview_sessions")
    .update({ status: "completed", answers, ended_at: endedAt.toISOString() })
    .eq("id", row.id);
  if (sessionError) throw new Error(`Erro ao encerrar a sessão: ${sessionError.message}`);

  const report: Report = {
    ...sampleReport,
    meta: [
      row.stage,
      row.jobs.title,
      `${count} ${count === 1 ? "pergunta" : "perguntas"}`,
      `${minutes} min`,
    ].join(" · "),
  };

  // upsert: clicar duas vezes em "Encerrar" não cria um segundo relatório.
  const { error: reportError } = await supabase
    .from("reports")
    .upsert({ session_id: row.id, ...report }, { onConflict: "session_id" });
  if (reportError) throw new Error(`Erro ao salvar o relatório: ${reportError.message}`);
}
