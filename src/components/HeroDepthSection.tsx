"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function HeroDepthSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const scrimRef = useRef<HTMLDivElement>(null);
  const eyebrowRef = useRef<HTMLParagraphElement>(null);
  const titleLine1Ref = useRef<HTMLSpanElement>(null);
  const titleLine2Ref = useRef<HTMLSpanElement>(null);
  const modelsImgRef = useRef<HTMLImageElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (shouldReduceMotion || !sectionRef.current) {
      return;
    }

    const ctx = gsap.context(() => {
      // 1. ENTRADA INICIAL — Máscara vertical en titular + subida con profundidad de modelos
      const introTl = gsap.timeline({
        defaults: { ease: "power3.out", force3D: true },
      });

      introTl
        .fromTo(
          eyebrowRef.current,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.65 },
          0
        )
        .fromTo(
          [titleLine1Ref.current, titleLine2Ref.current],
          { yPercent: 100 },
          { yPercent: 0, duration: 0.95, stagger: 0.08 },
          0.08
        )
        .fromTo(
          modelsImgRef.current,
          { y: 28, opacity: 0 },
          { y: 0, opacity: 1, duration: 1 },
          0.14
        )
        .fromTo(
          labelRef.current,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.65 },
          0.36
        );

      // 2. STICKY HERO CURTAIN COVER — Zoom inverso sutil (scale: 1 -> 0.94) + oscurecimiento al ser tapado por Sección 2
      const curtainEl = document.getElementById("manifiesto-curtain");
      if (curtainEl && stageRef.current && scrimRef.current) {
        gsap.to(stageRef.current, {
          scale: 0.94,
          force3D: true,
          ease: "none",
          scrollTrigger: {
            trigger: curtainEl,
            start: "top bottom",
            end: "top top",
            scrub: true,
          },
        });

        gsap.to(scrimRef.current, {
          opacity: 0.45,
          ease: "none",
          scrollTrigger: {
            trigger: curtainEl,
            start: "top bottom",
            end: "top top",
            scrub: true,
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [shouldReduceMotion]);

  return (
    <section
      ref={sectionRef}
      aria-label="Portada editorial Drop Studio"
      className="sticky top-0 z-0 h-[100svh] min-h-[600px] max-h-[1020px] overflow-hidden bg-[#F5F4F0]"
    >
      {/* Inner Stage that scales down slightly (1 -> 0.94) as the black curtain rises over it */}
      <div
        ref={stageRef}
        style={{ transform: "translate3d(0,0,0)" }}
        className="relative w-full h-full flex flex-col justify-between will-change-transform origin-center"
      >
        {/* PLANE 1 (z-0): Studio Background (Mobile: hero-mobile.jpeg | Desktop: Cyclorama Gradient) */}
        <img
          src="/images/hero-mobile.jpeg"
          alt=""
          aria-hidden="true"
          className="md:hidden absolute inset-0 z-0 w-full h-full object-cover object-bottom pointer-events-none select-none"
        />
        <div
          aria-hidden="true"
          className="hidden md:block absolute inset-0 z-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 85% 75% at 50% 38%, #F7F6F2 0%, #EEEDE8 56%, #E5E3DC 100%)",
          }}
        />

        {/* Subtle architectural cyclorama floor line (Desktop) */}
        <div
          aria-hidden="true"
          className="hidden md:block absolute inset-x-0 bottom-[14%] h-px bg-gradient-to-r from-transparent via-[#DCDAD3] to-transparent z-0 pointer-events-none"
        />

        {/* PLANE 2 (z-10): Monumental Typography Behind the Models */}
        <div className="relative z-10 w-full max-w-[1440px] mx-auto px-4 sm:px-6 pt-20 sm:pt-24 md:pt-24 lg:pt-26 flex flex-col items-center">
          <p
            ref={eyebrowRef}
            className="font-mono text-[10px] sm:text-[11px] tracking-[0.2em] uppercase text-[#5A5955] text-center mb-3 sm:mb-5"
          >
            DIRECCIÓN DIGITAL &amp; E-COMMERCE PARA INDUMENTARIA
          </p>

          <h1 className="w-full font-sans font-extrabold text-[clamp(3.15rem,13vw,8.5rem)] md:text-[clamp(2.8rem,9.2vw,8.5rem)] text-[#090909] uppercase tracking-[-0.04em] leading-[0.86] md:leading-[0.88] text-center select-none">
            <span className="block overflow-hidden pb-[0.06em]">
              <span ref={titleLine1Ref} className="block will-change-transform">
                CADA MARCA
              </span>
            </span>
            <span className="block overflow-hidden pb-[0.06em]">
              <span ref={titleLine2Ref} className="block will-change-transform">
                ES UN MUNDO.
              </span>
            </span>
          </h1>
        </div>

        {/* PLANE 3 (z-20): Foreground PNG Cutout (Mobile: hero-mobile-png.png locked 1:1 with hero-mobile.jpeg) */}
        <img
          src="/images/hero-mobile-png.png"
          alt="Cinco modelos representando distintos universos de marcas de indumentaria: streetwear, outerwear técnico, editorial mujer, running performance y sastrería contemporánea"
          className="md:hidden pointer-events-none absolute inset-0 z-20 w-full h-full object-cover object-bottom select-none"
        />

        {/* PLANE 3 (z-20): Desktop PNG Cutout of the 5 Models in Foreground */}
        <div className="hidden md:flex pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 z-20 w-[min(104vw,1280px)] flex-col items-center justify-end">
          {/* Ground Contact Shadow */}
          <div
            aria-hidden="true"
            className="absolute bottom-[3.2%] md:bottom-[3.8%] left-1/2 -translate-x-1/2 w-[56%] h-6 sm:h-9 rounded-full blur-xl opacity-35"
            style={{
              background:
                "radial-gradient(ellipse at center, rgba(9,9,9,0.55) 0%, rgba(9,9,9,0.18) 55%, rgba(9,9,9,0) 80%)",
            }}
          />

          <img
            ref={modelsImgRef}
            src="/images/hero-modelos.png"
            width={1920}
            height={1080}
            alt="Cinco modelos representando distintos universos de marcas de indumentaria: streetwear, outerwear técnico, editorial mujer, running performance y sastrería contemporánea"
            className="relative z-10 w-full h-auto aspect-[16/9] block object-contain object-bottom drop-shadow-[0_14px_24px_rgba(9,9,9,0.14)] will-change-transform"
          />
        </div>

        {/* FLOATING CORNER OBJECT (z-30): Woven Garment Composition Label */}
        <div
          ref={labelRef}
          className="absolute bottom-4 left-4 sm:bottom-6 sm:left-6 z-30"
        >
          <div className="woven-fabric-light bg-white border border-[#DCDAD3] px-3 py-2 sm:px-4 sm:py-2.5 shadow-[0_8px_24px_rgba(9,9,9,0.06)] relative">
            <div
              aria-hidden="true"
              className="absolute inset-[3px] border border-dashed border-[#090909]/25 pointer-events-none"
            />
            <span
              aria-hidden="true"
              className="absolute top-1.5 left-1.5 w-1.5 h-1.5 bg-[#1D4ED8]"
            />
            <p className="relative z-10 pl-2 font-mono text-[9px] sm:text-[10px] tracking-[0.14em] uppercase text-[#090909] leading-tight">
              100% A MEDIDA · 0% PLANTILLAS · 0% COMISIÓN
            </p>
          </div>
        </div>

        {/* Subtle issue index on bottom right (desktop) */}
        <div
          aria-hidden="true"
          className="hidden md:flex items-center gap-2 absolute bottom-6 right-6 z-30 font-mono text-[10px] tracking-[0.18em] uppercase text-[#5A5955]"
        >
          <span>DOSSIER // 2026</span>
          <span className="inline-block w-6 h-px bg-[#5A5955]" />
          <span>SCROLL ↓</span>
        </div>
      </div>

      {/* Progressive darkening scrim as Section 2 curtain covers the Hero */}
      <div
        ref={scrimRef}
        aria-hidden="true"
        className="absolute inset-0 z-40 bg-[#090909] opacity-0 pointer-events-none"
      />
    </section>
  );
}
