import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Casco } from "@/components/Logo";

const PASOS = [
  {
    n: "01",
    titulo: "Grabás al salir",
    texto:
      "Apretás grabar en el auto, en la vereda o caminando al colectivo. Cuarenta segundos: qué se hizo, qué faltó, quién viene y cuándo.",
  },
  {
    n: "02",
    titulo: "Capataz ordena",
    texto:
      "Del audio salen las tareas del día, los materiales que hay que comprar y el avance por rubro. Sin planillas ni doble carga.",
  },
  {
    n: "03",
    titulo: "Sale el informe",
    texto:
      "Informe en PDF con las fotos del día y un link para el cliente. Se comparte por WhatsApp y queda como registro de la obra.",
  },
];

const PERFILES = [
  {
    titulo: "Directores de obra",
    texto:
      "Llevás tres obras a la vez y a la noche no te acordás de qué te dijo el plomero. Capataz guarda el día antes de que se te borre.",
  },
  {
    titulo: "Estudios chicos de arquitectura",
    texto:
      "Sos el estudio, la dirección y el seguimiento. El cliente pregunta cómo va y vos respondés con el informe, no con un audio de WhatsApp.",
  },
  {
    titulo: "Constructoras",
    texto:
      "Varias cuadrillas, un solo formato de reporte. Lo que pasó en el terreno llega ordenado a la oficina y al cliente.",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen">
      <SiteHeader />

      <main>
        {/* Hero */}
        <section className="border-b border-linea">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 pb-12 pt-10 sm:px-8 sm:pb-16 sm:pt-16 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14">
            <div>
              <p className="etiqueta text-mostaza">Rosario · dirección de obra</p>
              <h1 className="mt-4 font-serif text-[2.15rem] leading-[1.08] tracking-tight sm:text-[2.5rem] lg:text-[2.72rem]">
                Contá la obra en 40 segundos.
                <br className="hidden sm:block" />{" "}
                El informe se escribe solo.
              </h1>
              <p className="mt-5 max-w-xl text-[1.02rem] leading-relaxed text-tenue sm:text-lg">
                Hablás cuarenta segundos al salir del terreno y Capataz lo convierte en el informe del
                día: tareas pendientes, materiales que faltan, avance por rubro y fotos. Dejás de perder
                lo que pasa en la obra.
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  href="/demo"
                  className="tap border border-carbon bg-carbon px-5 py-3.5 text-center text-[0.95rem] text-papel hover:bg-[#2b2925]"
                >
                  Probar la demo
                </Link>
                <Link
                  href="#precio"
                  className="tap border border-carbon px-5 py-3.5 text-center text-[0.95rem] hover:bg-superficie"
                >
                  Pedí una prueba en tu obra
                </Link>
              </div>

              <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-[0.78rem] text-tenue">
                <li className="flex items-center gap-1.5">
                  <span className="h-1 w-1 bg-mostaza" /> Anda sin señal
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="h-1 w-1 bg-mostaza" /> El audio no sale de tu máquina
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="h-1 w-1 bg-mostaza" /> Informe en PDF y link
                </li>
              </ul>
            </div>

            {/* Recorte de informe */}
            <div className="relative">
              <div className="border border-linea bg-papel">
                <div className="flex items-center justify-between border-b border-linea px-4 py-3">
                  <span className="etiqueta text-tenue">Informe del día</span>
                  <span className="font-mono text-[0.68rem] text-tenue">martes · 15:10</span>
                </div>
                <div className="px-4 py-4">
                  <p className="font-serif text-lg leading-tight">Obra Dorrego</p>
                  <p className="mt-1 font-mono text-[0.65rem] text-tenue">audio 0:41 · 6 tareas</p>
                  <ul className="mt-4 space-y-2.5 border-t border-linea pt-3 text-[0.82rem]">
                    <li className="flex items-baseline gap-2">
                      <span className="etiqueta w-[3.2rem] shrink-0 text-mostaza">Albañ.</span>
                      <span>Revoque del living terminado</span>
                    </li>
                    <li className="flex items-baseline gap-2">
                      <span className="etiqueta w-[3.2rem] shrink-0 text-mostaza">Plom.</span>
                      <span>Plomero el jueves a la mañana</span>
                    </li>
                    <li className="flex items-baseline gap-2">
                      <span className="etiqueta w-[3.2rem] shrink-0 text-mostaza">Elec.</span>
                      <span className="text-tenue">No vino el electricista</span>
                    </li>
                  </ul>
                  <div className="mt-4 flex items-center justify-between border-t border-linea pt-3">
                    <span className="etiqueta text-tenue">Faltó</span>
                    <span className="text-[0.82rem]">Cemento · arena · durlock</span>
                  </div>
                  <div className="mt-3 flex gap-2">
                    {["/photos/obra-1.svg", "/photos/obra-2.svg"].map((src) => (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        key={src}
                        src={src}
                        alt="Ilustración de la obra"
                        className="h-16 w-20 border border-linea object-cover"
                      />
                    ))}
                    <div className="flex h-16 flex-1 items-center justify-center border border-dashed border-linea">
                      <span className="etiqueta text-tenue">+ fotos</span>
                    </div>
                  </div>
                </div>
              </div>
              <p className="mt-2 text-right text-[0.7rem] text-tenue">
                Ejemplo con datos de la demo.
              </p>
            </div>
          </div>
        </section>

        {/* Problema */}
        <section className="border-b border-linea bg-superficie">
          <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <p className="etiqueta text-tenue">El problema</p>
              <h2 className="mt-3 max-w-md font-serif text-3xl leading-tight sm:text-4xl">
                “¿Cómo va la obra?” y nadie tiene la respuesta.
              </h2>
            </div>
            <div className="space-y-4 text-[0.98rem] leading-relaxed text-tenue">
              <p>
                Hoy lo que pasa en el terreno se anota en un cuaderno que queda en la camioneta, o se
                pierde entre doscientos mensajes del chat de la obra.
              </p>
              <p>
                El cliente pregunta cómo va y armás la respuesta de memoria. El lunes no sabés si el
                plomero vino el jueves. El cemento que faltaba nadie lo compró.
              </p>
              <p className="text-carbon">
                Capataz existe para que el día quede escrito una sola vez, mientras lo tenés fresco.
              </p>
            </div>
          </div>
        </section>

        {/* Cómo funciona */}
        <section id="como-funciona" className="border-b border-linea">
          <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h2 className="font-serif text-3xl sm:text-4xl">Cómo funciona</h2>
              <span className="etiqueta text-tenue">tres pasos · cero planillas</span>
            </div>
            <div className="mt-8 grid gap-px border border-linea bg-linea sm:grid-cols-3">
              {PASOS.map((p) => (
                <div key={p.n} className="bg-papel p-5 sm:p-6">
                  <span className="font-mono text-xs text-mostaza">{p.n}</span>
                  <h3 className="mt-3 font-serif text-xl">{p.titulo}</h3>
                  <p className="mt-2 text-[0.92rem] leading-relaxed text-tenue">{p.texto}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Para quién */}
        <section className="border-b border-linea">
          <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
            <p className="etiqueta text-tenue">Para quién es</p>
            <h2 className="mt-3 max-w-2xl font-serif text-3xl leading-tight sm:text-4xl">
              Para el que está en la obra todos los días.
            </h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-3">
              {PERFILES.map((p) => (
                <div key={p.titulo} className="border-t border-carbon pt-4">
                  <h3 className="font-serif text-xl">{p.titulo}</h3>
                  <p className="mt-2 text-[0.92rem] leading-relaxed text-tenue">{p.texto}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Diferencias */}
        <section className="border-b border-linea bg-superficie">
          <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <p className="etiqueta text-tenue">La diferencia</p>
              <h2 className="mt-3 font-serif text-3xl leading-tight sm:text-4xl">
                Hecho para el terreno, no para la oficina.
              </h2>
            </div>
            <dl className="divide-y divide-linea border-y border-linea">
              {[
                {
                  t: "Anda sin señal",
                  d: "El informe se arma en el teléfono o en la notebook. Si no hay datos en la obra, no importa: no los necesita.",
                },
                {
                  t: "El audio nunca sale de la máquina",
                  d: "No se sube a un servidor ni a un servicio de transcripción. Lo que contás del cliente y del gremio queda donde lo dijiste.",
                },
                {
                  t: "Sin apps nuevas que aprender",
                  d: "Un botón para grabar, uno para armar el informe. El cliente recibe un PDF y un link, sin instalar nada.",
                },
              ].map((d) => (
                <div key={d.t} className="py-4 sm:grid sm:grid-cols-[0.85fr_1.15fr] sm:gap-4">
                  <dt className="font-serif text-lg">{d.t}</dt>
                  <dd className="mt-1 text-[0.92rem] leading-relaxed text-tenue sm:mt-0">{d.d}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Precio */}
        <section id="precio" className="border-b border-linea">
          <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
            <div className="grid gap-8 border border-linea p-5 sm:p-8 lg:grid-cols-[1fr_0.9fr]">
              <div>
                <p className="etiqueta text-tenue">Precio</p>
                <p className="mt-3 font-serif text-[2.4rem] leading-none sm:text-5xl">[PRECIO A DEFINIR]</p>
                <p className="mt-4 max-w-md text-[0.95rem] leading-relaxed text-tenue">
                  Un solo plan por obra. Todavía estamos cerrando el precio con las primeras obras en
                  Rosario. Si querés probarlo en la tuya, escribinos.
                </p>
              </div>
              <div className="flex flex-col justify-between gap-5 border-t border-linea pt-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
                <ul className="space-y-2 text-[0.92rem] text-tenue">
                  <li>Informe diario en PDF</li>
                  <li>Link para el cliente y resumen para WhatsApp</li>
                  <li>Fotos del día en el mismo informe</li>
                  <li>Funciona sin conexión</li>
                </ul>
                <Link
                  href="/demo"
                  className="tap border border-carbon bg-carbon px-5 py-3.5 text-center text-[0.95rem] text-papel hover:bg-[#2b2925]"
                >
                  Pedí una prueba en tu obra
                </Link>
              </div>
            </div>
            <p className="mt-4 text-[0.78rem] text-tenue">
              La demo corre sin registro, en el navegador. No hace falta dar datos.
            </p>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
