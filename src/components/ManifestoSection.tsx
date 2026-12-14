"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PaperCrumpleCanvas } from "@/components/PaperCrumpleCanvas";

gsap.registerPlugin(ScrollTrigger);

const FOUNDER_METRICS = [
  {
    metric: "< 0.8s en Mobile",
    sub: "Tráfico desde IG sin rebotes",
  },
  {
    metric: "0% de Comisión",
    sub: "100% de la venta para tu marca",
  },
  {
    metric: "Pre-Drop + Drop",
    sub: "Cuenta regresiva + tienda lista",
  },
];

export function ManifestoSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinStageRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const webglLayerRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const statusLabelRef = useRef<HTMLSpanElement>(null);

  // Mutable ref read at 60 FPS inside Three.js RAF loop (zero React re-renders)
  const crumpleProgressRef = useRef(0);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (shouldReduceMotion || !sectionRef.current || !pinStageRef.current) {
      return;
    }

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: pinStageRef.current,
        start: "top top",
        end: "+=160%",
        pin: true,
        scrub: 0.6,
        anticipatePin: 1,
        onUpdate: (self) => {
          const p = self.progress;

          // Update subtle bottom progress bar
          if (progressBarRef.current) {
            progressBarRef.current.style.transform = `scaleX(${p})`;
          }

          // 0% -> 45%: Flat crisp DOM editorial sheet, 100% legible
          // 45% -> 100%: Seamless switch to 3D WebGL Paper Crumple (0 -> 0.92) & compact exit
          if (p <= 0.45) {
            crumpleProgressRef.current = 0;
            if (sheetRef.current) {
              sheetRef.current.style.opacity = "1";
              sheetRef.current.style.visibility = "visible";
            }
            if (webglLayerRef.current) {
              webglLayerRef.current.style.opacity = "0";
            }
            if (statusLabelRef.current) {
              statusLabelRef.current.textContent =
                "HOJA EDITORIAL // SEGUÍ SCROLLEANDO";
            }
          } else {
            const crumpleNorm = Math.min(1, (p - 0.45) / 0.55);
            crumpleProgressRef.current = crumpleNorm;

            // Ultra-short crossfade (45% -> 48%) so flat DOM hands off invisibly to 3D plane
            const crossfade = Math.min(1, (p - 0.45) / 0.03);
            if (sheetRef.current) {
              sheetRef.current.style.opacity = String(1 - crossfade);
              sheetRef.current.style.visibility =
                crossfade >= 0.99 ? "hidden" : "visible";
            }
            if (webglLayerRef.current) {
              webglLayerRef.current.style.opacity = String(crossfade);
            }
            if (statusLabelRef.current) {
              statusLabelRef.current.textContent =
                crumpleNorm > 0.72
                  ? "DESCARTANDO PLANTILLAS GENÉRICAS"
                  : "ARRUGANDO MOLDE GENÉRICO // 3D";
            }
          }
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [shouldReduceMotion]);

  return (
    <section
      ref={sectionRef}
      id="manifiesto-curtain"
      data-nav-theme="dark"
      aria-labelledby="manifiesto-heading"
      className="relative z-10 bg-[#090909] text-white shadow-[0_-25px_60px_rgba(0,0,0,0.45)] border-t border-white/10"
    >
      {/* Pinned Viewport Stage (160vh scroll travel) */}
      <div
        ref={pinStageRef}
        className="relative h-[100svh] min-h-[600px] w-full flex flex-col items-center justify-center px-4 sm:px-6 overflow-hidden"
      >
        {/* Crisp DOM White Editorial Sheet (Flat phase: 0% -> 45%) */}
        <div
          ref={sheetRef}
          style={{ transform: "translate3d(0,0,0)" }}
          className="relative z-10 max-w-3xl w-full aspect-[4/3] md:aspect-[16/11] bg-[#FFFFFF] text-[#090909] p-6 sm:p-10 md:p-14 border border-white/20 shadow-[0_30px_80px_rgba(0,0,0,0.5)] flex flex-col justify-between will-change-transform"
        >
          {/* Top Red Stamp Eyebrow */}
          <p className="font-mono font-bold text-[10px] sm:text-xs tracking-[0.18em] uppercase text-[#C81D11]">
            [ 00 // EL ESPEJO DEL FUNDADOR ]
          </p>

          {/* Editorial Headline: Serif + Heavy Sans */}
          <h2
            id="manifiesto-heading"
            className="text-[1.15rem] sm:text-[1.75rem] md:text-[2.15rem] leading-[1.18] tracking-[-0.02em] text-[#090909] my-auto py-4"
          >
            <span className="font-serif italic font-normal text-[#090909]">
              Pasás meses ajustando moldería, eligiendo telas y produciendo
              fotos de campaña.
            </span>{" "}
            <strong className="font-sans font-extrabold tracking-[-0.03em]">
              No subas tu colección a una plantilla genérica que tarda en abrir
              desde Instagram y te cobra comisión en cada venta.
            </strong>
          </h2>

          {/* Bottom Row: 3 Metrics divided by 1px solid #DCDAD3 */}
          <div className="pt-4 sm:pt-5 border-t border-[#DCDAD3] grid grid-cols-3 gap-3 sm:gap-6">
            {FOUNDER_METRICS.map((item) => (
              <div key={item.metric}>
                <p className="font-mono font-bold text-[11px] sm:text-sm md:text-[15px] tracking-[-0.02em] text-[#090909] tabular-nums">
                  {item.metric}
                </p>
                <p className="font-sans text-[10px] sm:text-xs text-[#5A5955] mt-0.5 leading-snug hidden sm:block">
                  {item.sub}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* 3D WebGL Paper Crumple Layer (Active phase: 45% -> 100%) */}
        {!shouldReduceMotion && (
          <div
            ref={webglLayerRef}
            style={{ opacity: 0 }}
            className="absolute inset-0 z-20 pointer-events-none"
          >
            <PaperCrumpleCanvas
              crumpleProgressRef={crumpleProgressRef}
              sheetRef={sheetRef}
            />
          </div>
        )}

        {/* Subtle Editorial Scroll Progress Telemetry */}
        <div
          aria-hidden="true"
          className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-2 pointer-events-none"
        >
          <span
            ref={statusLabelRef}
            className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#8E8E93]"
          >
            HOJA EDITORIAL // SEGUÍ SCROLLEANDO
          </span>
          <div className="w-32 h-[1px] bg-white/15 overflow-hidden">
            <div
              ref={progressBarRef}
              style={{ transform: "scaleX(0)", transformOrigin: "left" }}
              className="w-full h-full bg-white will-change-transform"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
