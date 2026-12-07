"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function BotaoCreditosTeste() {
  const router = useRouter();
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function pegar() {
    setCarregando(true);
    setErro(null);
    const r = await fetch("/api/creditos-teste", { method: "POST" });
    setCarregando(false);
    if (!r.ok) {
      setErro((await r.json().catch(() => null))?.erro ?? "Não foi possível.");
      return;
    }
    router.refresh();
  }

  return (
    <>
      <button className="btn2" onClick={pegar} disabled={carregando}>
        {carregando ? "Liberando..." : "Pegar 3 créditos de teste"}
      </button>
      {erro ? <p className="erro">{erro}</p> : null}
    </>
  );
}
