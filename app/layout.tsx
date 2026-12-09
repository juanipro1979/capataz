import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Capataz — Contá la obra en 40 segundos",
  description:
    "Capataz convierte 40 segundos de audio al salir de la obra en el informe del día: tareas, materiales, avance y fotos. Funciona sin señal y el audio no sale de la máquina.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#F2EFE9",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-AR">
      <body>{children}</body>
    </html>
  );
}
