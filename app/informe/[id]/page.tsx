import Link from "next/link";
import { ReportDoc } from "@/components/ReportDoc";
import { Casco } from "@/components/Logo";
import { SAMPLE_REPORT } from "@/lib/sample";

export const metadata = {
  title: "Informe de obra — Capataz",
};

export const dynamicParams = false;

export function generateStaticParams() {
  return [{ id: "demo" }];
}

export default function InformePage({ params }: { params: { id: string } }) {
  const report = { ...SAMPLE_REPORT, id: params.id };

  return (
    <div className="min-h-screen">
      <header className="border-b border-linea">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4 sm:px-8">
          <Link href="/" className="tap inline-flex items-center gap-2" aria-label="Capataz, inicio">
            <Casco className="text-mostaza" size={22} />
            <span className="font-serif text-lg leading-none">Capataz</span>
          </Link>
          <span className="etiqueta text-tenue">Vista del cliente</span>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-3 py-6 sm:px-8 sm:py-10">
        <p className="mb-3 px-1 text-[0.8rem] leading-relaxed text-tenue">
          Así ve el informe quien contrata la obra. Sin usuario, sin app, sin planilla.
        </p>
        <ReportDoc report={report} />
        <div className="mt-5 flex flex-col gap-3 px-1 sm:flex-row sm:items-center sm:justify-between">
          <Link href="/demo" className="etiqueta text-tenue underline decoration-linea underline-offset-4 hover:text-carbon">
            Probar la demo
          </Link>
          <span className="text-[0.75rem] text-tenue">
            Link de ejemplo. En la demo se copia el resumen para WhatsApp.
          </span>
        </div>
      </main>
    </div>
  );
}
