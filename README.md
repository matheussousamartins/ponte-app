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

- `/entrar` · Entrar com e-mail e senha. `/cadastro` · Criar conta (nome, e-mail e senha).
- `/` · Início: cole a vaga e clique em "Começar entrevista" (salva a vaga e abre uma sessão).
- `/entrevista?sessao=<id>` · Entrevista simulada: microfone, transcrição e lista STAR simulados; "Ouvir pergunta" usa a voz em inglês do próprio navegador. "Encerrar" salva as respostas e gera o relatório.
- `/relatorio` · Último relatório: notas, frases corrigidas (com áudio do navegador) e próximos treinos.

## Configurar o Supabase

1. **Chaves**: em `.env.local`, `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (painel → **Connect**). Nunca use a chave secret / service_role no app.
2. **Tabelas**: no painel, **SQL Editor → New query**, cole o `supabase/migrations/0001_init.sql` e clique em **Run**; depois faça o mesmo com o `0002_profile_name_from_signup.sql`. Criam `profiles`, `jobs`, `interview_sessions` e `reports`, com regras de acesso (RLS): cada pessoa só vê o que é dela.
3. **URL do site**: **Authentication → URL Configuration → Site URL** = `http://localhost:3000` (troque pelo domínio quando publicar e inclua `https://SEU-DOMINIO/auth/confirm` em **Redirect URLs**).
4. **Confirmação de e-mail** (**Authentication → Sign In / Providers → Email → Confirm email**):
   - **Desligada**: quem se cadastra já entra direto. Bom para testar.
   - **Ligada** (recomendado antes de abrir para o público): o cadastro manda um link de confirmação. Em **Authentication → Emails**, edite o modelo **Confirm signup** para apontar para o app:

     ```html
     <h2>Confirme seu e-mail na Ponte</h2>
     <p><a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email">Confirmar e entrar</a></p>
     <p>Se não foi você, ignore este e-mail.</p>
     ```

     Sem essa troca o link padrão também funciona, mas só se for aberto no mesmo navegador do cadastro.
5. **Envio de e-mails**: o envio padrão do Supabase só entrega para e-mails da equipe do projeto e tem limite baixo por hora. Antes de abrir para outras pessoas, configure um SMTP próprio em **Authentication → Emails → SMTP Settings** (ex.: Resend).

### Voltar ao login por link mágico

O código continua no projeto, desligado. Para ligar:

1. Em `lib/auth-config.ts`, troque `LOGIN_METHOD` para `"magic-link"`. `/entrar` passa a pedir só o e-mail e `/cadastro` redireciona para `/entrar` (a conta é criada no primeiro acesso; o nome é pedido em `/boas-vindas`).
2. Em **Authentication → Emails**, edite o modelo **Magic Link** (e o **Confirm signup**, usado no primeiro acesso se a confirmação estiver ligada) com o link `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email`.

## Estrutura

| Pasta | O que tem |
| --- | --- |
| `app/` | As rotas: `page.tsx` (Início), `entrevista/`, `relatorio/`, o layout e o tema (`globals.css`) |
| `components/` | Barra lateral, formulário da vaga, sessão de entrevista, botões e cartões |
| `lib/mock-data.ts` | Tipos de todos os dados e o conteúdo de exemplo que ainda não vem do banco ou da IA |
| `lib/data/` | Leitura e gravação no Supabase (perfil, entrevistas, relatórios), devolvendo os tipos de `mock-data.ts` |
| `lib/supabase/` | Cliente do Supabase no servidor (usa o login da pessoa) |
| `lib/auth-config.ts` | Forma de login (`"password"` ou `"magic-link"`) |
| `proxy.ts` | Renova a sessão e manda para `/entrar` quem não fez login |
| `supabase/migrations/` | SQL das tabelas e regras de acesso |

## Stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 e Supabase (`@supabase/ssr`). As fontes Inter e Space Grotesk vêm pelo npm (`@fontsource-variable`), sem depender do Google Fonts.

## Próximos passos

1. ~~Banco e login com Supabase (usuário, vagas, sessões, relatórios).~~ Feito.
2. Entrevista com IA de verdade: perguntas geradas a partir da vaga, voz em tempo real e transcrição.
3. Relatório gerado pela IA a partir da transcrição, nos mesmos formatos de `lib/mock-data.ts`.
4. Diagnóstico gratuito e página de entrada para a validação.
