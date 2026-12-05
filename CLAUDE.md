@AGENTS.md

# Ponte · contexto para o Claude Code

Produto de inglês que ajuda brasileiros a conquistar vaga internacional: a pessoa cola a vaga e treina a entrevista em inglês e o teste prático daquela vaga, com IA. Primeira trilha: suporte, CS e CX.

## Estado atual

- Supabase: login com e-mail e senha (`signInWithPassword`/`signUp`; o link mágico está pronto e desligado em `lib/auth-config.ts`), perfis, vagas, sessões e relatórios. SQL em `supabase/migrations/` (aplicado à mão no SQL Editor; toda tabela nova precisa de RLS).
- Ainda simulados: perguntas, gravação, transcrição e o conteúdo do relatório (vêm de `lib/mock-data.ts`), além de sequência, nível, habilidades, erros frequentes e plano.
- Rotas: `/entrar`, `/cadastro` e `/auth/confirm` (abertas), `/boas-vindas` (nome, se faltar), `/` (Início), `/entrevista?sessao=<id>` (componente cliente `components/interview-session.tsx`), `/relatorio` (último relatório).
- Acesso a dados: só por `lib/data/*` (servidor), com o cliente de `lib/supabase/server.ts`. Mutações em Server Actions (`app/actions.ts`, `app/entrar/actions.ts`). `proxy.ts` faz só a checagem otimista de login; quem protege os dados é o RLS.
- `cacheComponents` está ligado: componentes que leem cookies/`searchParams` (ou seja, o Supabase) precisam ficar dentro de `<Suspense>`.

## Convenções

- Textos da interface em português do Brasil; conteúdo de treino (perguntas, frases) em inglês.
- Cores e fontes só pelos tokens do tema em `app/globals.css` (`brand`, `ink`, `muted`, `line`, `canvas`, `attention`...). Um azul de destaque; laranja (`attention`) só para o que pede atenção.
- Acessibilidade: botões e links de verdade, `aria-label` em botões só com ícone, alvo de toque de pelo menos 44 px.
- Ao trocar dados de exemplo por dados reais, mantenha os tipos exportados em `lib/mock-data.ts`.
- Antes de entregar: `npm run lint` e `npm run build` sem erros.

## Próxima etapa

Entrevista com IA de verdade: perguntas a partir da vaga (`questionsFor` em `lib/data/interviews.ts`), voz em tempo real e relatório gerado pela IA (`completeInterview`), nos formatos de `lib/mock-data.ts`.
