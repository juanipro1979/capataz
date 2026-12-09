"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ReportDoc } from "@/components/ReportDoc";
import { extractReport } from "@/lib/extract";
import { SAMPLE_PHOTOS, SAMPLE_SECONDS, SAMPLE_TRANSCRIPT } from "@/lib/sample";
import type { Report } from "@/lib/types";

type RecognitionAlternative = { transcript: string };
type RecognitionResult = { isFinal: boolean; length: number; 0: RecognitionAlternative };
type RecognitionEvent = {
  resultIndex: number;
  results: { length: number; [index: number]: RecognitionResult };
};
type Recognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: RecognitionEvent) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};
type RecognitionCtor = new () => Recognition;

function getRecognition(): RecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: RecognitionCtor;
    webkitSpeechRecognition?: RecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

function formatoReloj(segundos: number) {
  return `${String(Math.floor(segundos / 60)).padStart(2, "0")}:${String(segundos % 60).padStart(2, "0")}`;
}

const BOTON_PRIMARIO =
  "tap border border-carbon bg-carbon px-4 py-3 text-[0.92rem] text-papel hover:bg-[#2b2925] disabled:cursor-not-allowed disabled:border-linea disabled:bg-linea disabled:text-tenue";
const BOTON_SECUNDARIO =
  "tap border border-carbon px-4 py-3 text-[0.92rem] hover:bg-superficie";

export function DemoClient() {
  const [estadoGrabacion, setEstadoGrabacion] = useState<"idle" | "grabando" | "listo">("idle");
  const [segundos, setSegundos] = useState(0);
  const [transcripcion, setTranscripcion] = useState("");
  const [origen, setOrigen] = useState<"mic" | "ejemplo" | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [soportaVoz, setSoportaVoz] = useState(false);
  const [fotos, setFotos] = useState<string[]>(SAMPLE_PHOTOS.map((p) => p.src));
  const [reporte, setReporte] = useState<Report | null>(null);
  const [armando, setArmando] = useState(false);
  const [bajandoPdf, setBajandoPdf] = useState(false);
  const [copiado, setCopiado] = useState(false);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recognitionRef = useRef<Recognition | null>(null);
  const finalRef = useRef("");
  const inicioRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const resultadoRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setSoportaVoz(getRecognition() !== null);
  }, []);

  const limpiarTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const detenerPista = useCallback(() => {
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    limpiarTimer();
  }, []);

  useEffect(() => {
    return () => {
      detenerPista();
      recorderRef.current = null;
      if (audioUrl) URL.revokeObjectURL(audioUrl);
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const empezar = async () => {
    setError(null);
    setReporte(null);
    setCopiado(false);
    setTranscripcion("");
    setOrigen(null);
    setSegundos(0);
    finalRef.current = "";
    chunksRef.current = [];

    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setError("Este navegador no da acceso al micrófono. Usá el audio de ejemplo.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;

      recorder.ondataavailable = (event: BlobEvent) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
        setAudioUrl((viejo) => {
          if (viejo) URL.revokeObjectURL(viejo);
          return URL.createObjectURL(blob);
        });
        setEstadoGrabacion("listo");
      };

      recorder.start();

      const Ctor = getRecognition();
      if (Ctor) {
        const recognition = new Ctor();
        recognition.lang = "es-AR";
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.onresult = (event) => {
          let parcial = "";
          for (let i = event.resultIndex; i < event.results.length; i += 1) {
            const resultado = event.results[i];
            if (resultado.isFinal) {
              finalRef.current += `${resultado[0].transcript.trim()} `;
            } else {
              parcial += resultado[0].transcript;
            }
          }
          setTranscripcion(`${finalRef.current}${parcial}`.trim());
        };
        recognition.onerror = () => undefined;
        recognition.onend = () => undefined;
        recognitionRef.current = recognition;
        try {
          recognition.start();
        } catch {
          recognitionRef.current = null;
        }
      }

      inicioRef.current = Date.now();
      setEstadoGrabacion("grabando");
      setSegundos(0);
      limpiarTimer();
      timerRef.current = setInterval(() => {
        const transcurridos = Math.floor((Date.now() - inicioRef.current) / 1000);
        setSegundos(transcurridos);
        if (transcurridos >= 120) {
          detenerGrabacion();
        }
      }, 500);
    } catch {
      setError("No pudimos usar el micrófono. Revisá el permiso del navegador o cargá el audio de ejemplo.");
      setEstadoGrabacion("idle");
      detenerPista();
    }
  };

  const detenerGrabacion = () => {
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      recorderRef.current.stop();
    }
    recorderRef.current = null;
    detenerPista();
    const final = Math.floor((Date.now() - inicioRef.current) / 1000);
    setSegundos((s) => Math.max(s, final || 1));
    if (finalRef.current.trim().length > 0) {
      setTranscripcion(finalRef.current.trim());
      setOrigen("mic");
    }
  };

  const usarEjemplo = () => {
    setError(null);
    setReporte(null);
    setCopiado(false);
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      recorderRef.current.stop();
    }
    recorderRef.current = null;
    detenerPista();
    setEstadoGrabacion("listo");
    setTranscripcion(SAMPLE_TRANSCRIPT);
    setOrigen("ejemplo");
    setSegundos(SAMPLE_SECONDS);
    setAudioUrl(null);

    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const voz = new SpeechSynthesisUtterance(SAMPLE_TRANSCRIPT);
      voz.lang = "es-AR";
      const voces = window.speechSynthesis.getVoices();
      const enEspanol = voces.find((v) => v.lang.toLowerCase().startsWith("es"));
      if (enEspanol) voz.voice = enEspanol;
      window.speechSynthesis.speak(voz);
    }
  };

  const armarInforme = () => {
    if (!transcripcion.trim()) return;
    setArmando(true);
    window.setTimeout(() => {
      const fotosElegidas = SAMPLE_PHOTOS.filter((p) => fotos.includes(p.src));
      const nuevo = extractReport(transcripcion, {
        segundos: Math.max(segundos, 1),
        photos: fotosElegidas,
      });
      setReporte(nuevo);
      setArmando(false);
      window.setTimeout(() => {
        resultadoRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 60);
    }, 350);
  };

  const descargarPdf = async () => {
    if (!reporte || bajandoPdf) return;
    setBajandoPdf(true);
    try {
      const { downloadReportPdf } = await import("@/lib/pdf");
      await downloadReportPdf(reporte);
    } catch {
      setError("No pudimos generar el PDF. Probá de nuevo desde el navegador.");
    } finally {
      setBajandoPdf(false);
    }
  };

  const copiarLink = async () => {
    if (!reporte) return;
    const link = `${window.location.origin}/informe/demo`;
    const lineas = [
      `Informe de obra · ${reporte.obra}`,
      `${reporte.fechaLarga} · cierre ${reporte.hora}`,
      "",
      "Tareas de hoy:",
      ...reporte.tasks.map((t) => `• ${t.text} (${t.rubro})`),
      "",
      "Materiales que faltan:",
      ...(reporte.materials.length > 0
        ? reporte.materials.map((m) => `• ${m.name} — ${m.note}`)
        : ["• Sin faltantes"]),
      "",
      "Para mañana:",
      ...reporte.tomorrow.map((t, i) => `${i + 1}. ${t}`),
      "",
      `Ver el informe completo: ${link}`,
    ];
    const texto = lineas.join("\n");

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(texto);
      } else {
        const area = document.createElement("textarea");
        area.value = texto;
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        document.execCommand("copy");
        document.body.removeChild(area);
      }
      setCopiado(true);
      window.setTimeout(() => setCopiado(false), 2600);
    } catch {
      setError("El navegador no dejó copiar. Seleccioná el resumen del informe a mano.");
    }
  };

  const reiniciar = () => {
    setReporte(null);
    setTranscripcion("");
    setOrigen(null);
    setSegundos(0);
    setEstadoGrabacion("idle");
    setError(null);
    setCopiado(false);
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioUrl(null);
    finalRef.current = "";
    window.setTimeout(() => window.scrollTo({ top: 0, behavior: "smooth" }), 40);
  };

  const grabando = estadoGrabacion === "grabando";
  const progreso = Math.min(100, Math.round((segundos / 40) * 100));

  return (
    <div className="space-y-8">
      {/* Paso 01: audio */}
      <section className="border border-linea">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-linea px-4 py-3 sm:px-5">
          <span className="etiqueta text-tenue">01 · El audio</span>
          <span className="font-mono text-[0.7rem] text-tenue">
            {grabando ? "grabando" : estadoGrabacion === "listo" ? "audio listo" : "sin audio"}
          </span>
        </div>

        <div className="px-4 py-5 sm:px-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={grabando ? detenerGrabacion : empezar}
              className={`tap flex w-full items-center justify-center gap-3 border px-5 py-4 text-[0.95rem] sm:w-auto ${
                grabando
                  ? "border-[#8a2b1f] bg-[#8a2b1f] text-papel"
                  : "border-carbon bg-carbon text-papel hover:bg-[#2b2925]"
              }`}
              aria-pressed={grabando}
            >
              <span
                className={`h-2.5 w-2.5 ${grabando ? "animate-pulse bg-papel" : "bg-mostaza"}`}
                aria-hidden="true"
              />
              {grabando ? "Parar la grabación" : "Grabar con el micrófono"}
            </button>

            <div className="flex items-baseline gap-2 font-mono">
              <span className="text-2xl tabular-nums">{formatoReloj(segundos)}</span>
              <span className="text-[0.7rem] text-tenue">/ 0:40 es suficiente</span>
            </div>
          </div>

          <div className="mt-4 h-[3px] w-full bg-linea" aria-hidden="true">
            <div
              className={`h-[3px] ${grabando ? "bg-[#8a2b1f]" : "bg-mostaza"}`}
              style={{ width: `${progreso}%` }}
            />
          </div>

          {audioUrl && (
            <div className="mt-4 border-t border-linea pt-4">
              <span className="etiqueta text-tenue">Escuchar lo grabado</span>
              <audio controls src={audioUrl} className="mt-2 w-full" />
            </div>
          )}

          <div className="mt-4 flex flex-col gap-3 border-t border-linea pt-4 sm:flex-row sm:items-center sm:justify-between">
            <button type="button" onClick={usarEjemplo} className={`${BOTON_SECUNDARIO} w-full sm:w-auto`}>
              Usar audio de ejemplo
            </button>
            <p className="text-[0.76rem] leading-relaxed text-tenue">
              El ejemplo trae la transcripción fija y reproduce el audio con la voz del navegador.
            </p>
          </div>

          {error && (
            <p className="mt-4 border-l-2 border-[#8a2b1f] pl-3 text-[0.85rem] leading-relaxed text-[#8a2b1f]">
              {error}
            </p>
          )}
        </div>
      </section>

      {/* Paso 02: transcripción */}
      <section className="border border-linea">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-linea px-4 py-3 sm:px-5">
          <span className="etiqueta text-tenue">02 · La transcripción</span>
          <span className="font-mono text-[0.7rem] text-tenue">
            {soportaVoz ? "voz del navegador" : "sin dictado automático acá"}
          </span>
        </div>

        <div className="px-4 py-5 sm:px-5">
          {transcripcion ? (
            <blockquote className="border-l-2 border-mostaza pl-3 text-[0.95rem] leading-relaxed">
              {transcripcion}
            </blockquote>
          ) : (
            <p className="text-[0.9rem] leading-relaxed text-tenue">
              {soportaVoz
                ? "Apretá grabar y contá la obra. El navegador pasa tu voz a texto mientras hablás: todavía no sale de la máquina."
                : "Este navegador no transcribe solo. Grabá el audio y después cargá la transcripción del ejemplo para armar el informe."}
            </p>
          )}

          {transcripcion && (
            <p className="mt-3 font-mono text-[0.68rem] text-tenue">
              {origen === "ejemplo" ? "transcripción fija del audio de ejemplo" : "transcripción del micrófono"}
              {" · "}
              {transcripcion.split(/\s+/).filter(Boolean).length} palabras
            </p>
          )}

          {estadoGrabacion === "listo" && !transcripcion && (
            <button type="button" onClick={usarEjemplo} className={`${BOTON_SECUNDARIO} mt-4 w-full sm:w-auto`}>
              Usar la transcripción del ejemplo
            </button>
          )}
        </div>
      </section>

      {/* Paso 03: fotos */}
      <section className="border border-linea">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-linea px-4 py-3 sm:px-5">
          <span className="etiqueta text-tenue">03 · Fotos (opcional)</span>
          <span className="font-mono text-[0.7rem] text-tenue">{fotos.length} de 3</span>
        </div>
        <div className="grid grid-cols-2 gap-3 px-4 py-5 sm:grid-cols-3 sm:px-5">
          {SAMPLE_PHOTOS.map((foto) => {
            const activa = fotos.includes(foto.src);
            return (
              <label key={foto.src} className="tap cursor-pointer">
                <span className={`block border ${activa ? "border-carbon" : "border-linea"}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={foto.src}
                    alt={foto.caption}
                    className={`aspect-[4/3] w-full object-cover ${activa ? "" : "opacity-40"}`}
                  />
                  <span className="flex items-center gap-2 bg-papel px-2 py-1.5">
                    <input
                      type="checkbox"
                      checked={activa}
                      onChange={() =>
                        setFotos((prev) =>
                          prev.includes(foto.src)
                            ? prev.filter((s) => s !== foto.src)
                            : [...prev, foto.src]
                        )
                      }
                      className="h-3.5 w-3.5 accent-[#C08A2E]"
                    />
                    <span className="text-[0.7rem] leading-tight text-tenue">{foto.caption}</span>
                  </span>
                </span>
              </label>
            );
          })}
        </div>
      </section>

      {/* Armar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={armarInforme}
          disabled={!transcripcion.trim() || armando}
          className={`${BOTON_PRIMARIO} w-full py-4 text-[1rem] sm:w-auto sm:px-8`}
        >
          {armando ? "Armando el informe…" : "Armar informe"}
        </button>
        {(transcripcion || reporte) && (
          <button type="button" onClick={reiniciar} className="etiqueta text-tenue underline decoration-linea underline-offset-4 hover:text-carbon">
            Empezar de nuevo
          </button>
        )}
      </div>

      {!transcripcion && (
        <p className="text-[0.8rem] text-tenue">
          Para probar sin micrófono: “Usar audio de ejemplo” y después “Armar informe”.
        </p>
      )}

      {/* Resultado */}
      {reporte && (
        <div ref={resultadoRef} className="scroll-mt-4 space-y-4 pt-2">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-t border-carbon pt-4">
            <h2 className="font-serif text-2xl">Informe del día</h2>
            <span className="etiqueta text-tenue">armado con reglas, sin servidor</span>
          </div>

          <ReportDoc report={reporte} />

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={descargarPdf}
              disabled={bajandoPdf}
              className={`${BOTON_PRIMARIO} w-full sm:flex-1`}
            >
              {bajandoPdf ? "Generando PDF…" : "Descargar PDF"}
            </button>
            <button type="button" onClick={copiarLink} className={`${BOTON_SECUNDARIO} w-full sm:flex-1`}>
              {copiado ? "Resumen copiado" : "Copiar link del informe"}
            </button>
          </div>
          <p className="text-[0.76rem] leading-relaxed text-tenue" aria-live="polite">
            {copiado
              ? "Listo: el resumen y el link están en el portapapeles para pegar en WhatsApp."
              : "El resumen incluye las tareas, los materiales, la lista de mañana y el link al informe."}
          </p>
        </div>
      )}
    </div>
  );
}
