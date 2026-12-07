import { notFound } from "next/navigation";
import { usaIAReal } from "@/lib/ia/analisar";
import { buscarMarca } from "@/lib/marcas";
import { criarClienteServidor, exigirUsuario } from "@/lib/supabase/server";
import { EnvioGuiado } from "./EnvioGuiado";

export default async function EnviarFotos({ params }: PageProps<"/analisar/[marca]">) {
  const { marca: slug } = await params;
  const marca = buscarMarca(slug);
  if (!marca) notFound();

  const user = await exigirUsuario(`/analisar/${slug}`);
  const supabase = await criarClienteServidor();
  const { data: perfil } = await supabase.from("perfis").select("creditos").eq("id", user.id).maybeSingle();

  return (
    <section className="secao">
      <div className="wrap pilha-g" style={{ maxWidth: 820 }}>
        <div className="pilha">
          <span className="mudo">Autenticar</span>
          <h1 className="titulo">{marca.nome}</h1>
          <p className="lead">
            Tire uma foto para cada item abaixo. O desenho mostra o enquadramento esperado.
            Fotos nítidas, com luz do dia, dão um resultado mais seguro.
          </p>
        </div>
        <EnvioGuiado
          marca={marca}
          usuarioId={user.id}
          creditos={perfil?.creditos ?? 0}
          modoSimulado={!usaIAReal(marca)}
        />
      </div>
    </section>
  );
}
