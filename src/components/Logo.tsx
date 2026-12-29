type Props = {
  /** Tamanho do nome em px. "con estilo" acompanha proporcionalmente. */
  size?: number;
  /** Cor do telhadinho. */
  roof?: string;
  className?: string;
};

/** Logo "Tu Hogar con Estilo": telhadinho em cima do O. */
export function Logo({ size = 22, roof = "#b08d6e", className = "" }: Props) {
  return (
    <span
      className={`inline-flex flex-col items-center leading-none ${className}`}
      style={{ gap: size * 0.15 }}
      aria-label="Tu Hogar con Estilo"
      role="img"
    >
      <span className="flex items-end font-normal tracking-[0.12em]" style={{ fontSize: size }} aria-hidden="true">
        TU H
        <span className="relative inline-block">
          <svg
            viewBox="0 0 54 30"
            className="absolute"
            style={{ left: "-0.06em", top: "-0.42em", width: "0.86em", height: "0.43em" }}
          >
            <path d="M5 26 L27 7 L49 26" fill="none" stroke={roof} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          O
        </span>
        GAR
      </span>
      <span
        className="font-light text-mut"
        style={{ fontSize: size * 0.41, letterSpacing: "0.6em", paddingLeft: "0.6em" }}
        aria-hidden="true"
      >
        CON ESTILO
      </span>
    </span>
  );
}
