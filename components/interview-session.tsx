"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { CheckIcon, ChevronLeftIcon, CircleIcon, MicIcon, ReplayIcon } from "./icons";
import { Card } from "./ui";
import { finishInterview } from "@/app/actions";
import { interviewer, starSteps, type InterviewQuestion } from "@/lib/mock-data";

type Phase = "question" | "recording" | "answered";

const WAVE_BARS = [14, 26, 40, 22, 48, 30, 52, 34, 20, 42, 24, 12];
const WORD_INTERVAL_MS = 170;

function formatTime(totalSeconds: number) {
  const m = Math.floor(totalSeconds / 60).toString().padStart(2, "0");
  const s = (totalSeconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

/** Lê a pergunta em voz alta com a voz em inglês do próprio navegador (gratuito). */
function speak(text: string, slow: boolean) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
  utterance.rate = slow ? 0.75 : 1;
  window.speechSynthesis.speak(utterance);
}

type Props = {
  sessionId: string;
  /** Título da vaga, mostrado no cabeçalho. */
  title: string;
  /** Etapa da entrevista (ex.: "Entrevista com recrutador"). */
  stage: string;
  questions: InterviewQuestion[];
};

export function InterviewSession({ sessionId, title, stage, questions }: Props) {
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>("question");
  const [wordsShown, setWordsShown] = useState(0);
  const [showTranslation, setShowTranslation] = useState(false);
  const [slow, setSlow] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const startedAt = useRef<number | null>(null);
  const router = useRouter();
  const [finishing, startFinishing] = useTransition();
  const [finishError, setFinishError] = useState(false);

  const question = questions[index];
  const total = questions.length;
  const isLast = index === total - 1;
  const answerWords = useMemo(() => question.sampleAnswer.split(" "), [question]);

  // Cronômetro da sessão.
  useEffect(() => {
    startedAt.current = Date.now();
    const id = setInterval(() => {
      if (startedAt.current) setElapsed(Math.floor((Date.now() - startedAt.current) / 1000));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  // Simula a transcrição ao vivo enquanto grava.
  useEffect(() => {
    if (phase !== "recording") return;
    const id = setInterval(() => {
      setWordsShown((n) => Math.min(n + 1, answerWords.length));
    }, WORD_INTERVAL_MS);
    return () => clearInterval(id);
  }, [phase, answerWords.length]);

  // Para a fala do navegador ao sair da tela.
  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  const progressRatio = answerWords.length ? wordsShown / answerWords.length : 0;
  // Situação, tarefa e ação aparecem conforme a resposta avança; o resultado fica para o relatório.
  const starDone = phase === "answered" ? 3 : Math.min(3, Math.floor(progressRatio * 3.6));
  const transcript = answerWords.slice(0, wordsShown).join(" ");
  const sessionProgress = ((index + (phase === "answered" ? 1 : 0)) / total) * 100;

  function toggleRecording() {
    if (phase === "recording") {
      setWordsShown(answerWords.length);
      setPhase("answered");
    } else {
      window.speechSynthesis?.cancel();
      setWordsShown(0);
      setPhase("recording");
    }
  }

  function nextQuestion() {
    setIndex((i) => Math.min(i + 1, total - 1));
    setPhase("question");
    setWordsShown(0);
    setShowTranslation(false);
  }

  /** Grava as respostas dadas até aqui e abre o relatório. */
  function finish() {
    const answered = index + (phase === "answered" ? 1 : 0);
    window.speechSynthesis?.cancel();
    setFinishError(false);
    startFinishing(async () => {
      const result = await finishInterview(sessionId, answered).catch(() => ({ ok: false }));
      if (result.ok) router.push("/relatorio");
      else setFinishError(true);
    });
  }

  function toggleSlow() {
    const next = !slow;
    setSlow(next);
    speak(question.text, next);
  }

  const pillClass =
    "inline-flex h-10 items-center gap-1.5 rounded-full border px-3.5 text-[13px] transition-colors";
  const pillIdle = "border-line bg-white text-ink-soft hover:border-line-strong";
  const pillOn = "border-brand-mid bg-brand-soft text-brand-dark";

  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line bg-white px-5 py-4 sm:px-10">
        <div className="flex min-w-0 items-center gap-3.5">
          <Link
            href="/"
            aria-label="Voltar ao início"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line text-ink hover:bg-canvas"
          >
            <ChevronLeftIcon />
          </Link>
          <div className="flex min-w-0 flex-col gap-0.5">
            <h1 className="text-lg font-semibold">{stage}</h1>
            <span className="truncate text-[13px] text-muted">{title}</span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-full bg-canvas px-3 py-2 text-[13px] font-semibold">
            Pergunta {index + 1} de {total}
          </span>
          <span className="rounded-full bg-canvas px-3 py-2 text-[13px] tabular-nums" aria-label="Tempo de sessão">
            {formatTime(elapsed)}
          </span>
          <button
            type="button"
            onClick={finish}
            disabled={finishing}
            className="inline-flex h-11 items-center rounded-[10px] border border-line-strong px-4 text-sm font-semibold text-ink hover:bg-canvas disabled:opacity-60"
          >
            {finishing ? "Gerando relatório…" : "Encerrar e ver relatório"}
          </button>
        </div>
      </header>

      <div className="h-1 bg-line" aria-hidden>
        <div className="h-1 bg-brand transition-all duration-500" style={{ width: `${sessionProgress}%` }} />
      </div>

      <div className="mx-auto flex w-full max-w-[1320px] flex-1 flex-col gap-6 px-5 py-8 sm:px-10 lg:flex-row">
        <Card as="div" className="flex min-w-0 flex-[2] flex-col items-center gap-7 px-6 py-10 text-center sm:px-14">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-soft font-bold text-brand-dark">
              {interviewer.initials}
            </span>
            <div className="flex flex-col items-start gap-0.5">
              <span className="text-[15px] font-semibold">
                {interviewer.name}, {interviewer.role}
              </span>
              <span className="text-[13px] text-muted">IA · {interviewer.accent}</span>
            </div>
          </div>

          <div className="flex max-w-2xl flex-col gap-3" aria-live="polite">
            <p className="font-display text-2xl leading-snug font-medium sm:text-[32px]">“{question.text}”</p>
            {showTranslation && <p className="text-[15px] text-muted">{question.translation}</p>}
          </div>

          <div className="flex flex-wrap justify-center gap-2.5">
            <button type="button" onClick={() => speak(question.text, slow)} className={`${pillClass} ${pillIdle}`}>
              <ReplayIcon size={16} />
              Ouvir pergunta
            </button>
            <button
              type="button"
              onClick={toggleSlow}
              aria-pressed={slow}
              className={`${pillClass} ${slow ? pillOn : pillIdle}`}
            >
              Mais devagar
            </button>
            <button
              type="button"
              onClick={() => setShowTranslation((v) => !v)}
              aria-pressed={showTranslation}
              className={`${pillClass} ${showTranslation ? pillOn : pillIdle}`}
            >
              Ver em português
            </button>
          </div>

          <div className="flex h-14 items-center gap-[5px]" aria-hidden>
            {WAVE_BARS.map((h, i) => (
              <span
                key={i}
                className={`w-[5px] rounded-[3px] ${phase === "recording" ? "bg-brand" : "bg-brand-light"}`}
                style={{
                  height: h,
                  animation: phase === "recording" ? `wave 0.9s ease-in-out ${i * 0.07}s infinite` : undefined,
                  transform: phase === "recording" ? undefined : "scaleY(0.35)",
                }}
              />
            ))}
          </div>

          <div className="flex flex-col items-center gap-3">
            {phase === "answered" ? (
              isLast ? (
                <button
                  type="button"
                  onClick={finish}
                  disabled={finishing}
                  className="inline-flex h-12 items-center rounded-xl bg-brand px-6 text-[15px] font-semibold text-white hover:bg-brand-dark disabled:opacity-60"
                >
                  {finishing ? "Gerando relatório…" : "Ver relatório"}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={nextQuestion}
                  className="inline-flex h-12 items-center rounded-xl bg-brand px-6 text-[15px] font-semibold text-white hover:bg-brand-dark"
                >
                  Próxima pergunta
                </button>
              )
            ) : (
              <button
                type="button"
                onClick={toggleRecording}
                aria-label={phase === "recording" ? "Parar e enviar a resposta" : "Começar a gravar a resposta"}
                className="flex h-[88px] w-[88px] items-center justify-center rounded-full bg-brand text-white shadow-[0_0_0_10px_var(--color-brand-soft)] transition-colors hover:bg-brand-dark"
              >
                {phase === "recording" ? (
                  <span className="h-[26px] w-[26px] rounded-md bg-white" />
                ) : (
                  <MicIcon size={34} />
                )}
              </button>
            )}
            <span className="text-sm text-muted" role="status">
              {phase === "question" && "Toque no microfone para responder"}
              {phase === "recording" && "Gravando sua resposta · toque para enviar"}
              {phase === "answered" && (isLast ? "Última pergunta respondida" : "Resposta enviada")}
            </span>
            {finishError && (
              <p role="alert" className="text-sm text-attention-dark">
                Não foi possível gerar o relatório. Tente de novo.
              </p>
            )}
          </div>
        </Card>

        <aside className="flex min-w-0 flex-1 flex-col gap-5 lg:max-w-sm">
          <Card aria-labelledby="star" className="flex flex-col gap-3.5 p-5 sm:p-6">
            <h2 id="star" className="text-base font-semibold">
              Estrutura da resposta (STAR)
            </h2>
            <ul className="flex flex-col gap-2.5 text-sm">
              {starSteps.map((step, i) => {
                const done = i < starDone;
                return (
                  <li key={step.key} className="flex items-center gap-2.5">
                    {done ? (
                      <CheckIcon className="shrink-0 text-success" aria-hidden={false} aria-label="Feito" role="img" />
                    ) : (
                      <CircleIcon className="shrink-0 text-[#9aa3b2]" aria-hidden={false} aria-label="Pendente" role="img" />
                    )}
                    <span>
                      <strong>{step.label}</strong> · {step.hint}
                    </span>
                  </li>
                );
              })}
            </ul>
          </Card>

          <Card aria-labelledby="transcricao" className="flex flex-1 flex-col gap-3.5 p-5 sm:p-6">
            <h2 id="transcricao" className="text-base font-semibold">
              Transcrição ao vivo
            </h2>
            {wordsShown === 0 ? (
              <p className="text-sm text-muted">Sua resposta aparece aqui enquanto você fala.</p>
            ) : (
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-muted">VOCÊ</span>
                <p className="text-sm leading-relaxed">
                  {transcript}
                  {phase === "recording" && "…"}
                </p>
              </div>
            )}
            {question.tip && phase === "answered" && (
              <div className="rounded-xl bg-canvas px-3.5 py-3 text-[13px] leading-normal text-ink-soft">
                Dica rápida: <span className="line-through">{question.tip.wrong}</span> →{" "}
                <strong>{question.tip.right}</strong>. A correção completa sai no relatório.
              </div>
            )}
          </Card>

          <p className="px-1 text-xs leading-normal text-muted">
            Versão de demonstração: a gravação e a transcrição são simuladas. A IA de voz entra na próxima etapa.
          </p>
        </aside>
      </div>
    </div>
  );
}
