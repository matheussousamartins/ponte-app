import { createClient } from "@/lib/supabase/server";
import type { Report } from "@/lib/mock-data";

export type ReportWithJob = Report & { jobId: string };

type ReportRow = Report & { interview_sessions: { job_id: string } };

/** Último relatório da pessoa logada, ou null se ela ainda não fez nenhuma entrevista. */
export async function getLatestReport(): Promise<ReportWithJob | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("reports")
    .select("score, verdict, headline, meta, criteria, corrections, next, interview_sessions (job_id)")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle<ReportRow>();
  if (error) throw new Error(`Erro ao ler o relatório: ${error.message}`);
  if (!data) return null;

  const { interview_sessions, ...report } = data;
  return { ...report, jobId: interview_sessions.job_id };
}
