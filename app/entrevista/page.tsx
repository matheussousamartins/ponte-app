import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { InterviewSession } from "@/components/interview-session";
import { getInterviewSession } from "@/lib/data/interviews";

export const metadata: Metadata = {
  title: "Entrevista simulada · Ponte",
};

async function InterviewLoader({ searchParams }: { searchParams: PageProps<"/entrevista">["searchParams"] }) {
  const { sessao } = await searchParams;
  // Sem sessão (ex.: link "Entrevistas" do menu): volta ao Início para colar a vaga.
  if (typeof sessao !== "string") redirect("/");

  const session = await getInterviewSession(sessao);
  if (!session) redirect("/");
  if (session.status === "completed") redirect("/relatorio");

  return (
    <InterviewSession
      key={session.id}
      sessionId={session.id}
      title={session.job.title}
      stage={session.stage}
      questions={session.questions}
    />
  );
}

export default function InterviewPage({ searchParams }: PageProps<"/entrevista">) {
  return (
    <Suspense
      fallback={
        <p role="status" className="px-5 py-10 text-center text-sm text-muted">
          Preparando a entrevista…
        </p>
      }
    >
      <InterviewLoader searchParams={searchParams} />
    </Suspense>
  );
}
