import type { Metadata } from "next";
import { JetBrains_Mono, Michroma, Sora } from "next/font/google";
import { Cabecalho } from "@/components/Cabecalho";
import "./globals.css";

const michroma = Michroma({ weight: "400", subsets: ["latin"], variable: "--font-michroma" });
const sora = Sora({ subsets: ["latin"], variable: "--font-sora" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains" });

export const metadata: Metadata = {
  title: "Fidèle · Autenticação de peças de grife",
  description: "Envie fotos da sua peça e descubra se ela é original.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${michroma.variable} ${sora.variable} ${jetbrains.variable}`}>
      <body>
        <Cabecalho />
        <main>{children}</main>
        <footer className="rodape">
          <div className="wrap">
            <span>© {new Date().getFullYear()} Fidèle</span>
            <span>Fase de teste: créditos grátis, sem pagamento.</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
