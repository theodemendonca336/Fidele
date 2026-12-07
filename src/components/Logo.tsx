export function Monograma({ tamanho = 28 }: { tamanho?: number }) {
  return (
    <span className="mono" style={{ ["--s" as string]: `${tamanho}px` }} aria-hidden="true">
      <span>F</span>
    </span>
  );
}

export function Logo({ tamanho = 18 }: { tamanho?: number }) {
  return (
    <span className="wm" style={{ fontSize: tamanho }}>
      FIDÈLE
    </span>
  );
}
