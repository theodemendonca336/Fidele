"use client";

import { useState } from "react";
import { criarClienteNavegador } from "@/lib/supabase/client";

type Modo = "entrar" | "criar";

function traduzirErro(modo: Modo, status: number | undefined, mensagem: string): string {
  const msg = mensagem.toLowerCase();
  if (msg.includes("invalid login credentials")) return "E-mail ou senha errados.";
  if (msg.includes("already registered") || msg.includes("already been registered")) {
    return "Esse e-mail já tem conta. Use a aba Entrar.";
  }
  if (msg.includes("email not confirmed")) {
    return "Esse e-mail ainda não foi confirmado. Fale com a Fidèle para liberar sua conta.";
  }
  if (msg.includes("password") && (msg.includes("weak") || msg.includes("least"))) {
    return "Senha fraca: use pelo menos 8 caracteres.";
  }
  if (msg.includes("signups not allowed") || msg.includes("signup is disabled")) {
    return "Cadastro por e-mail desligado no momento. Use o Google.";
  }
  if (status === 429 || msg.includes("rate limit")) {
    return "Muitas tentativas seguidas. Espere alguns minutos e tente de novo.";
  }
  const acao = modo === "criar" ? "criar a conta" : "entrar";
  return `Não foi possível ${acao}. Detalhe técnico: ${mensagem}`;
}

export function FormEntrar({ voltar, google }: { voltar: string; google: boolean }) {
  const [modo, setModo] = useState<Modo>("entrar");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [verSenha, setVerSenha] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  async function entrarComGoogle() {
    setErro(null);
    const redirectTo = `${window.location.origin}/auth/callback?voltar=${encodeURIComponent(voltar)}`;
    const { error } = await criarClienteNavegador().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo },
    });
    if (error) setErro("Não foi possível abrir o login do Google.");
  }

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    setAviso(null);
    setEnviando(true);
    const supabase = criarClienteNavegador();
    const credenciais = { email: email.trim(), password: senha };
    const { data, error } =
      modo === "criar"
        ? await supabase.auth.signUp(credenciais)
        : await supabase.auth.signInWithPassword(credenciais);

    if (error) {
      setEnviando(false);
      setErro(traduzirErro(modo, error.status, error.message));
      return;
    }
    if (!data.session) {
      // Cadastro feito, mas o Supabase ainda pede confirmação por e-mail.
      setEnviando(false);
      setAviso(
        "Conta criada. Falta confirmar o e-mail: abra a mensagem que chegou e clique no link. Se não chegar, fale com a Fidèle.",
      );
      return;
    }
    window.location.assign(voltar);
  }

  function trocarModo(novo: Modo) {
    setModo(novo);
    setErro(null);
    setAviso(null);
  }

  return (
    <div className="pilha">
      {google ? (
        <>
          <button className="btn btn-largo" onClick={entrarComGoogle} type="button">
            Entrar com Google
          </button>
          <div className="separador">ou com e-mail e senha</div>
        </>
      ) : null}

      <div className="abas" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={modo === "entrar"}
          className={modo === "entrar" ? "aba aba-ativa" : "aba"}
          onClick={() => trocarModo("entrar")}
        >
          Entrar
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={modo === "criar"}
          className={modo === "criar" ? "aba aba-ativa" : "aba"}
          onClick={() => trocarModo("criar")}
        >
          Criar conta
        </button>
      </div>

      <form className="pilha" onSubmit={enviar}>
        <label className="campo">
          E-mail
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="voce@exemplo.com"
          />
        </label>
        <label className="campo">
          Senha
          <input
            type={verSenha ? "text" : "password"}
            required
            minLength={8}
            autoComplete={modo === "criar" ? "new-password" : "current-password"}
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            placeholder={modo === "criar" ? "Pelo menos 8 caracteres" : ""}
          />
        </label>
        <label className="marcar">
          <input type="checkbox" checked={verSenha} onChange={(e) => setVerSenha(e.target.checked)} />
          Mostrar senha
        </label>
        <button className={google ? "btn2 btn-largo" : "btn btn-largo"} disabled={enviando}>
          {enviando ? "Aguarde..." : modo === "criar" ? "Criar conta" : "Entrar"}
        </button>
      </form>
      {aviso ? <p className="aviso">{aviso}</p> : null}
      {erro ? <p className="erro">{erro}</p> : null}
    </div>
  );
}
