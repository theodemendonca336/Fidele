import type { Ilustracao } from "@/lib/marcas";

// Desenhos simples de enquadramento, em traço branco/cinza sobre preto.
// Servem de exemplo até termos fotos reais de referência (Etapa 1).

const S = { fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const D = { ...S, stroke: "#5a5d63", strokeDasharray: "3 3" };

function Desenho({ tipo }: { tipo: Ilustracao }) {
  switch (tipo) {
    case "peca-inteira":
      return (
        <>
          <rect x="8" y="8" width="84" height="84" rx="4" {...D} />
          <path d="M36 20 L26 24 L16 36 L24 42 L30 36 L30 80 L70 80 L70 36 L76 42 L84 36 L74 24 L64 20 C60 26 40 26 36 20 Z" {...S} />
        </>
      );
    case "logo":
      return (
        <>
          <circle cx="50" cy="50" r="34" {...S} />
          <path d="M38 62 L46 44 L56 40 L60 30 M46 44 L58 56 M56 40 L66 46" {...S} />
          <path d="M18 82 L26 74" {...S} />
          <circle cx="50" cy="50" r="40" {...D} />
        </>
      );
    case "etiqueta":
      return (
        <>
          <path d="M14 30 C30 22 70 22 86 30" {...D} />
          <rect x="26" y="34" width="48" height="32" rx="2" {...S} />
          <path d="M34 44 H66 M38 52 H62 M42 58 H58" {...S} />
        </>
      );
    case "etiqueta-lavagem":
      return (
        <>
          <rect x="34" y="12" width="32" height="76" rx="2" {...S} />
          <path d="M40 22 H60 M40 30 H58 M40 38 H60 M40 50 h6 M50 50 h6 M40 60 H60 M40 68 H56" {...S} />
          <path d="M20 30 L30 30 M20 70 L30 70" {...D} />
        </>
      );
    case "botoes":
      return (
        <>
          <rect x="38" y="10" width="24" height="80" rx="2" {...S} />
          <circle cx="50" cy="30" r="6" {...S} />
          <circle cx="50" cy="56" r="6" {...S} />
          <path d="M48 30 h4 M48 56 h4" {...S} />
        </>
      );
    case "ferragem":
      return (
        <>
          <path d="M50 8 V92" {...D} />
          <rect x="40" y="30" width="20" height="36" rx="4" {...S} />
          <rect x="45" y="38" width="10" height="16" rx="2" {...S} />
          <path d="M44 60 h12" {...S} />
        </>
      );
    case "costura":
      return (
        <>
          <path d="M10 40 C40 34 60 46 90 40" {...S} />
          <path d="M10 56 C40 50 60 62 90 56" {...D} />
          <path d="M18 48 h5 M30 47 h5 M42 48 h5 M54 49 h5 M66 49 h5 M78 47 h5" {...S} />
        </>
      );
    case "par-de-cima":
      return (
        <>
          <path d="M30 12 C18 12 16 30 18 50 C20 70 20 88 32 88 C44 88 44 70 44 50 C44 28 42 12 30 12 Z" {...S} />
          <path d="M70 12 C58 12 56 28 56 50 C56 70 56 88 68 88 C80 88 80 70 82 50 C84 30 82 12 70 12 Z" {...S} />
          <path d="M18 34 H44 M56 34 H82 M18 52 H44 M56 52 H82" {...S} />
        </>
      );
    case "palmilha":
      return (
        <>
          <path d="M50 8 C32 8 30 34 32 56 C34 76 36 92 50 92 C64 92 66 76 68 56 C70 34 68 8 50 8 Z" {...S} />
          <rect x="38" y="62" width="24" height="12" rx="2" {...D} />
          <path d="M42 68 H58" {...S} />
        </>
      );
    case "fivela":
      return (
        <>
          <path d="M10 44 H90 M10 60 H90" {...D} />
          <rect x="34" y="36" width="32" height="32" rx="3" {...S} />
          <path d="M50 36 V68" {...S} />
          <path d="M40 46 h6 M54 46 h6" {...S} />
        </>
      );
    case "sola":
      return (
        <>
          <path d="M50 8 C32 8 30 34 32 56 C34 76 36 92 50 92 C64 92 66 76 68 56 C70 34 68 8 50 8 Z" {...S} />
          <path d="M36 22 h28 M34 32 h32 M33 42 h34 M34 66 h32 M36 76 h28" {...S} />
          <rect x="42" y="49" width="16" height="10" rx="2" {...S} />
        </>
      );
    case "lateral":
      return (
        <>
          <path d="M10 50 C14 40 86 40 90 50" {...S} />
          <path d="M10 50 H90 M12 58 H88 M14 66 H86" {...S} />
          <path d="M30 40 C40 22 60 22 70 40" {...D} />
        </>
      );
    case "cordao":
      return (
        <>
          <path d="M10 30 H90" {...S} />
          <circle cx="40" cy="30" r="4" {...S} />
          <circle cx="60" cy="30" r="4" {...S} />
          <path d="M40 34 C36 54 30 66 28 82 M60 34 C64 54 70 66 72 82" {...S} />
          <rect x="24" y="80" width="8" height="12" rx="2" {...S} />
          <rect x="68" y="80" width="8" height="12" rx="2" {...S} />
        </>
      );
    case "bolso":
      return (
        <>
          <path d="M26 24 H74 V74 C74 82 26 82 26 74 Z" {...S} />
          <path d="M26 36 H74" {...S} />
          <circle cx="50" cy="56" r="4" {...S} />
          <rect x="40" y="26" width="20" height="8" rx="1" {...D} />
        </>
      );
  }
}

export function IlustracaoFoto({ tipo }: { tipo: Ilustracao }) {
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" role="img" aria-label="Exemplo de enquadramento" style={{ padding: 14 }}>
      <Desenho tipo={tipo} />
    </svg>
  );
}
