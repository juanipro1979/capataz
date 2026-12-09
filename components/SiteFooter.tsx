import Link from "next/link";
import { Casco } from "./Logo";

export function SiteFooter() {
  return (
    <footer className="border-t border-linea">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-8 text-[0.8rem] text-tenue sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div className="flex items-center gap-2">
          <Casco className="text-mostaza" size={20} />
          <span>Capataz · Rosario, Argentina</span>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-5">
          <span className="etiqueta">Demo sin registro</span>
          <Link href="/demo" className="hover:text-carbon">
            Probar la demo
          </Link>
          <Link href="/informe/demo" className="hover:text-carbon">
            Ver un informe de ejemplo
          </Link>
        </div>
      </div>
    </footer>
  );
}
