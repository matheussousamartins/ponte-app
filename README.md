# Ponte · MVP da interface

Telas do produto de inglês para conquistar vaga internacional: **Início** (colar a vaga), **Entrevista simulada** e **Relatório**. Nesta etapa tudo funciona com dados de exemplo; a IA entra na próxima.

## Como rodar

Precisa do Node.js 20.9 ou mais novo.

```bash
npm install
npm run dev
```

Abra http://localhost:3000.

- `/` · Início: cole a vaga e clique em "Começar entrevista".
- `/entrevista` · Entrevista simulada: microfone, transcrição e lista STAR simulados; "Ouvir pergunta" usa a voz em inglês do próprio navegador.
- `/relatorio` · Relatório: notas, frases corrigidas (com áudio do navegador) e próximos treinos.

## Estrutura

| Pasta | O que tem |
| --- | --- |
| `app/` | As rotas: `page.tsx` (Início), `entrevista/`, `relatorio/`, o layout e o tema (`globals.css`) |
| `components/` | Barra lateral, formulário da vaga, sessão de entrevista, botões e cartões |
| `lib/mock-data.ts` | Todos os dados de exemplo, com os tipos. É o que será trocado por IA e banco |

## Stack

Next.js 16 (App Router), React 19, TypeScript e Tailwind CSS 4. As fontes Inter e Space Grotesk vêm pelo npm (`@fontsource-variable`), sem depender do Google Fonts.

## Próximos passos

1. Banco e login com Supabase (usuário, vagas, sessões, relatórios).
2. Entrevista com IA de verdade: perguntas geradas a partir da vaga, voz em tempo real e transcrição.
3. Relatório gerado pela IA a partir da transcrição, nos mesmos formatos de `lib/mock-data.ts`.
4. Diagnóstico gratuito e página de entrada para a validação.
