import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // As fotos sobem direto do navegador para o Supabase, então o servidor
  // só recebe JSON pequeno. Nada de configuração especial por enquanto.
};

export default nextConfig;
