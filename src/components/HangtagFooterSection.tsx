"use client";

import { useState, useRef, useEffect } from "react";
import {
  motion,
  LayoutGroup,
  useScroll,
  useVelocity,
  useMotionValue,
  useSpring,
  useReducedMotion,
} from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { STUDIO_CONTACT } from "@/data/showcase";

const TIMING_OPTIONS = [
  "EN < 15 DÍAS",
  "ESTE MES",
  "ARMANDO MARCA",
] as const;

type TimingOption = (typeof TIMING_OPTIONS)[number];

const UI_SPRING = { type: "spring" as const, stiffness: 380, damping: 28 };

export function HangtagFooterSection() {
  const [selectedTiming, setSelectedTiming] =
    useState<TimingOption>("ESTE MES");
  const [instagramHandle, setInstagramHandle] = useState("");
  const tagRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  // Scroll velocity + cursor horizontal displacement -> combined damped pendulum angle
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);

  const cursorSwing = useMotionValue(0);
  const combinedAngle = useMotionValue(0);

  const pendulumRotate = useSpring(combinedAngle, {
    stiffness: 115,
    damping: 11,
    mass: 1.15,
  });

  useEffect(() => {
    if (shouldReduceMotion) {
      combinedAngle.set(0);
      return;
    }

    const updateAngle = () => {
      const vel = scrollVelocity.get();
      // Clamp scroll-induced pendulum kick to ±5.5deg
      const scrollKick = Math.max(-5.5, Math.min(5.5, vel * 0.0032));
      combinedAngle.set(scrollKick + cursorSwing.get());
    };

    const unsubScroll = scrollVelocity.on("change", updateAngle);
    const unsubCursor = cursorSwing.on("change", updateAngle);

    return () => {
      unsubScroll();
      unsubCursor();
    };
  }, [shouldReduceMotion, scrollVelocity, cursorSwing, combinedAngle]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || e.pointerType !== "mouse" || !tagRef.current) {
      return;
    }
    const rect = tagRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    cursorSwing.set((0.5 - px) * 5.2);
  };

  const handlePointerLeave = () => {
    cursorSwing.set(0);
  };

  const buildWhatsAppUrl = () => {
    const cleanHandle = instagramHandle.trim();
    const brandPart = cleanHandle
      ? ` Nuestra marca en Instagram es ${
          cleanHandle.startsWith("@") ? cleanHandle : `@${cleanHandle}`
        }.`
      : "";
    const message = `Hola Drop Studio! Queremos lanzar nuestra próxima colección (${selectedTiming}).${brandPart} Me gustaría conocer cómo trabajamos.`;
    return `https://wa.me/${STUDIO_CONTACT.whatsappNumber}?text=${encodeURIComponent(
      message
    )}`;
  };

  return (
    <div className="bg-[#F5F4F0]">
      {/* ================= DIE-CUT PENDULUM HANGTAG SECTION ================= */}
      <section
        id="hangtag-cierre"
        aria-labelledby="hangtag-heading"
        className="relative pt-0 pb-28 md:pb-32 px-5 sm:px-6 overflow-hidden"
      >
        <div className="max-w-md mx-auto flex flex-col items-center relative">
          {/* Fine Vertical Hanging Cord anchored to top border of section, passing into the eyelet */}
          <div
            aria-hidden="true"
            className="w-[1.5px] h-20 sm:h-24 bg-[#090909]/75 relative z-20 -mb-5 pointer-events-none"
          />

          {/* Die-Cut Vertical Cardboard Hangtag swinging from eyelet pivot (50% 18px) */}
          <motion.div
            ref={tagRef}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            style={{
              rotateZ: shouldReduceMotion ? 0 : pendulumRotate,
              transformOrigin: "50% 18px",
            }}
            className="w-full bg-[#090909] text-white px-7 sm:px-10 pt-4 pb-8 sm:pb-10 relative border border-[#1C1C1C] shadow-[0_28px_60px_rgba(9,9,9,0.22)] will-change-transform"
          >
            {/* Realistic Metallic Circular Eyelet at exact pivot (top ~18px) */}
            <div className="flex flex-col items-center mb-7">
              <div
                aria-hidden="true"
                className="w-5 h-5 rounded-full border-2 border-[#A1A1AA] bg-[#F5F4F0] shadow-[inset_0_1px_2px_rgba(0,0,0,0.35),0_0_0_2px_#27272A] mb-5 relative z-10"
              />

              <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-white/55">
                ART. DROP-2026 // PARTNER
              </p>
            </div>

            {/* Subtle top divider */}
            <div
              aria-hidden="true"
              className="border-t border-[#1C1C1C] mb-7"
            />

            {/* Headline: Serif + Sans */}
            <h2 id="hangtag-heading" className="text-center mb-8">
              <span className="block font-serif italic text-xl sm:text-2xl text-white/75 mb-1">
                Agendá tu próximo lanzamiento
              </span>
              <span className="block font-sans font-extrabold text-2xl sm:text-[2rem] leading-[0.94] tracking-[-0.04em] uppercase text-white">
                ¿CUÁNDO SALE TU PRÓXIMA COLECCIÓN?
              </span>
            </h2>

            {/* 3 Tactile Timing Options with layoutId */}
            <LayoutGroup id="hangtag-timing-group">
              <div
                role="radiogroup"
                aria-label="Cuándo sale tu próxima colección"
                className="grid grid-cols-3 gap-1.5 mb-7"
              >
                {TIMING_OPTIONS.map((option) => {
                  const isActive = selectedTiming === option;
                  return (
                    <motion.button
                      key={option}
                      type="button"
                      role="radio"
                      aria-checked={isActive}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setSelectedTiming(option)}
                      className={`relative py-2.5 px-1.5 font-mono text-[10px] tracking-[0.06em] uppercase border transition-colors duration-150 cursor-pointer ${
                        isActive
                          ? "border-white text-[#090909]"
                          : "border-[#1C1C1C] text-white/70 hover:text-white hover:border-white/30"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="hangtag-timing"
                          transition={
                            shouldReduceMotion ? { duration: 0.1 } : UI_SPRING
                          }
                          className="absolute inset-0 bg-white"
                        />
                      )}
                      <span className="relative z-10 font-bold">{option}</span>
                    </motion.button>
                  );
                })}
              </div>
            </LayoutGroup>

            {/* Clean @instagram Input */}
            <div className="mb-8">
              <label
                htmlFor="brand-instagram"
                className="block font-mono text-[10px] tracking-[0.16em] uppercase text-white/50 mb-1.5"
              >
                TU MARCA EN INSTAGRAM
              </label>
              <input
                id="brand-instagram"
                type="text"
                value={instagramHandle}
                onChange={(e) => setInstagramHandle(e.target.value)}
                placeholder="@tumarca"
                autoComplete="off"
                className="w-full border-b border-white/30 bg-transparent py-3 font-mono text-sm text-white placeholder:text-white/40 focus:border-white focus:outline-none transition-colors duration-150"
              />
            </div>

            {/* Full-Width Solid White WhatsApp CTA */}
            <motion.a
              href={buildWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              whileTap={{ scale: 0.97 }}
              transition={UI_SPRING}
              className="w-full bg-white text-[#090909] font-mono font-bold text-xs sm:text-[13px] py-4 px-4 uppercase tracking-[0.08em] hover:bg-[#1D4ED8] hover:text-white transition-colors duration-200 flex items-center justify-center gap-2"
            >
              <span>HABLAR POR WHATSAPP DIRECTO</span>
              <ArrowUpRight className="w-4 h-4 stroke-[2]" aria-hidden="true" />
            </motion.a>

            {/* Bottom Hangtag Stamp */}
            <div className="mt-7 pt-5 border-t border-[#1C1C1C] flex items-center justify-between font-mono text-[9px] tracking-[0.16em] uppercase text-white/40">
              <span>0% COMISIÓN</span>
              <span>RESPUESTA EN EL DÍA</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ================= CLEAN EDITORIAL FOOTER ================= */}
      <footer className="border-t border-[#DCDAD3] bg-[#F5F4F0]">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="font-mono text-[10px] sm:text-[11px] tracking-[0.16em] uppercase text-[#5A5955] text-center sm:text-left">
            DROP STUDIO — UNA DIVISIÓN DE CLICK&amp;CRAFT · 2026
          </p>

          <div className="flex flex-wrap items-center justify-center gap-6 font-mono text-[11px] tracking-[0.12em] uppercase text-[#090909]">
            <a
              href={STUDIO_CONTACT.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#1D4ED8] transition-colors duration-150"
            >
              Instagram
            </a>
            <a
              href={`https://wa.me/${STUDIO_CONTACT.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#1D4ED8] transition-colors duration-150"
            >
              WhatsApp
            </a>
            <a
              href={`mailto:${STUDIO_CONTACT.email}`}
              className="hover:text-[#1D4ED8] transition-colors duration-150 lowercase"
            >
              {STUDIO_CONTACT.email}
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
