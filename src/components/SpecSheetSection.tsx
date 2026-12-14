"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

const PROCESS_STEPS = [
  {
    number: "01",
    code: "01 // VOS MANDÁS EL MATERIAL",
    tag: "INPUT DE MARCA",
    description:
      "Nos pasás las fotos de campaña, precios, talles y medidas por Drive o WhatsApp. Cero reuniones eternas.",
  },
  {
    number: "02",
    code: "02 // NOSOTROS ARMAMOS EL DROP",
    tag: "DIRECCIÓN & MONTAJE",
    description:
      "Diseñamos la portada, activamos la cuenta regresiva Pre-Drop para juntar contactos y cargamos todo el catálogo optimizado para celular.",
  },
  {
    number: "03",
    code: "03 // SALÍS A VENDER",
    tag: "DÍA D & CONTINUIDAD",
    description:
      "Tirás la historia en Instagram con el link listo. Podés contratarnos por Lanzamiento Único o como Partner Mensual para todas tus cápsulas del año.",
  },
];

export function SpecSheetSection() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      id="proceso"
      aria-labelledby="proceso-heading"
      className="bg-[#FFFFFF] border-y border-[#DCDAD3] pt-20 md:pt-28 pb-0 overflow-x-clip"
    >
      {/* Spec Sheet Header Bar */}
      <div className="max-w-6xl mx-auto px-5 sm:px-6 pb-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#5A5955] mb-2">
              ORDEN DE CORTE // SPEC SHEET
            </p>
            <h2
              id="proceso-heading"
              className="font-sans font-extrabold text-[clamp(1.85rem,4.5vw,3.4rem)] leading-[0.9] tracking-[-0.04em] uppercase text-[#090909]"
            >
              CÓMO TRABAJAMOS.
            </h2>
          </div>

          <div className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#5A5955] sm:text-right tabular-nums">
            <p>MODALIDAD: DROP ÚNICO / PARTNER MENSUAL</p>
            <p className="text-[#090909] font-bold mt-0.5">
              ENTREGA LISTA PARA INSTAGRAM STORIES
            </p>
          </div>
        </div>
      </div>

      {/* Full-Width (100vw) Rows with Bottom-to-Top Ink Black Hover Fill */}
      <div className="w-full border-t border-[#DCDAD3] divide-y divide-[#DCDAD3]">
        {PROCESS_STEPS.map((step, idx) => {
          const isFilled = activeIndex === idx;

          return (
            <div
              key={step.number}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") setActiveIndex(idx);
              }}
              onPointerLeave={(e) => {
                if (e.pointerType === "mouse") setActiveIndex(null);
              }}
              onClick={() =>
                setActiveIndex((prev) => (prev === idx ? null : idx))
              }
              className="relative w-full overflow-hidden cursor-pointer select-none"
            >
              {/* Bottom-to-Top Ink Black Hover Fill Curtain (GPU scaleY) */}
              <motion.div
                aria-hidden="true"
                initial={false}
                animate={{ scaleY: isFilled ? 1 : 0 }}
                transition={
                  shouldReduceMotion
                    ? { duration: 0.1 }
                    : { duration: 0.45, ease: [0.32, 0.72, 0, 1] }
                }
                style={{
                  transformOrigin: "bottom",
                  transform: "translate3d(0,0,0)",
                }}
                className="absolute inset-0 bg-[#090909] z-0 pointer-events-none will-change-transform"
              />

              {/* Row Content */}
              <div className="relative z-10 max-w-6xl mx-auto px-5 sm:px-6 py-9 md:py-12 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-center">
                {/* Giant Editorial Number */}
                <div className="md:col-span-2">
                  <span
                    className={`font-sans font-extrabold text-[clamp(2.5rem,5vw,4.25rem)] leading-none tracking-[-0.05em] tabular-nums transition-colors duration-300 ${
                      isFilled ? "text-white" : "text-[#090909]"
                    }`}
                  >
                    {step.number}
                  </span>
                </div>

                {/* Spec Code & Tag */}
                <div className="md:col-span-4 flex flex-col gap-1.5">
                  <span
                    className={`font-mono text-[10px] tracking-[0.18em] uppercase transition-colors duration-300 ${
                      isFilled ? "text-white/60" : "text-[#5A5955]"
                    }`}
                  >
                    {step.tag}
                  </span>
                  <h3
                    className={`font-sans font-extrabold text-lg sm:text-xl tracking-[-0.03em] uppercase transition-colors duration-300 ${
                      isFilled ? "text-white" : "text-[#090909]"
                    }`}
                  >
                    {step.code}
                  </h3>
                </div>

                {/* Description */}
                <div className="md:col-span-6">
                  <p
                    className={`font-sans text-base sm:text-[17px] leading-relaxed transition-colors duration-300 ${
                      isFilled ? "text-white/85" : "text-[#5A5955]"
                    }`}
                  >
                    {step.description}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
