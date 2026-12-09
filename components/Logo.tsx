type Props = {
  className?: string;
  size?: number;
};

/** Marca: casco de obra simple, línea fina. */
export function Casco({ className = "", size = 26 }: Props) {
  return (
    <svg
      viewBox="0 0 32 24"
      width={size}
      height={size * 0.75}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M4 16.5v-3a12 12 0 0 1 24 0v3" />
      <path d="M4 16.5h24" />
      <path d="M16 1.5v5.5" />
      <path d="M10.5 6.2c1.6 1.4 3.4 2.1 5.5 2.1s3.9-.7 5.5-2.1" />
      <path d="M2 19h28" />
    </svg>
  );
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <Casco className="text-mostaza" />
      <span className="font-serif text-[1.35rem] leading-none tracking-tight">Capataz</span>
      {!compact && (
        <span className="etiqueta hidden text-tenue sm:inline">informe de obra</span>
      )}
    </span>
  );
}
