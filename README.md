# Ponte · MVP

Telas do produto de inglês para conquistar vaga internacional: **Início** (colar a vaga), **Entrevista simulada** e **Relatório**. Login, vagas, sessões e relatórios ficam no Supabase; as perguntas, a transcrição e o conteúdo do relatório ainda são de exemplo (a IA entra na próxima etapa).

## Como rodar

Precisa do Node.js 20.9 ou mais novo.

```bash
npm install
cp .env.example .env.local   # e preencha com os dados do Supabase (veja abaixo)
npm run dev
```

Abra http://localhost:3000.

- `/entrar` · Login sem senha: e-mail → código de acesso enviado por e-mail. No primeiro acesso, pergunta o nome (`/boas-vindas`).
- `/` · Início: cole a vaga e clique em "Começar entrevista" (salva a vaga e abre uma sessão).
- `/entrevista?sessao=<id>` · Entrevista simulada: microfone, transcrição e lista STAR simulados; "Ouvir pergunta" usa a voz em inglês do próprio navegador. "Encerrar" salva as respostas e gera o relatório.
- `/relatorio` · Último relatório: notas, frases corrigidas (com áudio do navegador) e próximos treinos.

## Configurar o Supabase

1. **Chaves**: em `.env.local`, `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (painel → **Connect**). Nunca use a chave secret / service_role no app.
2. **Tabelas**: no painel, **SQL Editor → New query**, cole todo o `supabase/migrations/0001_init.sql` e clique em **Run**. Cria `profiles`, `jobs`, `interview_sessions` e `reports`, com regras de acesso (RLS): cada pessoa só vê o que é dela.
3. **URL do site**: **Authentication → URL Configuration → Site URL** = `http://localhost:3000` (troque pelo domínio quando publicar).
4. **E-mail com código**: em **Authentication → Emails**, edite os modelos **Magic Link** e **Confirm signup** (o primeiro acesso usa o segundo) para mandar o código. Exemplo de corpo:

   ```html
   <h2>Seu código de acesso à Ponte</h2>
   <p style="font-size:28px;letter-spacing:6px"><strong>{{ .Token }}</strong></p>
   <p>Ou entre direto por este link:
     <a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email">entrar na Ponte</a></p>
   <p>Se não foi você, ignore este e-mail.</p>
   ```

5. **Envio de e-mails**: o envio padrão do Supabase só entrega para e-mails da equipe do projeto e tem limite baixo por hora. Para testar, use o seu próprio e-mail; antes de abrir para outras pessoas, configure um SMTP próprio em **Authentication → Emails → SMTP Settings** (ex.: Resend).

## Estrutura

| Pasta | O que tem |
| --- | --- |
| `app/` | As rotas: `page.tsx` (Início), `entrevista/`, `relatorio/`, o layout e o tema (`globals.css`) |
| `components/` | Barra lateral, formulário da vaga, sessão de entrevista, botões e cartões |
| `lib/mock-data.ts` | Tipos de todos os dados e o conteúdo de exemplo que ainda não vem do banco ou da IA |
| `lib/data/` | Leitura e gravação no Supabase (perfil, entrevistas, relatórios), devolvendo os tipos de `mock-data.ts` |
| `lib/supabase/` | Cliente do Supabase no servidor (usa o login da pessoa) |
| `proxy.ts` | Renova a sessão e manda para `/entrar` quem não fez login |
| `supabase/migrations/` | SQL das tabelas e regras de acesso |

## Stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 e Supabase (`@supabase/ssr`). As fontes Inter e Space Grotesk vêm pelo npm (`@fontsource-variable`), sem depender do Google Fonts.

## Próximos passos

1. ~~Banco e login com Supabase (usuário, vagas, sessões, relatórios).~~ Feito.
2. Entrevista com IA de verdade: perguntas geradas a partir da vaga, voz em tempo real e transcrição.
3. Relatório gerado pela IA a partir da transcrição, nos mesmos formatos de `lib/mock-data.ts`.
4. Diagnóstico gratuito e página de entrada para a validação.
