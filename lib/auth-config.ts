/**
 * Como a pessoa entra na Ponte.
 *
 * - "password": e-mail e senha, com telas /entrar e /cadastro (atual).
 * - "magic-link": só o e-mail; chega um link de acesso e a conta é criada no primeiro acesso.
 *   Para voltar a ele: troque o valor abaixo e ajuste o modelo "Magic Link" no Supabase
 *   (veja "Configurar o Supabase" no README). /cadastro passa a redirecionar para /entrar.
 */
export const LOGIN_METHOD: "password" | "magic-link" = "password";

/** Tamanho mínimo da senha no cadastro (o Supabase exige 6; usamos 8). */
export const MIN_PASSWORD_LENGTH = 8;
