import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { DemoClient } from "./DemoClient";

export const metadata = {
  title: "Demo — Capataz",
  description:
    "Grabá 40 segundos, mirá cómo Capataz arma el informe del día y descargá el PDF. Todo corre en tu navegador.",
};

export default function DemoPage() {
  return (
    <div className="min-h-screen">
      <SiteHeader />

      <main className="mx-auto max-w-3xl px-4 pb-16 pt-8 sm:px-8 sm:pt-12">
        <p className="etiqueta text-mostaza">Demo</p>
        <h1 className="mt-3 font-serif text-[2rem] leading-tight sm:text-4xl">
          Grabá cuarenta segundos. Mirá el informe.
        </h1>
        <p className="mt-3 max-w-xl text-[0.97rem] leading-relaxed text-tenue">
          Esta demo corre entera en el navegador: el audio no se sube a ningún lado. Podés grabar con
          el micrófono o cargar el audio de ejemplo, que ya tiene la transcripción lista.
        </p>

        <div className="mt-8">
          <DemoClient />
        </div>

        <p className="mt-8 text-[0.8rem] leading-relaxed text-tenue">
          ¿Querés ver la otra punta?{" "}
          <Link
            href="/informe/demo"
            className="underline decoration-linea underline-offset-4 hover:text-carbon"
          >
            Mirá el informe como lo recibe el cliente
          </Link>
          .
        </p>
      </main>

      <SiteFooter />
    </div>
  );
}
