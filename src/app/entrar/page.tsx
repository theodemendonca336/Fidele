import { redirect } from "next/navigation";
import { LOGIN_EMAIL_LIGADO, LOGIN_GOOGLE_LIGADO, supabaseConfigurado } from "@/lib/env";
import { usuarioAtual } from "@/lib/supabase/server";
import { FormEntrar } from "./FormEntrar";

function destinoSeguro(v: string | string[] | undefined): string {
  const s = typeof v === "string" ? v : "";
  return s.startsWith("/") && !s.startsWith("//") ? s : "/painel";
}

export default async function Entrar({ searchParams }: PageProps<"/entrar">) {
  const params = await searchParams;
  const voltar = destinoSeguro(params.voltar);
  if (await usuarioAtual()) redirect(voltar);

  return (
    <section className="secao">
      <div className="wrap" style={{ maxWidth: 460 }}>
        <div className="pilha-g">
          <div className="pilha">
            <h1 className="titulo">Entrar</h1>
            <p className="mudo">
              {LOGIN_EMAIL_LIGADO && LOGIN_GOOGLE_LIGADO
                ? "Sem senha: use o Google ou receba um link no seu e-mail."
                : LOGIN_GOOGLE_LIGADO
                  ? "Sem senha: entre com a sua conta Google."
                  : "Sem senha: receba um link no seu e-mail."}{" "}
              Conta nova ganha 3 créditos de teste.
            </p>
          </div>
          {params.erro ? <p className="erro">
              {LOGIN_EMAIL_LIGADO
                ? "Não foi possível entrar. Tente de novo; se usou o link do e-mail, abra no mesmo navegador."
                : "Não foi possível entrar. Tente de novo."}
            </p> : null}
          {supabaseConfigurado() ? (
            <FormEntrar voltar={voltar} google={LOGIN_GOOGLE_LIGADO} email={LOGIN_EMAIL_LIGADO} />
          ) : (
            <p className="aviso"><b>Site em montagem.</b> O login aparece aqui quando o Supabase for ligado ao site.</p>
          )}
        </div>
      </div>
    </section>
  );
}
