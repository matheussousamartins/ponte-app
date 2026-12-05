import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Card, ProgressBar, ScoreRing } from "@/components/ui";
import { ChevronLeftIcon } from "@/components/icons";
import { SpeakButton } from "@/components/speak-button";
import { trainAgain } from "@/app/actions";
import { getLatestReport } from "@/lib/data/reports";

export const metadata: Metadata = {
  title: "Relatório da entrevista · Ponte",
};

const primaryButton =
  "inline-flex h-11 items-center rounded-[10px] bg-brand px-[18px] text-sm font-semibold text-white hover:bg-brand-dark";

export default function ReportPage() {
  return (
    <main className="mx-auto flex w-full max-w-[1120px] flex-col gap-6 px-5 pt-8 pb-14 sm:px-10">
      <Suspense
        fallback={
          <p role="status" className="py-10 text-center text-sm text-muted">
            Carregando o relatório…
          </p>
        }
      >
        <ReportContent />
      </Suspense>
    </main>
  );
}

function BackLink() {
  return (
    <Link
      href="/"
      className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-brand hover:text-brand-dark"
    >
      <ChevronLeftIcon size={18} />
      Início
    </Link>
  );
}

async function ReportContent() {
  const report = await getLatestReport();

  if (!report) {
    return (
      <>
        <BackLink />
        <Card aria-labelledby="titulo" className="flex flex-col items-start gap-3 p-6 sm:p-8">
          <h1 id="titulo" className="text-[28px] leading-tight font-semibold">
            Você ainda não tem relatório
          </h1>
          <p className="text-[15px] leading-relaxed text-muted">
            Cole uma vaga no Início e faça a primeira entrevista simulada. O relatório aparece aqui no final.
          </p>
          <Link href="/" className={primaryButton}>
            Começar uma entrevista
          </Link>
        </Card>
      </>
    );
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <BackLink />
        <form action={trainAgain}>
          <input type="hidden" name="jobId" value={report.jobId} />
          <button type="submit" className={primaryButton}>
            Treinar de novo
          </button>
        </form>
      </div>

      <Card aria-labelledby="titulo" className="flex flex-wrap items-center gap-8 p-6 sm:p-8">
        <ScoreRing score={report.score} />
        <div className="flex min-w-0 flex-[1_1_360px] flex-col gap-2.5">
          <span className="self-start rounded-full bg-attention-soft px-2.5 py-1.5 text-xs font-semibold text-attention-dark">
            {report.verdict}
          </span>
          <h1 id="titulo" className="text-[28px] leading-tight font-semibold">
            {report.headline}
          </h1>
          <p className="text-[15px] leading-relaxed text-muted">{report.meta}</p>
        </div>
      </Card>

      <Card aria-labelledby="criterios" className="flex flex-col gap-5 p-6 sm:px-8 sm:py-7">
        <h2 id="criterios" className="text-lg font-semibold">
          Nota por critério
        </h2>
        <div className="grid gap-x-10 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
          {report.criteria.map((c) => (
            <div key={c.label} className="flex flex-col gap-1.5">
              <div className="flex justify-between text-sm">
                <span className="font-semibold">{c.label}</span>
                <span>{c.score}</span>
              </div>
              <ProgressBar value={c.score} label={c.label} tone={c.needsWork ? "attention" : "brand"} />
              <span className="text-[13px] text-muted">{c.comment}</span>
            </div>
          ))}
        </div>
      </Card>

      <Card aria-labelledby="frases" className="flex flex-col gap-4 p-6 sm:px-8 sm:py-7">
        <h2 id="frases" className="text-lg font-semibold">
          Suas frases, mais naturais
        </h2>
        <ul className="flex flex-col gap-3">
          {report.corrections.map((c) => (
            <li key={c.said} className="flex flex-wrap items-center gap-4 rounded-[14px] bg-canvas px-[18px] py-4">
              <div className="flex min-w-[220px] flex-1 flex-col gap-1">
                <span className="text-xs font-semibold text-muted">VOCÊ DISSE</span>
                <span className="text-[15px]">{c.said}</span>
              </div>
              <div className="flex min-w-[220px] flex-1 flex-col gap-1">
                <span className="text-xs font-semibold text-brand-dark">MAIS NATURAL</span>
                <span className="text-[15px] font-semibold">{c.better}</span>
              </div>
              <SpeakButton text={c.better} label={`Ouvir: ${c.better}`} />
            </li>
          ))}
        </ul>
      </Card>

      <section aria-labelledby="proximo" className="flex flex-col gap-3.5">
        <h2 id="proximo" className="text-lg font-semibold">
          O que treinar agora
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {report.next.map((item) => (
            <Link
              key={item.title}
              href={item.href}
              className="flex flex-col gap-2 rounded-2xl border border-line bg-white p-5 text-ink transition-colors hover:border-brand-mid"
            >
              <span className="text-xs font-semibold text-brand-dark">{item.duration.toUpperCase()}</span>
              <span className="text-[15px] font-semibold">{item.title}</span>
              <span className="text-[13px] leading-snug text-muted">{item.description}</span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
