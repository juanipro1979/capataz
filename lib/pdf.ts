import type { Report } from "./types";

const MARGEN = 18;
const ANCHO = 210;
const CONTENIDO = ANCHO - MARGEN * 2;

const TINTA: [number, number, number] = [26, 25, 23];
const GRIS: [number, number, number] = [107, 102, 92];
const MOSTAZA: [number, number, number] = [192, 138, 46];
const LINEA: [number, number, number] = [213, 206, 193];

function recortar(src: string): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const ratio = 4 / 3;
      let sw = img.width;
      let sh = Math.round(sw / ratio);
      if (sh > img.height) {
        sh = img.height;
        sw = Math.round(sh * ratio);
      }
      const sx = Math.round((img.width - sw) / 2);
      const sy = Math.round((img.height - sh) / 2);
      const canvas = document.createElement("canvas");
      canvas.width = 900;
      canvas.height = 675;
      const ctx = canvas.getContext("2d");
      if (!ctx) return resolve("");
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL("image/jpeg", 0.82));
    };
    img.onerror = () => resolve("");
    img.src = src;
  });
}

export async function downloadReportPdf(report: Report) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  let y = MARGEN;

  const salto = (alto: number) => {
    if (y + alto > 297 - MARGEN - 8) {
      doc.addPage();
      y = MARGEN;
    }
  };

  const texto = (
    value: string,
    size: number,
    estilo: "normal" | "bold" | "italic" = "normal",
    color = TINTA,
    font: "helvetica" | "times" | "courier" = "helvetica"
  ) => {
    doc.setFont(font, estilo);
    doc.setFontSize(size);
    doc.setTextColor(...color);
  };

  const parrafo = (value: string, size = 10, color = TINTA, lineHeight = 5) => {
    texto(value, size, "normal", color);
    const lineas = doc.splitTextToSize(value, CONTENIDO) as string[];
    for (const linea of lineas) {
      salto(lineHeight);
      doc.text(linea, MARGEN, y);
      y += lineHeight;
    }
  };

  const seccion = (titulo: string) => {
    salto(14);
    y += 5;
    doc.setDrawColor(...LINEA);
    doc.setLineWidth(0.2);
    doc.line(MARGEN, y, ANCHO - MARGEN, y);
    y += 5;
    texto(titulo.toUpperCase(), 7.5, "bold", GRIS);
    doc.setCharSpace(1.2);
    doc.text(titulo.toUpperCase(), MARGEN, y);
    doc.setCharSpace(0);
    y += 5;
  };

  // Encabezado
  doc.setFillColor(192, 138, 46);
  doc.rect(MARGEN, y, 7, 1.4, "F");
  texto("CAPATAZ", 8, "bold", GRIS);
  doc.setCharSpace(2);
  doc.text("CAPATAZ  ·  INFORME DEL DÍA", MARGEN, y + 6);
  doc.setCharSpace(0);
  y += 14;

  texto(report.obra, 20, "bold", TINTA, "times");
  const lineasObra = doc.splitTextToSize(report.obra, CONTENIDO) as string[];
  doc.text(lineasObra, MARGEN, y);
  y += lineasObra.length * 8;

  texto(`${report.fechaLarga} · ${report.fecha} · cierre ${report.hora}`, 9, "normal", GRIS, "courier");
  doc.text(`${report.fechaLarga} · cierre ${report.hora}`, MARGEN, y);
  y += 8;

  const cerradas = report.tasks.filter((t) => t.status === "terminado").length;
  parrafo(
    `${cerradas} tareas cerradas · ${report.tasks.length - cerradas} abiertas · ${report.materials.length} materiales a reponer.`,
    10
  );

  // Tareas
  seccion("Tareas del día");
  for (const t of report.tasks) {
    salto(10);
    texto(t.time, 8, "normal", GRIS, "courier");
    doc.text(t.time, MARGEN, y);
    texto(t.rubro.toUpperCase(), 7, "bold", MOSTAZA);
    doc.setCharSpace(0.6);
    doc.text(t.rubro.toUpperCase(), MARGEN + 15, y);
    doc.setCharSpace(0);
    const estado = t.status.charAt(0).toUpperCase() + t.status.slice(1);
    texto(`[${estado}]`, 7.5, "normal", GRIS);
    doc.text(`[${estado}]`, ANCHO - MARGEN, y, { align: "right" });
    y += 4.4;
    parrafo(t.text, 10.5, TINTA, 4.6);
    y += 1.6;
  }

  // Materiales
  seccion("Materiales que faltan");
  if (report.materials.length === 0) {
    parrafo("No se registraron faltantes.", 10, GRIS);
  } else {
    for (const m of report.materials) {
      salto(7);
      texto("•", 10, "normal", MOSTAZA);
      doc.text("•", MARGEN, y);
      texto(m.name, 10);
      doc.text(m.name, MARGEN + 4, y);
      texto(m.note, 8, "normal", GRIS);
      doc.text(m.note, ANCHO - MARGEN, y, { align: "right" });
      y += 5.6;
    }
  }

  // Avance
  seccion("Avance por rubro");
  for (const p of report.progress) {
    salto(12);
    texto(p.rubro, 9, "normal", TINTA, "courier");
    doc.text(p.rubro, MARGEN, y);
    texto(`${p.pct}%`, 9, "normal", GRIS, "courier");
    doc.text(`${p.pct}%`, ANCHO - MARGEN, y, { align: "right" });
    y += 1.8;
    doc.setFillColor(...LINEA);
    doc.rect(MARGEN, y, CONTENIDO, 1, "F");
    doc.setFillColor(...MOSTAZA);
    doc.rect(MARGEN, y, (CONTENIDO * p.pct) / 100, 1, "F");
    y += 5.2;
    parrafo(p.note, 8, GRIS, 4);
    y += 1.5;
  }

  // Mañana
  seccion("Para mañana");
  report.tomorrow.forEach((item, i) => {
    salto(7);
    texto(String(i + 1).padStart(2, "0"), 8, "normal", MOSTAZA, "courier");
    doc.text(String(i + 1).padStart(2, "0"), MARGEN, y);
    texto(item, 10);
    const lineas = doc.splitTextToSize(item, CONTENIDO - 9) as string[];
    doc.text(lineas, MARGEN + 9, y);
    y += lineas.length * 4.8 + 1.8;
  });

  // Fotos
  if (report.photos.length > 0) {
    seccion("Fotos");
    const gap = 4;
    const ancho = (CONTENIDO - gap * (report.photos.length - 1)) / report.photos.length;
    const alto = (ancho * 3) / 4;
    salto(alto + 12);
    for (let i = 0; i < report.photos.length; i++) {
      const photo = report.photos[i];
      const data = await recortar(photo.src);
      const x = MARGEN + i * (ancho + gap);
      if (data) {
        doc.addImage(data, "JPEG", x, y, ancho, alto);
        doc.setDrawColor(...LINEA);
        doc.rect(x, y, ancho, alto);
      }
      texto(photo.caption, 7, "normal", GRIS);
      const cap = doc.splitTextToSize(photo.caption, ancho) as string[];
      doc.text(cap.slice(0, 2), x, y + alto + 3.6);
    }
    y += alto + 10;
  }

  // Pie
  salto(16);
  y = Math.max(y, 297 - MARGEN - 6);
  doc.setDrawColor(...LINEA);
  doc.line(MARGEN, y - 6, ANCHO - MARGEN, y - 6);
  texto(
    "Generado con Capataz. El audio se procesó en esta máquina y no se subió a ningún servidor.",
    7.5,
    "normal",
    GRIS
  );
  doc.text(
    "Generado con Capataz · audio procesado localmente",
    MARGEN,
    y
  );

  doc.save(`capataz-informe-${report.id}.pdf`);
}
