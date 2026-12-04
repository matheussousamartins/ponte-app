@AGENTS.md

# Ponte · contexto para o Claude Code

Produto de inglês que ajuda brasileiros a conquistar vaga internacional: a pessoa cola a vaga e treina a entrevista em inglês e o teste prático daquela vaga, com IA. Primeira trilha: suporte, CS e CX.

## Estado atual

- MVP só de interface, com dados de exemplo em `lib/mock-data.ts`. Gravação, transcrição e notas são simuladas.
- Rotas: `/` (Início), `/entrevista` (sessão, componente cliente `components/interview-session.tsx`), `/relatorio`.
- A vaga colada no Início vai para `sessionStorage` (chave `ponte:vaga`) e aparece no cabeçalho da entrevista.

## Convenções

- Textos da interface em português do Brasil; conteúdo de treino (perguntas, frases) em inglês.
- Cores e fontes só pelos tokens do tema em `app/globals.css` (`brand`, `ink`, `muted`, `line`, `canvas`, `attention`...). Um azul de destaque; laranja (`attention`) só para o que pede atenção.
- Acessibilidade: botões e links de verdade, `aria-label` em botões só com ícone, alvo de toque de pelo menos 44 px.
- Ao trocar dados de exemplo por dados reais, mantenha os tipos exportados em `lib/mock-data.ts`.
- Antes de entregar: `npm run lint` e `npm run build` sem erros.

## Próxima etapa

Supabase (login, vagas, sessões, relatórios) e a entrevista com IA de verdade (perguntas a partir da vaga, voz em tempo real, relatório gerado pela IA).
