import Link from "next/link";
import { Logo } from "./Logo";

export function SiteHeader() {
  return (
    <header className="border-b border-linea">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
        <Link href="/" className="tap" aria-label="Capataz, inicio">
          <Logo />
        </Link>
        <nav className="flex items-center gap-5 text-[0.8rem] text-tenue">
          <Link href="/#como-funciona" className="hidden hover:text-carbon sm:inline">
            Cómo funciona
          </Link>
          <Link href="/#precio" className="hidden hover:text-carbon sm:inline">
            Precio
          </Link>
          <Link
            href="/demo"
            className="tap border border-carbon px-3 py-2 text-carbon hover:bg-carbon hover:text-papel"
          >
            Probar la demo
          </Link>
        </nav>
      </div>
    </header>
  );
}
