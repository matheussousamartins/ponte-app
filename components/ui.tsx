import type { ReactNode } from "react";

/** Cartão branco com borda, base de quase todas as seções. */
export function Card({
  children,
  className = "",
  as: Tag = "section",
  ...rest
}: {
  children: ReactNode;
  className?: string;
  as?: "section" | "div" | "aside";
  "aria-labelledby"?: string;
}) {
  return (
    <Tag className={`rounded-[20px] border border-line bg-white ${className}`} {...rest}>
      {children}
    </Tag>
  );
}

/** Barra de progresso de 0 a 100. */
export function ProgressBar({
  value,
  tone = "brand",
  label,
}: {
  value: number;
  tone?: "brand" | "attention";
  label: string;
}) {
  const color = tone === "attention" ? "bg-attention" : "bg-brand";
  return (
    <div
      className="h-2 rounded-full bg-track"
      role="progressbar"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div className={`h-2 rounded-full ${color}`} style={{ width: `${value}%` }} />
    </div>
  );
}

/** Anel com a nota geral. */
export function ScoreRing({ score, size = 148 }: { score: number; size?: number }) {
  const inner = size - 28;
  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-full"
      style={{
        width: size,
        height: size,
        background: `conic-gradient(var(--color-brand) 0 ${score}%, var(--color-track) ${score}% 100%)`,
      }}
      role="img"
      aria-label={`Nota geral ${score} de 100`}
    >
      <div
        className="flex flex-col items-center justify-center rounded-full bg-white"
        style={{ width: inner, height: inner }}
      >
        <span className="font-display text-[40px] font-semibold leading-none">{score}</span>
        <span className="mt-1 text-xs text-muted">de 100</span>
      </div>
    </div>
  );
}

/** Bloco "você disse" → "mais natural". */
export function CorrectionPair({ said, better }: { said: string; better: string }) {
  return (
    <div className="flex flex-col gap-1.5 rounded-xl bg-canvas px-4 py-3.5 text-sm">
      <span className="text-muted line-through">{said}</span>
      <span className="font-semibold">{better}</span>
    </div>
  );
}
