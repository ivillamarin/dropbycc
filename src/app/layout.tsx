import type { Metadata, Viewport } from "next";
import {
  Instrument_Serif,
  Plus_Jakarta_Sans,
  Space_Mono,
} from "next/font/google";
import "./globals.css";
import { SmoothScrollProvider } from "@/components/SmoothScrollProvider";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const spaceMono = Space_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "DROP STUDIO by Click&Craft — Partner de Lanzamientos para Indumentaria",
  description:
    "Dirección digital & e-commerce a medida para marcas de ropa. 100% a medida, 0% plantillas, 0% comisión por venta.",
  openGraph: {
    title: "DROP STUDIO — Cada marca es un mundo.",
    description:
      "Partner de lanzamientos (drops) para marcas de indumentaria. Infraestructura propia, carga < 0.8s en mobile y 0% de comisión.",
    type: "website",
    locale: "es_AR",
  },
};

export const viewport: Viewport = {
  themeColor: "#F5F4F0",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es-AR"
      className={`${plusJakartaSans.variable} ${instrumentSerif.variable} ${spaceMono.variable}`}
    >
      <body className="bg-[#F5F4F0] text-[#090909] font-sans antialiased selection:bg-[#090909] selection:text-[#F5F4F0] overflow-x-clip">
        <SmoothScrollProvider>
          {/* Fixed ultra-subtle archival paper grain overlay */}
          <div className="paper-grain" aria-hidden="true" />
          {children}
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
