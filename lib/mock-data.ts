// Dados de exemplo do MVP. Vagas, sessões e relatórios já vêm do Supabase (lib/data/);
// perguntas e conteúdo do relatório ainda saem daqui até a IA entrar.
// Mantenha os mesmos formatos (tipos abaixo) para a troca ser simples.

export type SkillScore = { label: string; score: number };

export type Correction = { said: string; better: string };

export type PracticeItem = {
  title: string;
  description: string;
  href: string;
  duration: string;
  icon: "chat" | "mail" | "clock";
};

export type InterviewQuestion = {
  id: string;
  text: string;
  translation: string;
  /** Resposta de exemplo usada para simular a transcrição ao vivo. */
  sampleAnswer: string;
  tip?: { wrong: string; right: string };
};

export type Criterion = {
  label: string;
  score: number;
  comment: string;
  needsWork?: boolean;
};

/** Próximo treino sugerido no relatório (como PracticeItem, sem ícone). */
export type NextStep = {
  title: string;
  description: string;
  href: string;
  duration: string;
};

/** Relatório de uma sessão de entrevista. */
export type Report = {
  score: number;
  verdict: string;
  headline: string;
  meta: string;
  criteria: Criterion[];
  corrections: Correction[];
  next: NextStep[];
};

/** Vaga colada no Início. */
export type JobPosting = {
  title: string;
  description: string;
  area: string;
  stage: string;
};

/** Resposta dada a uma pergunta da entrevista. */
export type InterviewAnswer = { questionId: string; transcript: string };

export const user = {
  firstName: "Matheus",
  streakDays: 12,
  daysToInterview: 6,
  plan: { name: "Plano gratuito", used: 1, limit: 2 },
  level: { current: "B1+", target: "B2" },
};

export const skills: SkillScore[] = [
  { label: "Fala", score: 68 },
  { label: "Escrita", score: 61 },
  { label: "Compreensão", score: 79 },
];

export const areas = ["Suporte, CS e CX", "Vendas", "Account management"] as const;

export const stages = [
  "Entrevista com recrutador",
  "Entrevista com o gestor",
  "Teste prático",
] as const;

export const sampleJob = {
  title: "Technical Support Specialist (LATAM)",
  meta: "Remoto · USD",
  description:
    "Technical Support Specialist (LATAM) · Remote · USD\nWe're looking for someone with 3+ years in SaaS support, fluent in English and Portuguese, to help customers via chat, email and calls…",
};

export const todayPractice: PracticeItem[] = [
  {
    title: "Entrevista simulada",
    description: "Recrutador · 15 min · perguntas comportamentais",
    href: "/entrevista",
    duration: "15 min",
    icon: "chat",
  },
  {
    title: "Teste prático: ticket escrito",
    description: "Cliente com cobrança duplicada · 10 min",
    href: "#",
    duration: "10 min",
    icon: "mail",
  },
  {
    title: "Treino diário",
    description: "5 min · revisão dos seus erros de ontem",
    href: "#",
    duration: "5 min",
    icon: "clock",
  },
];

export const frequentMistakes: Correction[] = [
  { said: "I have 31 years.", better: "I'm 31." },
  { said: "Let me explain you the problem.", better: "Let me explain the problem to you." },
  { said: "Actually I work with support.", better: "Currently, I work in support." },
];

export const interviewer = {
  name: "Sarah",
  role: "recrutadora",
  initials: "SR",
  accent: "sotaque americano",
};

export const interviewQuestions: InterviewQuestion[] = [
  {
    id: "q1",
    text: "Hi! Thanks for joining. Could you tell me a little about yourself?",
    translation: "Oi! Obrigada por participar. Você pode falar um pouco sobre você?",
    sampleAnswer:
      "Sure! I've worked in customer support for five years, mostly with SaaS products. Currently, I help customers set up AI agents on WhatsApp…",
  },
  {
    id: "q2",
    text: "Why are you interested in a remote role with an international company?",
    translation: "Por que você se interessa por uma vaga remota numa empresa internacional?",
    sampleAnswer:
      "I want to grow in a global team and use my English every day. I also like working with customers from different cultures…",
  },
  {
    id: "q3",
    text: "How do you prioritize tickets when the queue is full?",
    translation: "Como você prioriza os tickets quando a fila está cheia?",
    sampleAnswer:
      "First I check the SLA and the impact. If a customer can't use the product, that comes first. Then I group similar issues…",
  },
  {
    id: "q4",
    text: "Tell me about a time you handled a frustrated customer. What did you do, and what was the result?",
    translation:
      "Conte sobre uma vez em que você lidou com um cliente frustrado. O que você fez e qual foi o resultado?",
    sampleAnswer:
      "So, in my last job, a customer was very angry because he was charged two times. My task was to solve this in the same day and keep him as a client…",
    tip: { wrong: "in the same day", right: "on the same day" },
  },
  {
    id: "q5",
    text: "Describe a situation where you had to explain something technical to a non-technical person.",
    translation: "Descreva uma situação em que você explicou algo técnico para alguém que não é da área.",
    sampleAnswer:
      "A client didn't understand why the agent stopped answering. I used a simple example and showed the setting step by step…",
  },
  {
    id: "q6",
    text: "Tell me about a mistake you made at work and what you learned.",
    translation: "Fale de um erro que você cometeu no trabalho e o que aprendeu.",
    sampleAnswer:
      "Once I promised a fix date without checking with the tech team. Now I always confirm before giving a deadline…",
  },
  {
    id: "q7",
    text: "What are your salary expectations for this role?",
    translation: "Qual é a sua expectativa salarial para esta vaga?",
    sampleAnswer:
      "Based on my experience and the market for this role, I'm looking for something between…",
  },
  {
    id: "q8",
    text: "Do you have any questions for me?",
    translation: "Você tem alguma pergunta para mim?",
    sampleAnswer:
      "Yes! What does success look like in the first three months, and how is the support team organized?",
  },
];

export const starSteps = [
  { key: "situation", label: "Situação", hint: "o cliente e o problema" },
  { key: "task", label: "Tarefa", hint: "o que cabia a você" },
  { key: "action", label: "Ação", hint: "o que você fez" },
  { key: "result", label: "Resultado", hint: "com um número, se puder" },
] as const;

export const report: Report = {
  score: 72,
  verdict: "Quase pronto para esta vaga",
  headline: "Você se comunica bem. Falta fechar as respostas com resultado.",
  meta: "Entrevista com recrutador · Technical Support Specialist (LATAM) · 8 perguntas · 12 min",
  criteria: [
    { label: "Clareza", score: 78, comment: "Respostas diretas e fáceis de seguir." },
    {
      label: "Estrutura (STAR)",
      score: 58,
      comment: "Em 5 de 8 respostas faltou o resultado.",
      needsWork: true,
    },
    { label: "Vocabulário de suporte", score: 74, comment: "Use mais: escalate, follow up, root cause." },
    { label: "Fluência", score: 70, comment: "Poucas pausas longas; “so” e “like” em excesso." },
    { label: "Gramática", score: 69, comment: "Preposições e tempos verbais no passado." },
    { label: "Pronúncia", score: 75, comment: "Atenção ao “th” e ao final em “-ed”." },
  ] satisfies Criterion[],
  corrections: [
    { said: "He was charged two times.", better: "He was charged twice." },
    { said: "I solved this in the same day.", better: "I resolved it on the same day." },
    {
      said: "And the customer stayed happy.",
      better: "He renewed his plan the next month, and our CSAT for that case was 5/5.",
    },
  ] satisfies Correction[],
  next: [
    {
      duration: "5 min",
      title: "Fechar respostas com resultado",
      description: "Refaça 3 perguntas terminando com um número.",
      href: "/entrevista",
    },
    {
      duration: "10 min",
      title: "Teste prático: ticket escrito",
      description: "É a próxima etapa provável desta vaga.",
      href: "#",
    },
    {
      duration: "3 min",
      title: "Preposições: in, on, at",
      description: "Vai para o seu treino diário de amanhã.",
      href: "#",
    },
  ],
};
