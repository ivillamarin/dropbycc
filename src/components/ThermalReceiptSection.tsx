"use client";

import { useState, useEffect, useRef } from "react";
import {
  motion,
  LayoutGroup,
  useAnimationControls,
  useReducedMotion,
} from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const FREQUENCY_OPTIONS = [
  { value: 4, label: "4 DROPS/AÑO" },
  { value: 6, label: "6 DROPS/AÑO" },
  { value: 12, label: "12 DROPS/AÑO" },
] as const;

const PLATFORM_COMMISSION_RATE = 0.05;

const BARCODE_PATTERN = [
  2, 1, 3, 1, 1, 2, 4, 1, 2, 1, 1, 3, 2, 1, 2, 3, 1, 1, 4, 1, 2, 1, 3, 1, 2, 1,
  1, 2, 3, 1, 2, 1, 4, 1, 1, 2, 1, 3, 2, 1, 2, 2, 1, 3, 1, 2,
];

function formatARS(amount: number): string {
  return `$ ${Math.round(amount).toLocaleString("es-AR")}`;
}

function SerratedEdge({ flip = false }: { flip?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={`w-full h-3 overflow-hidden leading-none ${
        flip ? "rotate-180" : ""
      }`}
    >
      <svg
        viewBox="0 0 400 12"
        preserveAspectRatio="none"
        className="w-full h-full block"
      >
        <path
          d={
            "M0,12 " +
            Array.from({ length: 25 })
              .map((_, i) => `L${i * 16 + 8},0 L${(i + 1) * 16},12`)
              .join(" ") +
            " Z"
          }
          fill="#FFFFFF"
        />
      </svg>
    </div>
  );
}

export function ThermalReceiptSection() {
  const [avgTicket, setAvgTicket] = useState(65000);
  const [unitsPerDrop, setUnitsPerDrop] = useState(120);
  const [dropsPerYear, setDropsPerYear] = useState<number>(6);
  const [timestamp, setTimestamp] = useState("14/12/2026 12:00");

  const sectionRef = useRef<HTMLElement>(null);
  const printerColumnRef = useRef<HTMLDivElement>(null);
  const receiptFeedRef = useRef<HTMLDivElement>(null);
  const pulseControls = useAnimationControls();
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const now = new Date();
    const formatted = now.toLocaleString("es-AR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    setTimestamp(formatted);
  }, []);

  // GSAP ScrollTrigger: Physical thermal receipt printing out of the printer slot (yPercent: -68 -> 0, scrub: 0.7)
  useEffect(() => {
    if (
      shouldReduceMotion ||
      !printerColumnRef.current ||
      !receiptFeedRef.current
    ) {
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        receiptFeedRef.current,
        { yPercent: -68 },
        {
          yPercent: 0,
          ease: "none",
          force3D: true,
          scrollTrigger: {
            trigger: printerColumnRef.current,
            start: "top 86%",
            end: "center 45%",
            scrub: 0.7,
          },
        }
      );
    }, printerColumnRef);

    return () => ctx.revert();
  }, [shouldReduceMotion]);

  const triggerPrinterPulse = () => {
    if (shouldReduceMotion) return;
    pulseControls.start({
      y: [0, 4, 0],
      transition: { duration: 0.22, ease: [0.23, 1, 0.32, 1] },
    });
  };

  const handleTicketChange = (value: number) => {
    setAvgTicket(value);
    triggerPrinterPulse();
  };

  const handleUnitsChange = (value: number) => {
    setUnitsPerDrop(value);
    triggerPrinterPulse();
  };

  const handleFrequencyChange = (value: number) => {
    setDropsPerYear(value);
    triggerPrinterPulse();
  };

  const grossPerDrop = avgTicket * unitsPerDrop;
  const commissionPerDrop = grossPerDrop * PLATFORM_COMMISSION_RATE;
  const annualLoss = commissionPerDrop * dropsPerYear;

  return (
    <section
      ref={sectionRef}
      id="comisiones"
      aria-labelledby="comisiones-heading"
      className="py-24 md:py-32 bg-[#F5F4F0] border-t border-[#DCDAD3]"
    >
      <div className="max-w-5xl mx-auto px-5 sm:px-6">
        {/* Section Header */}
        <div className="mb-14 md:mb-16">
          <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#5A5955] mb-3 flex items-center gap-2.5">
            <span className="inline-block w-2 h-2 bg-[#C81D11]" />
            <span>EL COSTO OCULTO</span>
          </p>
          <h2
            id="comisiones-heading"
            className="font-sans font-extrabold text-[clamp(1.9rem,4.6vw,3.6rem)] leading-[0.9] tracking-[-0.04em] uppercase text-[#090909] max-w-3xl"
          >
            LO QUE REGALÁS POR DROP EN PLATAFORMAS EXTERNAS.
          </h2>
        </div>

        {/* 2-Column Interactive Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-start">
          {/* Left Column: Founder Controls (6 cols) */}
          <div className="lg:col-span-6 space-y-9">
            <p className="font-serif italic text-xl text-[#5A5955] leading-relaxed">
              Mové los valores de un lanzamiento típico de tu marca para ver
              cuánto dinero se va en comisiones por venta.
            </p>

            {/* Slider 1: Average Ticket */}
            <div className="space-y-3 pt-2">
              <div className="flex items-baseline justify-between gap-4">
                <label
                  htmlFor="slider-ticket"
                  className="font-mono text-xs tracking-[0.12em] uppercase text-[#090909]"
                >
                  Ticket promedio por prenda
                </label>
                <span className="font-mono font-bold text-lg text-[#090909] tabular-nums">
                  {formatARS(avgTicket)}
                </span>
              </div>
              <input
                id="slider-ticket"
                type="range"
                min={25000}
                max={200000}
                step={5000}
                value={avgTicket}
                onChange={(e) => handleTicketChange(Number(e.target.value))}
                className="editorial-slider"
              />
              <div className="flex justify-between font-mono text-[10px] text-[#5A5955] tabular-nums">
                <span>$ 25.000</span>
                <span>$ 200.000</span>
              </div>
            </div>

            {/* Slider 2: Units per Drop */}
            <div className="space-y-3">
              <div className="flex items-baseline justify-between gap-4">
                <label
                  htmlFor="slider-units"
                  className="font-mono text-xs tracking-[0.12em] uppercase text-[#090909]"
                >
                  Prendas vendidas por drop
                </label>
                <span className="font-mono font-bold text-lg text-[#090909] tabular-nums">
                  {unitsPerDrop} u.
                </span>
              </div>
              <input
                id="slider-units"
                type="range"
                min={30}
                max={500}
                step={10}
                value={unitsPerDrop}
                onChange={(e) => handleUnitsChange(Number(e.target.value))}
                className="editorial-slider"
              />
              <div className="flex justify-between font-mono text-[10px] text-[#5A5955] tabular-nums">
                <span>30 prendas</span>
                <span>500 prendas</span>
              </div>
            </div>

            {/* Drops per Year Selector with layoutId */}
            <div className="space-y-3 pt-2">
              <p className="font-mono text-xs tracking-[0.12em] uppercase text-[#090909]">
                Frecuencia de lanzamientos
              </p>
              <LayoutGroup id="drops-frequency-group">
                <div
                  role="radiogroup"
                  aria-label="Frecuencia de drops al año"
                  className="grid grid-cols-3 border border-[#DCDAD3] bg-[#FFFFFF] p-1 gap-1"
                >
                  {FREQUENCY_OPTIONS.map((opt) => {
                    const isActive = dropsPerYear === opt.value;
                    return (
                      <motion.button
                        key={opt.value}
                        type="button"
                        role="radio"
                        aria-checked={isActive}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => handleFrequencyChange(opt.value)}
                        className={`relative py-2.5 px-2 font-mono text-[11px] tracking-[0.08em] uppercase transition-colors duration-150 cursor-pointer ${
                          isActive
                            ? "text-white"
                            : "text-[#5A5955] hover:text-[#090909]"
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="drops-frequency-pill"
                            transition={
                              shouldReduceMotion
                                ? { duration: 0.1 }
                                : {
                                    type: "spring",
                                    stiffness: 380,
                                    damping: 28,
                                  }
                            }
                            className="absolute inset-0 bg-[#090909]"
                          />
                        )}
                        <span className="relative z-10 tabular-nums">
                          {opt.label}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>
              </LayoutGroup>
            </div>
          </div>

          {/* Right Column: Thermal Printer Slot + Scroll-Printed Receipt (6 cols) */}
          <div
            ref={printerColumnRef}
            className="lg:col-span-6 w-full max-w-md mx-auto lg:ml-auto lg:mr-0"
          >
            {/* Printer Header Label */}
            <div className="flex items-center justify-between px-1 mb-2">
              <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#5A5955] flex items-center gap-2">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#C81D11]" />
                <span>POS PRINTER // LIVE AUDIT</span>
              </span>
              <span className="font-mono text-[9px] tracking-[0.14em] uppercase text-[#5A5955]">
                THERMAL 80MM
              </span>
            </div>

            {/* Thermal Printer Slot (Physical Bezel) */}
            <div className="relative z-20 bg-[#1A1A1A] p-1.5 border border-[#090909] shadow-[0_6px_14px_rgba(9,9,9,0.16)]">
              <div className="h-4 bg-[#090909] rounded-none shadow-inner relative z-20 flex items-center justify-center">
                <div className="w-[92%] h-[2px] bg-black/90" />
              </div>
            </div>

            {/* Paper Feed Chute: overflow-hidden below the slot so paper emerges physically */}
            <div className="overflow-hidden px-3 -mt-1.5 pt-1.5 pb-8">
              {/* GSAP ScrollTrigger target: slides from yPercent -68 to 0 */}
              <div
                ref={receiptFeedRef}
                style={{ transform: "translate3d(0,0,0)" }}
                className="will-change-transform"
              >
                {/* Framer Motion inner wrapper for slider micro-pulse y: [0, 4, 0] */}
                <motion.div
                  animate={pulseControls}
                  className="drop-shadow-[0_20px_42px_rgba(0,0,0,0.09)]"
                >
                  <div className="bg-white text-[#090909] px-6 sm:px-8 pt-6 pb-6 font-mono border-x border-[#EAE8E2]">
                    {/* Receipt Header */}
                    <div className="text-center space-y-1.5 pb-4">
                      <p className="text-xs font-bold tracking-[0.14em] uppercase">
                        *** LIQUIDACIÓN DE LANZAMIENTO ***
                      </p>
                      <p className="text-[10px] tracking-[0.12em] text-[#5A5955] tabular-nums">
                        DROP STUDIO // {timestamp}
                      </p>
                      <p className="text-[10px] tracking-[0.14em] text-[#5A5955] tabular-nums">
                        {unitsPerDrop} PRENDAS × {formatARS(avgTicket)} ·{" "}
                        {dropsPerYear} DROPS/AÑO
                      </p>
                    </div>

                    {/* Dashed Divider */}
                    <div
                      aria-hidden="true"
                      className="border-b border-dashed border-[#090909]/35 my-4"
                    />

                    {/* Live Printed Lines */}
                    <div className="space-y-3.5 text-xs sm:text-[13px] tabular-nums">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-[#5A5955] uppercase">
                          FACTURACIÓN BRUTA DROP
                        </span>
                        <span className="font-bold text-[#090909] shrink-0">
                          {formatARS(grossPerDrop)}
                        </span>
                      </div>

                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-[#5A5955] uppercase">
                          COMISIÓN PLATAFORMA (5%)
                        </span>
                        <span className="text-[#090909] shrink-0">
                          -{formatARS(commissionPerDrop)}
                        </span>
                      </div>

                      <div className="flex items-baseline justify-between gap-2 pt-2 border-t border-dotted border-[#DCDAD3]">
                        <span className="text-[#C81D11] font-bold uppercase">
                          PÉRDIDA ANUAL ESTIMADA
                        </span>
                        <span className="text-[#C81D11] font-bold text-sm sm:text-base shrink-0">
                          -{formatARS(annualLoss)}
                        </span>
                      </div>
                    </div>

                    {/* Double Rule */}
                    <div
                      aria-hidden="true"
                      className="my-5 border-y-2 border-double border-[#090909] h-1.5"
                    />

                    {/* Own Infrastructure Line */}
                    <div className="flex items-baseline justify-between gap-2 text-xs sm:text-sm tabular-nums">
                      <span className="font-bold uppercase tracking-[0.04em]">
                        CON INFRAESTRUCTURA PROPIA
                      </span>
                      <span className="font-bold text-base sm:text-lg text-[#090909] shrink-0">
                        $ 0.00
                      </span>
                    </div>

                    {/* Decorative Barcode */}
                    <div className="mt-7 pt-5 border-t border-dashed border-[#090909]/30 flex flex-col items-center">
                      <div
                        aria-hidden="true"
                        className="flex items-stretch justify-center gap-[2px] h-11 w-full max-w-[240px]"
                      >
                        {BARCODE_PATTERN.map((w, idx) => (
                          <span
                            key={idx}
                            style={{ width: `${w}px` }}
                            className="bg-[#090909] block h-full"
                          />
                        ))}
                      </div>
                      <p className="mt-3 text-[10px] tracking-[0.22em] text-[#5A5955] uppercase">
                        0000 2026 DROP STUDIO 0000
                      </p>
                      <p className="mt-2 text-[11px] font-bold tracking-[0.14em] uppercase text-[#090909]">
                        GRACIAS POR CUIDAR TU MARGEN
                      </p>
                    </div>
                  </div>

                  {/* Bottom Serrated Tear Edge */}
                  <SerratedEdge flip />
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
