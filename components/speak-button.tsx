"use client";

import { PlayIcon } from "./icons";

/** Lê a frase em inglês com a voz do navegador. Depois será trocado pelo áudio gerado por IA. */
export function SpeakButton({ text, label }: { text: string; label: string }) {
  function handleClick() {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    window.speechSynthesis.speak(utterance);
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={label}
      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line-strong bg-white text-brand transition-colors hover:bg-brand-soft"
    >
      <PlayIcon />
    </button>
  );
}
