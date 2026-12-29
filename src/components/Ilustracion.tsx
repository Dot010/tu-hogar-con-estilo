/*
  Desenhos simples dos produtos de exemplo. Quando a loja colocar as fotos
  no painel, a foto aparece no lugar do desenho.
*/

export type TipoIlustracion =
  | "vaso"
  | "luminaria"
  | "almofada"
  | "cadeira"
  | "espelho"
  | "planta"
  | "relogio"
  | "caneca"
  | "manta"
  | "vela";

const DIBUJOS: Record<TipoIlustracion, (c: string) => React.ReactNode> = {
  vaso: (c) => (
    <>
      <path d="M80 40h40v12c0 10 22 22 22 58 0 34-18 52-42 52s-42-18-42-52c0-36 22-48 22-58z" fill={c} />
      <path d="M78 92h44" stroke="#fff" strokeWidth="5" opacity=".6" />
    </>
  ),
  luminaria: (c) => (
    <>
      <path d="M62 50h76l16 54H46z" fill={c} />
      <rect x="96" y="104" width="8" height="52" fill="#2a2a2a" />
      <rect x="66" y="152" width="68" height="12" rx="6" fill="#2a2a2a" />
    </>
  ),
  almofada: (c) => (
    <>
      <path d="M40 50q60-14 120 0q14 50 0 100q-60 14-120 0q-14-50 0-100z" fill={c} />
      <circle cx="100" cy="100" r="7" fill="#fff" opacity=".8" />
      <path d="M60 70q40 30 80 0M60 130q40-30 80 0" stroke="#fff" strokeWidth="3" fill="none" opacity=".5" />
    </>
  ),
  cadeira: (c) => (
    <>
      <rect x="62" y="36" width="76" height="70" rx="20" fill={c} />
      <rect x="52" y="104" width="96" height="26" rx="12" fill={c} />
      <path d="M64 130l-8 40M136 130l8 40M84 130l-4 40M116 130l4 40" stroke="#5a3b2b" strokeWidth="6" strokeLinecap="round" />
    </>
  ),
  espelho: (c) => (
    <>
      <circle cx="100" cy="92" r="56" fill={c} />
      <circle cx="100" cy="92" r="44" fill="#e6f1f5" />
      <path d="M78 70l20-12M80 90l34-22" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      <path d="M70 170l30-24 30 24" stroke={c} strokeWidth="8" fill="none" strokeLinecap="round" />
    </>
  ),
  planta: (c) => (
    <>
      <path d="M72 120h56l-8 50H80z" fill="#c49a7c" />
      <ellipse cx="100" cy="72" rx="15" ry="46" fill={c} />
      <ellipse cx="100" cy="80" rx="14" ry="40" fill={c} transform="rotate(-35 100 115)" />
      <ellipse cx="100" cy="80" rx="14" ry="40" fill={c} transform="rotate(35 100 115)" />
    </>
  ),
  relogio: (c) => (
    <>
      <circle cx="100" cy="100" r="60" fill={c} />
      <circle cx="100" cy="100" r="48" fill="#fff" />
      <path d="M100 64v38l22 14" stroke="#2a2a2a" strokeWidth="6" strokeLinecap="round" fill="none" />
    </>
  ),
  caneca: (c) => (
    <>
      <rect x="56" y="62" width="70" height="86" rx="12" fill={c} />
      <path d="M126 80h12a18 18 0 0 1 0 36h-12" stroke={c} strokeWidth="10" fill="none" />
      <path d="M76 40q8 10 0 18M96 40q8 10 0 18" stroke={c} strokeWidth="4" fill="none" opacity=".6" />
    </>
  ),
  manta: (c) => (
    <>
      <rect x="40" y="70" width="120" height="70" rx="12" fill={c} />
      <path d="M40 92h120M40 116h120" stroke="#fff" strokeWidth="6" opacity=".55" />
      <path d="M50 140v14M70 140v14M90 140v14M110 140v14M130 140v14M150 140v14" stroke={c} strokeWidth="4" />
    </>
  ),
  vela: (c) => (
    <>
      <rect x="66" y="80" width="68" height="80" rx="14" fill={c} />
      <rect x="74" y="72" width="52" height="16" rx="6" fill="#fff" opacity=".8" />
      <line x1="100" y1="72" x2="100" y2="58" stroke="#2a2a2a" strokeWidth="3" />
      <path d="M100 30q12 16 0 28q-12-12 0-28z" fill="#d6b99c" />
    </>
  ),
};

export function Ilustracion({ tipo, color }: { tipo: TipoIlustracion; color: string }) {
  return (
    <svg viewBox="0 0 200 200" className="h-[74%] w-[74%]" aria-hidden="true">
      {DIBUJOS[tipo](color)}
    </svg>
  );
}
