import Link from "next/link";
import { Suspense } from "react";
import { Sidebar } from "@/components/sidebar";
import { JobForm } from "@/components/job-form";
import { Card, CorrectionPair, ProgressBar } from "@/components/ui";
import { ChatIcon, ClockIcon, FlameIcon, MailIcon } from "@/components/icons";
import { frequentMistakes, skills, todayPractice, user } from "@/lib/mock-data";
import { getProfile } from "@/lib/data/profile";

const practiceIcons = { chat: ChatIcon, mail: MailIcon, clock: ClockIcon };

const greetingClass = "text-[32px] font-semibold";

async function Greeting() {
  const profile = await getProfile();
  return <h1 className={greetingClass}>{profile?.firstName ? `Olá, ${profile.firstName}` : "Olá!"}</h1>;
}

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <Sidebar />

      <main className="flex w-full max-w-[1180px] min-w-0 flex-col gap-7 px-5 py-8 sm:px-10 md:py-10 lg:px-14">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-1.5">
            <Suspense fallback={<h1 className={greetingClass}>Olá!</h1>}>
              <Greeting />
            </Suspense>
            <p className="text-[15px] text-muted">
              Faltam {user.daysToInterview} dias para a sua entrevista. Hoje dá para treinar mais uma.
            </p>
          </div>
          <div className="flex items-center gap-2.5 rounded-full border border-line bg-white px-3.5 py-2.5 text-sm">
            <FlameIcon size={18} className="text-attention" />
            <span>
              <strong>{user.streakDays} dias</strong> seguidos treinando
            </span>
          </div>
        </header>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <Card aria-labelledby="nova" className="flex flex-col gap-5 p-6 sm:p-7">
            <div className="flex flex-col gap-1.5">
              <h2 id="nova" className="text-[22px] font-semibold">
                Treine a entrevista da vaga que você quer
              </h2>
              <p className="text-sm leading-relaxed text-muted">
                Cole a descrição ou o link da vaga. A IA monta a entrevista em inglês, o teste prático e o
                vocabulário dessa vaga.
              </p>
            </div>
            <JobForm />
          </Card>

          <Card as="aside" aria-labelledby="nivel" className="flex flex-col gap-5 p-6 sm:p-7">
            <h2 id="nivel" className="text-lg font-semibold">
              Seu inglês hoje
            </h2>
            <div className="flex items-baseline gap-2">
              <span className="font-display text-[44px] font-semibold leading-none text-brand">
                {user.level.current}
              </span>
              <span className="text-sm text-muted">meta: {user.level.target} para esta vaga</span>
            </div>
            <div className="flex flex-col gap-3">
              {skills.map((skill) => (
                <div key={skill.label} className="flex flex-col gap-1.5">
                  <div className="flex justify-between text-[13px]">
                    <span>{skill.label}</span>
                    <span className="text-muted">{skill.score}</span>
                  </div>
                  <ProgressBar value={skill.score} label={skill.label} />
                </div>
              ))}
            </div>
            <Link href="/relatorio" className="text-sm font-semibold text-brand hover:text-brand-dark">
              Ver último relatório →
            </Link>
          </Card>
        </div>

        <section aria-labelledby="hoje" className="flex flex-col gap-3.5">
          <h2 id="hoje" className="text-lg font-semibold">
            Para hoje
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {todayPractice.map((item) => {
              const Icon = practiceIcons[item.icon];
              return (
                <Link
                  key={item.title}
                  href={item.href}
                  className="flex flex-col gap-2.5 rounded-2xl border border-line bg-white p-5 text-ink transition-colors hover:border-brand-mid"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand">
                    <Icon />
                  </span>
                  <span className="text-[15px] font-semibold">{item.title}</span>
                  <span className="text-[13px] leading-snug text-muted">{item.description}</span>
                </Link>
              );
            })}
          </div>
        </section>

        <Card aria-labelledby="erros" className="flex flex-col gap-3.5 px-6 py-6 sm:px-7">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="erros" className="text-lg font-semibold">
              Erros que mais se repetem
            </h2>
            <span className="text-[13px] text-muted">das suas últimas 5 sessões</span>
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            {frequentMistakes.map((m) => (
              <CorrectionPair key={m.said} said={m.said} better={m.better} />
            ))}
          </div>
        </Card>
      </main>
    </div>
  );
}
