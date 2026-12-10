"use client";

import { useState } from "react";
import { criarClienteNavegador } from "@/lib/supabase/client";

export function FormEntrar({
  voltar,
  google,
  email: comEmail,
}: {
  voltar: string;
  google: boolean;
  email: boolean;
}) {
  const [email, setEmail] = useState("");
  const [estado, setEstado] = useState<"livre" | "enviando" | "enviado">(
    "livre",
  );
  const [erro, setErro] = useState<string | null>(null);

  const callback = () =>
    `${window.location.origin}/auth/callback?voltar=${encodeURIComponent(voltar)}`;

  async function entrarComGoogle() {
    setErro(null);
    const { error } = await criarClienteNavegador().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: callback() },
    });
    if (error) setErro("Não foi possível abrir o login do Google.");
  }

  async function enviarLink(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    setEstado("enviando");
    const { error } = await criarClienteNavegador().auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: callback(), shouldCreateUser: true },
    });
    if (error) {
      setEstado("livre");
      const msg = error.message.toLowerCase();
      if (error.status === 429 || msg.includes("rate limit")) {
        setErro(
          "O Supabase só envia alguns e-mails por hora no plano grátis. Espere cerca de 1 hora e tente de novo.",
        );
      } else if (msg.includes("not authorized")) {
        setErro(
          "O e-mail grátis do Supabase só envia para e-mails da equipe do projeto. Use o e-mail da sua conta do Supabase ou ligue um e-mail próprio.",
        );
      } else {
        setErro(
          `Não foi possível enviar o link. Detalhe técnico: ${error.message}`,
        );
      }
      return;
    }
    setEstado("enviado");
  }

  if (estado === "enviado") {
    return (
      <div className="aviso">
        <b>Link enviado para {email}.</b> Abra o e-mail neste mesmo navegador e
        clique no link para entrar. Se não chegar em alguns minutos, olhe o
        spam.
      </div>
    );
  }

  return (
    <div className="pilha">
      {google ? (
        <>
          <button
            className="btn btn-largo"
            onClick={entrarComGoogle}
            type="button"
          >
            Entrar com Google
          </button>
          {comEmail ? <div className="separador">ou</div> : null}
        </>
      ) : null}
      {comEmail ? (
        <form className="pilha" onSubmit={enviarLink}>
          <label className="campo">
            Seu e-mail
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="voce@exemplo.com"
            />
          </label>
          <button
            className={google ? "btn2 btn-largo" : "btn btn-largo"}
            disabled={estado === "enviando"}
          >
            {estado === "enviando" ? "Enviando..." : "Receber link de acesso"}
          </button>
        </form>
      ) : null}
      {erro ? <p className="erro">{erro}</p> : null}
    </div>
  );
}
