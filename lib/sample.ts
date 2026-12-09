import { extractReport } from "./extract";
import type { Report } from "./types";

export const SAMPLE_TRANSCRIPT =
  "Salí de la obra de Dorrego al mediodía. Se picó el baño completo y sacamos los cerámicos viejos. " +
  "Faltó cemento y arena para el contrapiso. El plomero viene el jueves a la mañana. " +
  "No vino el electricista. Terminamos el revoque del living. " +
  "Hay que comprar durlock para el placard y pintura para el frente. " +
  "Quedó pendiente colocar la malla en el patio.";

export const SAMPLE_SECONDS = 41;

export const SAMPLE_PHOTOS = [
  { src: "/photos/obra-1.svg", caption: "Obra en construcción" },
  { src: "/photos/obra-2.svg", caption: "Plano con anotaciones" },
  { src: "/photos/obra-3.svg", caption: "Pared recién revocada" },
];

export const SAMPLE_REPORT: Report = extractReport(SAMPLE_TRANSCRIPT, {
  segundos: SAMPLE_SECONDS,
  photos: SAMPLE_PHOTOS,
  hora: "15:10",
});
