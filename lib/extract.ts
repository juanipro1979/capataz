import type {
  ItemStatus,
  MaterialItem,
  ProgressItem,
  Report,
  TaskItem,
} from "./types";

/* Normaliza para comparar: minúsculas y sin tildes. */
export function norm(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

const RUBROS: { name: string; keys: string[] }[] = [
  {
    name: "Albañilería",
    keys: [
      "pico", "picar", "romper", "mamposteria", "revoque", "revocar", "cemento",
      "arena", "ladrillo", "ladrillos", "contrapiso", "mezcla", "cal", "muro",
      "pared", "paredes", "tapar", "hueco", "balde", "escombro", "ceramico",
      "ceramicos", "porcelanato", "zocalos", "zocalo",
    ],
  },
  {
    name: "Plomería",
    keys: [
      "plomero", "plomeria", "cano", "canos", "caneria", "sifon", "canilla",
      "griferia", "agua", "bano", "inodoro", "bomba", "desague", "perdida",
      "termofusora", "ducha", "pileta",
    ],
  },
  {
    name: "Electricidad",
    keys: [
      "electricista", "cable", "cables", "tablero", "luz", "luminaria",
      "enchufe", "termica", "electricidad", "cablear", "dicroica",
    ],
  },
  {
    name: "Estructura",
    keys: [
      "hierro", "viga", "vigueta", "columna", "estructura", "encofrado",
      "malla", "soldar", "soldadura", "losas", "losa",
    ],
  },
  {
    name: "Durlock",
    keys: ["durlock", "yeso", "placa", "placas", "placard", "cielorraso"],
  },
  {
    name: "Pintura",
    keys: ["pintura", "pintar", "pintor", "latex", "enduido", "enduir", "frente"],
  },
  {
    name: "Techos",
    keys: ["membrana", "chapa", "techo", "cubierta", "canaleta", "zingueria"],
  },
];

const MATERIALES: { keys: string[]; label: string }[] = [
  { keys: ["cemento"], label: "Cemento" },
  { keys: ["cal"], label: "Cal" },
  { keys: ["arena"], label: "Arena" },
  { keys: ["hierro"], label: "Hierro" },
  { keys: ["ladrillo", "ladrillos"], label: "Ladrillos" },
  { keys: ["ceramico", "ceramicos"], label: "Cerámicos" },
  { keys: ["porcelanato"], label: "Porcelanato" },
  { keys: ["pegamento"], label: "Pegamento" },
  { keys: ["pastina"], label: "Pastina" },
  { keys: ["pintura"], label: "Pintura" },
  { keys: ["yeso"], label: "Yeso" },
  { keys: ["durlock", "placa", "placas"], label: "Placas de durlock" },
  { keys: ["cano", "canos", "caneria"], label: "Caños" },
  { keys: ["cable", "cables"], label: "Cable" },
  { keys: ["malla"], label: "Malla" },
  { keys: ["membrana"], label: "Membrana" },
  { keys: ["chapa"], label: "Chapa" },
  { keys: ["tornillo", "tornillos"], label: "Tornillos" },
  { keys: ["clavos"], label: "Clavos" },
  { keys: ["hidrofugo"], label: "Hidrófugo" },
  { keys: ["silicon"], label: "Silicona" },
  { keys: ["sifon"], label: "Sifón" },
  { keys: ["griferia"], label: "Grifería" },
  { keys: ["canilla"], label: "Canilla" },
  { keys: ["bomba"], label: "Bomba" },
  { keys: ["tablero"], label: "Tablero eléctrico" },
  { keys: ["zocalo", "zocalos"], label: "Zócalos" },
  { keys: ["aislante"], label: "Aislante" },
];

const VERBOS = [
  "picar", "pico", "romper", "rompimos", "sacar", "sacamos", "levantar",
  "levantamos", "revocar", "revocamos", "colocar", "colocamos", "poner",
  "pusimos", "cambiar", "cambiamos", "instalar", "instalamos", "arreglar",
  "arreglamos", "terminar", "terminamos", "empezar", "empezamos", "revisar",
  "revisamos", "medir", "medimos", "marcar", "marcamos", "cablear", "soldar",
  "encofrar", "hormigonar", "pintar", "pintamos", "llenar", "limpiar",
  "tapar", "unir", "correr", "hacer", "hacemos", "comprar", "comprar",
  "traer", "coordinar", "avisar", "llamar", "pedir", "entregar", "dejar",
  "hablar", "confirmar", "reponer",
];

const NEED_RE =
  /\b(falto|falta|faltan|faltaba|hace falta|hacen falta|no hay|se acabo|se terminaron|comprar|compramos|compre|traer|trajeron|reponer|reponer|quedan pocos)\b/;

const DONE_RE =
  /\b(terminamos|termino|terminada|terminado|quedo listo|quedo pronto|listo|lista|dejamos listo)\b/;

const PENDING_RE =
  /\b(falto|falta|faltan|pendiente|quedo pendiente|queda pendiente|no vino|no aparecio|no llego|hay que|queda|quedan|sin hacer|a medias)\b/;

const SCHEDULED_RE =
  /\b(viene|vienen|llega|llegan|vuelve|pasa|pasan|manana|jueves|viernes|lunes|martes|miercoles|sabado)\b/;

const DIAS = ["lunes", "martes", "miercoles", "jueves", "viernes", "sabado", "domingo"];

function rubroDe(clause: string): string {
  const c = norm(clause);
  let best = "General";
  let bestScore = 0;
  let bestIndex = Infinity;

  for (const rubro of RUBROS) {
    let score = 0;
    let first = Infinity;
    for (const key of rubro.keys) {
      const at = c.indexOf(key);
      if (at !== -1) {
        score += 1;
        if (at < first) first = at;
      }
    }
    if (score > bestScore || (score === bestScore && score > 0 && first < bestIndex)) {
      best = rubro.name;
      bestScore = score;
      bestIndex = first;
    }
  }
  return best;
}

function tieneVerbo(clause: string): boolean {
  const c = norm(clause);
  const palabras = c.split(/[^a-z0-9ñ]+/).filter(Boolean);
  return VERBOS.some((v) => palabras.includes(v));
}

function tieneMaterial(clause: string): boolean {
  const c = norm(clause);
  return MATERIALES.some((m) => m.keys.some((k) => new RegExp(`\\b${k}\\b`).test(c)));
}

function estadoDe(clause: string): ItemStatus {
  const c = norm(clause);
  if (DONE_RE.test(c)) return "terminado";
  if (PENDING_RE.test(c)) return "pendiente";
  if (SCHEDULED_RE.test(c)) return "coordinado";
  return "en curso";
}

function capitalizar(text: string): string {
  const t = text.trim().replace(/\s+/g, " ");
  if (!t) return "";
  const limpio = t.replace(/^(y|pero|entonces|ademas|además)\s+/i, "");
  return limpio.charAt(0).toUpperCase() + limpio.slice(1);
}

function horaDe(index: number): string {
  const base = 15 * 60 + 10;
  const total = base + index * 9;
  const hh = Math.floor(total / 60) % 24;
  const mm = total % 60;
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

export function extractReport(transcript: string, options?: { segundos?: number; photos?: Report["photos"]; hora?: string }) {
  const crudo = transcript.replace(/\s+/g, " ").trim();
  const clausulas = crudo
    .split(/(?:,|;|\.|\by\b|\bpero\b|\bademas\b|\bademás\b)\s*/i)
    .map((c) => c.trim())
    .filter((c) => c.split(" ").length > 0 && c.length > 2);

  const tasks: TaskItem[] = [];
  const materials: MaterialItem[] = [];
  const vistosMaterial = new Set<string>();
  let heredaNecesidad = false;

  clausulas.forEach((clause, index) => {
    const c = norm(clause);
    const need = NEED_RE.test(c) || heredaNecesidad;
    heredaNecesidad = NEED_RE.test(c);
    const rubro = rubroDe(clause);
    const verbo = tieneVerbo(clause);

    if (need) {
      for (const mat of MATERIALES) {
        if (mat.keys.some((k) => new RegExp(`\\b${k}\\b`).test(c))) {
          if (!vistosMaterial.has(mat.label)) {
            vistosMaterial.add(mat.label);
            materials.push({
              id: `mat-${materials.length + 1}`,
              name: mat.label,
              note: /comprar|traer|pedir|reponer/.test(c) ? "Comprar" : "Falta en obra",
            });
          }
        }
      }
    }

    const conMaterial = tieneMaterial(clause);
    if (need && !verbo && conMaterial) return;
    if (!verbo && !PENDING_RE.test(c) && !DONE_RE.test(c) && !SCHEDULED_RE.test(c)) return;

    const estado = estadoDe(clause);
    const texto = capitalizar(
      clause
        .replace(/\b(hay que|quedó pendiente|quedo pendiente|quedó|quedo)\b/gi, "")
        .trim()
    );
    if (!texto || texto.length < 4) return;

    // Evita tareas que solo nombran un material faltante.
    const soloMaterial =
      need && !verbo && MATERIALES.some((m) => m.keys.some((k) => new RegExp(`\\b${k}\\b`).test(c)));
    if (soloMaterial) return;

    if (tasks.some((t) => norm(t.text) === norm(texto))) return;

    tasks.push({
      id: `task-${tasks.length + 1}`,
      text: texto,
      rubro,
      status: estado,
      time: horaDe(index),
    });
  });

  const progress: ProgressItem[] = [];
  const rubros = Array.from(new Set(tasks.map((t) => t.rubro)));
  for (const rubro of rubros) {
    const delRubro = tasks.filter((t) => t.rubro === rubro);
    const hechas = delRubro.filter((t) => t.status === "terminado").length;
    const abiertas = delRubro.filter(
      (t) => t.status === "pendiente" || t.status === "coordinado"
    ).length;
    let pct = 40 + hechas * 25 - abiertas * 10;
    pct = Math.max(10, Math.min(95, pct));
    if (hechas === delRubro.length) pct = 100;
    progress.push({
      rubro,
      pct,
      note:
        hechas > 0
          ? `${hechas} de ${delRubro.length} tareas cerradas`
          : `${delRubro.length} tarea${delRubro.length === 1 ? "" : "s"} abierta${delRubro.length === 1 ? "" : "s"}`,
    });
  }
  progress.sort((a, b) => b.pct - a.pct);

  const tomorrow: string[] = [];
  for (const t of tasks) {
    if (t.status === "pendiente" || t.status === "coordinado") {
      const dia = DIAS.find((d) => norm(t.text).includes(d));
      tomorrow.push(dia ? `${t.text}` : `${t.text} · ${t.rubro}`);
    }
  }
  for (const m of materials) {
    const item = m.note === "Comprar" ? `Comprar ${m.name.toLowerCase()}` : `Reponer ${m.name.toLowerCase()}`;
    const raiz = norm(m.name.replace(/^placas de /i, ""));
    const yaListado = tomorrow.some(
      (x) => norm(x) === norm(item) || norm(x).includes(raiz)
    );
    if (!yaListado) tomorrow.push(item);
  }

  const hoy = new Date();
  const fecha = new Intl.DateTimeFormat("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(hoy);
  const fechaLarga = new Intl.DateTimeFormat("es-AR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(hoy);

  return {
    id: `demo-${hoy.getFullYear()}${String(hoy.getMonth() + 1).padStart(2, "0")}${String(hoy.getDate()).padStart(2, "0")}`,
    obra: "Obra Dorrego · Rosario",
    fecha,
    fechaLarga,
    hora: options?.hora ?? horaDe(0),
    segundos: options?.segundos ?? 40,
    transcript: crudo,
    tasks,
    materials,
    progress,
    tomorrow: tomorrow.slice(0, 7),
    photos: options?.photos ?? [],
  } satisfies Report;
}
