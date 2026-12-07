"use client";

import { useState } from "react";
import { criarClienteNavegador } from "@/lib/supabase/client";

export function FormEntrar({ voltar, google }: { voltar: string; google: boolean }) {
  const [email, setEmail] = useState("");
  const [estado, setEstado] = useState<"livre" | "enviando" | "enviado">("livre");
  const [erro, setErro] = useState<string | null>(null);

  const callback = () => `${window.location.origin}/auth/callback?voltar=${encodeURIComponent(voltar)}`;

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
      setErro(
        error.status === 429
          ? "Muitos pedidos seguidos. Espere alguns minutos e tente de novo."
          : "Não foi possível enviar o link. Confira o e-mail.",
      );
      return;
    }
    setEstado("enviado");
  }

  if (estado === "enviado") {
    return (
      <div className="aviso">
        <b>Link enviado para {email}.</b> Abra o e-mail neste mesmo navegador e clique no link para entrar.
        Se não chegar em alguns minutos, olhe o spam.
      </div>
    );
  }

  return (
    <div className="pilha">
      {google ? (
        <>
          <button className="btn btn-largo" onClick={entrarComGoogle} type="button">
            Entrar com Google
          </button>
          <div className="separador">ou</div>
        </>
      ) : null}
      <form className="pilha" onSubmit={enviarLink}>
        <label className="campo">
          Seu e-mail
          <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="voce@exemplo.com" />
        </label>
        <button className={google ? "btn2 btn-largo" : "btn btn-largo"} disabled={estado === "enviando"}>
          {estado === "enviando" ? "Enviando..." : "Receber link de acesso"}
        </button>
      </form>
      {erro ? <p className="erro">{erro}</p> : null}
    </div>
  );
}
