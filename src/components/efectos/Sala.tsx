/*
  Desenho de uma sala, usado na entrada, no antes e depois e nos ambientes.
  - decorada=false: sala vazia, só com caixas (o "antes").
  - As peças têm a classe "sala-pop" para a animação de entrada.
  - "sala-dim" e "sala-glow" reagem ao botão de luz (ver globals.css).
  Quando a loja tiver fotos reais dos ambientes, dá para trocar por <Image>.
*/

export type PaletaSala = {
  pared: string;
  piso: string;
  sofa: string;
  cojin: string;
  alfombra: string;
  planta: string;
};

const PADRAO: PaletaSala = {
  pared: "#f1ebe4",
  piso: "#dccbb9",
  sofa: "#3a3836",
  cojin: "#b08d6e",
  alfombra: "#ffffff",
  planta: "#7d8f6e",
};

type Props = {
  /** Identificador único na página (o SVG usa para o brilho da luminária). */
  id: string;
  decorada?: boolean;
  paleta?: Partial<PaletaSala>;
  className?: string;
};

export function Sala({ id, decorada = true, paleta, className = "" }: Props) {
  const p = { ...PADRAO, ...paleta };
  const pared = decorada ? p.pared : "#dedad6";
  const piso = decorada ? p.piso : "#c2bab3";
  const brillo = `brillo-${id}`;

  return (
    <svg viewBox="0 0 800 520" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
      <rect width="800" height="360" fill={pared} />
      <rect y="360" width="800" height="160" fill={piso} />
      <rect y="352" width="800" height="10" fill="rgba(0,0,0,.08)" />
      <rect x="70" y="70" width="150" height="190" rx="6" fill="#dcecf3" stroke="#fff" strokeWidth="10" />
      <line x1="145" y1="70" x2="145" y2="260" stroke="#fff" strokeWidth="6" />
      <line x1="70" y1="165" x2="220" y2="165" stroke="#fff" strokeWidth="6" />

      {!decorada ? (
        <>
          <rect x="300" y="300" width="160" height="60" fill="#a99c92" opacity=".5" />
          <rect x="470" y="318" width="90" height="42" fill="#a99c92" opacity=".4" />
          <text x="380" y="338" textAnchor="middle" fontFamily="Outfit, sans-serif" fontSize="16" fill="#fff">
            cajas
          </text>
        </>
      ) : (
        <>
          <g className="sala-pop">
            <ellipse cx="430" cy="455" rx="260" ry="42" fill={p.alfombra} />
            <ellipse cx="430" cy="455" rx="220" ry="32" fill="none" stroke={p.cojin} strokeWidth="3" strokeDasharray="10 8" />
          </g>
          <g className="sala-pop">
            <rect x="340" y="88" width="160" height="112" fill="#fff" />
            <rect x="352" y="100" width="136" height="88" fill={p.cojin} opacity=".35" />
            <circle cx="395" cy="140" r="22" fill={p.sofa} />
            <path d="M352 188 L410 150 L450 175 L488 140 L488 188Z" fill={p.planta} opacity=".8" />
          </g>
          <g className="sala-pop">
            <rect x="275" y="248" width="310" height="100" rx="30" fill={p.sofa} />
            <rect x="255" y="318" width="350" height="66" rx="22" fill={p.sofa} />
            <rect x="240" y="290" width="44" height="96" rx="20" fill={p.sofa} opacity=".92" />
            <rect x="576" y="290" width="44" height="96" rx="20" fill={p.sofa} opacity=".92" />
            <rect x="270" y="384" width="10" height="22" fill="#5a3b2b" />
            <rect x="580" y="384" width="10" height="22" fill="#5a3b2b" />
            <rect x="255" y="318" width="350" height="12" rx="6" fill="rgba(0,0,0,.08)" />
          </g>
          <g className="sala-pop">
            <rect x="300" y="272" width="80" height="62" rx="16" fill={p.cojin} transform="rotate(-8 340 303)" />
            <rect x="480" y="272" width="80" height="62" rx="16" fill="#fff" transform="rotate(7 520 303)" />
            <circle cx="520" cy="303" r="6" fill={p.cojin} />
          </g>
          <g className="sala-pop">
            <circle cx="690" cy="200" r="70" fill="#fff3d6" opacity=".6" />
            <line x1="690" y1="210" x2="690" y2="420" stroke="#2b1d16" strokeWidth="6" />
            <ellipse cx="690" cy="424" rx="34" ry="8" fill="#2b1d16" />
            <path d="M652 214 L728 214 L712 160 L668 160Z" fill={p.cojin} />
          </g>
          <g className="sala-pop">
            <path d="M110 360 L170 360 L160 430 L120 430Z" fill="#c49a7c" />
            <ellipse cx="140" cy="300" rx="18" ry="52" fill={p.planta} transform="rotate(-28 140 340)" />
            <ellipse cx="140" cy="295" rx="18" ry="58" fill={p.planta} />
            <ellipse cx="140" cy="300" rx="18" ry="52" fill={p.planta} transform="rotate(28 140 340)" />
            <ellipse cx="140" cy="318" rx="14" ry="40" fill="#5e7152" transform="rotate(55 140 350)" />
          </g>
          <g className="sala-pop">
            <rect x="612" y="362" width="8" height="50" fill="#5a3b2b" />
            <rect x="580" y="352" width="72" height="12" rx="4" fill="#7b5440" />
            <path d="M604 352 Q600 330 610 318 L622 318 Q632 330 628 352Z" fill="#fff" />
            <line x1="612" y1="318" x2="606" y2="296" stroke={p.planta} strokeWidth="3" />
            <line x1="618" y1="318" x2="626" y2="300" stroke={p.planta} strokeWidth="3" />
          </g>

          <defs>
            <radialGradient id={brillo}>
              <stop offset="0" stopColor="#ffe2a8" stopOpacity=".95" />
              <stop offset=".45" stopColor="#ffd58a" stopOpacity=".35" />
              <stop offset="1" stopColor="#ffd58a" stopOpacity="0" />
            </radialGradient>
          </defs>
          {/* Noite: a sala escurece, a janela fica azul e a luminária acende. */}
          <rect className="sala-dim" width="800" height="520" fill="#12151c" />
          <rect className="sala-dim sala-dim-janela" x="78" y="78" width="134" height="174" fill="#1d2a44" />
          <g className="sala-glow">
            <circle cx="690" cy="230" r="190" fill={`url(#${brillo})`} />
            <path d="M656 214 L724 214 L712 160 L668 160Z" fill="#ffd58a" />
          </g>
          {/* Área clicável da luminária: liga e desliga a luz da página. */}
          <rect data-luz-toggle x="640" y="150" width="100" height="280" fill="transparent" className="cursor-pointer" />
        </>
      )}
    </svg>
  );
}
