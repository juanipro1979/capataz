import type { Report } from "@/lib/types";

const ESTADO: Record<string, string> = {
  terminado: "Terminado",
  "en curso": "En curso",
  pendiente: "Pendiente",
  coordinado: "Coordinado",
};

function Chip({ estado }: { estado: string }) {
  const base = "etiqueta inline-block border px-1.5 py-0.5";
  if (estado === "terminado") {
    return <span className={`${base} border-mostaza text-[#8a621f]`}>{ESTADO[estado]}</span>;
  }
  if (estado === "pendiente") {
    return <span className={`${base} border-carbon text-carbon`}>{ESTADO[estado]}</span>;
  }
  return <span className={`${base} border-linea bg-superficie text-tenue`}>{ESTADO[estado]}</span>;
}

export function ReportDoc({ report }: { report: Report }) {
  const cerradas = report.tasks.filter((t) => t.status === "terminado").length;
  const abiertas = report.tasks.length - cerradas;

  return (
    <article className="border border-linea bg-papel">
      <header className="border-b border-linea px-5 py-6 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="etiqueta text-tenue">Capataz · informe del día</span>
          <span className="etiqueta text-tenue">
            audio {Math.floor(report.segundos / 60)}:{String(report.segundos % 60).padStart(2, "0")}
          </span>
        </div>
        <h1 className="mt-3 font-serif text-[1.7rem] leading-tight sm:text-4xl">{report.obra}</h1>
        <p className="mt-2 font-mono text-xs text-tenue">
          {report.fechaLarga} · {report.fecha} · cierre {report.hora}
        </p>
      </header>

      <section className="border-b border-linea px-5 py-5 sm:px-8">
        <p className="text-[0.98rem] leading-relaxed">
          {cerradas} {cerradas === 1 ? "tarea cerrada" : "tareas cerradas"} · {abiertas}{" "}
          {abiertas === 1 ? "abierta" : "abiertas"} · {report.materials.length}{" "}
          {report.materials.length === 1 ? "material a reponer" : "materiales a reponer"}
        </p>
        <details className="mt-3 group">
          <summary className="etiqueta cursor-pointer list-none text-tenue underline decoration-linea underline-offset-4">
            Ver transcripción del audio
          </summary>
          <p className="mt-3 border-l-2 border-linea pl-3 text-[0.9rem] leading-relaxed text-tenue">
            {report.transcript}
          </p>
        </details>
      </section>

      <section className="border-b border-linea px-5 py-6 sm:px-8">
        <h2 className="etiqueta text-tenue">Tareas de hoy</h2>
        <ul className="mt-4 divide-y divide-linea border-t border-linea">
          {report.tasks.map((t) => (
            <li key={t.id} className="py-3">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="font-mono text-xs text-tenue">{t.time}</span>
                <span className="etiqueta text-mostaza">{t.rubro}</span>
                <Chip estado={t.status} />
              </div>
              <p className="mt-1 text-[0.97rem] leading-snug">{t.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <div className="grid border-b border-linea sm:grid-cols-2">
        <section className="border-b border-linea px-5 py-6 sm:border-b-0 sm:border-r sm:px-8">
          <h2 className="etiqueta text-tenue">Materiales que faltan</h2>
          {report.materials.length === 0 ? (
            <p className="mt-3 text-sm text-tenue">No se registraron faltantes.</p>
          ) : (
            <ul className="mt-4 space-y-2">
              {report.materials.map((m) => (
                <li key={m.id} className="flex items-baseline justify-between gap-3 border-b border-linea pb-2">
                  <span className="text-[0.97rem]">{m.name}</span>
                  <span className="etiqueta text-tenue">{m.note}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="px-5 py-6 sm:px-8">
          <h2 className="etiqueta text-tenue">Avance por rubro</h2>
          <ul className="mt-4 space-y-4">
            {report.progress.map((p) => (
              <li key={p.rubro}>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-mono text-xs">{p.rubro}</span>
                  <span className="font-mono text-xs text-tenue">{p.pct}%</span>
                </div>
                <div className="mt-1 h-[3px] w-full bg-linea">
                  <div className="h-[3px] bg-mostaza" style={{ width: `${p.pct}%` }} />
                </div>
                <p className="mt-1 text-xs text-tenue">{p.note}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="border-b border-linea px-5 py-6 sm:px-8">
        <h2 className="etiqueta text-tenue">Para mañana</h2>
        <ol className="mt-4 space-y-2">
          {report.tomorrow.map((t, i) => (
            <li key={`${t}-${i}`} className="flex gap-3 text-[0.97rem] leading-snug">
              <span className="font-mono text-xs text-mostaza">{String(i + 1).padStart(2, "0")}</span>
              <span>{t}</span>
            </li>
          ))}
        </ol>
      </section>

      {report.photos.length > 0 && (
        <section className="border-b border-linea px-5 py-6 sm:px-8">
          <h2 className="etiqueta text-tenue">Fotos</h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {report.photos.map((p) => (
              <figure key={p.src}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={p.src}
                  alt={p.caption}
                  className="aspect-[4/3] w-full border border-linea object-cover"
                />
                <figcaption className="mt-1 text-[0.72rem] leading-snug text-tenue">{p.caption}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      <footer className="px-5 py-5 text-[0.72rem] leading-relaxed text-tenue sm:px-8">
        Generado con Capataz. El audio se procesó en esta máquina y no se subió a ningún servidor.
        {report.id ? ` · Informe ${report.id}` : ""}
      </footer>
    </article>
  );
}
