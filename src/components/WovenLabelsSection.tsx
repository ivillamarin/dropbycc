"use client";

import { useState, useRef, useEffect } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useReducedMotion,
} from "framer-motion";
import { ArrowUpRight, ChevronLeft, ChevronRight, RotateCw } from "lucide-react";
import { BRAND_ARCHETYPES, type BrandArchetype } from "@/data/showcase";

const RAIL_SPRING = { type: "spring" as const, stiffness: 280, damping: 28 };
const TILT_SPRING = { stiffness: 300, damping: 26 };
const FLIP_SPRING = { type: "spring" as const, stiffness: 300, damping: 26 };

interface SlotVisual {
  xDesktop: number;
  xTablet: number;
  xMobile: number;
  scaleDesktop: number;
  scaleMobile: number;
  opacity: number;
  zIndex: number;
  yOffset: number;
}

/**
 * 4-slot perspective advancing rail (right-to-left into Slot 1 Protagonist):
 * - Slot 0: Left edge, receding slightly (scale 0.90, opacity 0.75, z 10)
 * - Slot 1: Protagonist foreground (scale 1.18, opacity 1, z 30)
 * - Slot 2: Medium depth (scale 0.88, opacity 0.90, z 20)
 * - Slot 3: Far right background (scale 0.70, opacity 0.68, z 12)
 */
const PERSPECTIVE_SLOTS: SlotVisual[] = [
  {
    xDesktop: -400,
    xTablet: -285,
    xMobile: -265,
    scaleDesktop: 0.9,
    scaleMobile: 0.84,
    opacity: 0.75,
    zIndex: 10,
    yOffset: 10,
  },
  {
    xDesktop: -105,
    xTablet: -35,
    xMobile: 0,
    scaleDesktop: 1.18,
    scaleMobile: 1.04,
    opacity: 1,
    zIndex: 30,
    yOffset: 0,
  },
  {
    xDesktop: 215,
    xTablet: 210,
    xMobile: 255,
    scaleDesktop: 0.88,
    scaleMobile: 0.84,
    opacity: 0.9,
    zIndex: 20,
    yOffset: 12,
  },
  {
    xDesktop: 445,
    xTablet: 390,
    xMobile: 410,
    scaleDesktop: 0.7,
    scaleMobile: 0.68,
    opacity: 0.68,
    zIndex: 12,
    yOffset: 26,
  },
];

function CareSymbols({ isDark }: { isDark: boolean }) {
  const stroke = isDark ? "#FFFFFF" : "#090909";
  return (
    <div
      className="flex items-center gap-3 opacity-80"
      aria-label="Íconos de cuidado técnico"
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <rect
          x="2"
          y="2"
          width="12"
          height="12"
          stroke={stroke}
          strokeWidth="1.2"
        />
        <line x1="2" y1="2" x2="14" y2="14" stroke={stroke} strokeWidth="1.2" />
        <line x1="14" y1="2" x2="2" y2="14" stroke={stroke} strokeWidth="1.2" />
      </svg>
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <circle cx="8" cy="8" r="6" stroke={stroke} strokeWidth="1.2" />
        <circle cx="8" cy="8" r="1.8" fill={stroke} />
      </svg>
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path d="M8 2.2L14 13.5H2L8 2.2Z" stroke={stroke} strokeWidth="1.2" />
      </svg>
    </div>
  );
}

interface RackLabelCardProps {
  brand: BrandArchetype;
  slotIndex: number;
  viewportMode: "desktop" | "tablet" | "mobile";
  isFlipped: boolean;
  onCardClick: () => void;
}

function RackLabelCard({
  brand,
  slotIndex,
  viewportMode,
  isFlipped,
  onCardClick,
}: RackLabelCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);

  const tiltX = useSpring(rawRotateX, TILT_SPRING);
  const tiltY = useSpring(rawRotateY, TILT_SPRING);

  const slot = PERSPECTIVE_SLOTS[slotIndex];
  const isProtagonist = slotIndex === 1;
  const isDark = brand.theme === "dark";

  const xPos =
    viewportMode === "desktop"
      ? slot.xDesktop
      : viewportMode === "tablet"
      ? slot.xTablet
      : slot.xMobile;

  const scaleVal =
    viewportMode === "mobile" ? slot.scaleMobile : slot.scaleDesktop;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || e.pointerType !== "mouse" || !cardRef.current) {
      return;
    }
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    // Reactive 3D hover tilt: rotateX ±10deg, rotateY ±15deg
    rawRotateX.set((0.5 - py) * 20);
    rawRotateY.set((px - 0.5) * 30);
  };

  const handlePointerLeave = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onCardClick();
    }
  };

  return (
    <motion.div
      animate={{
        x: xPos,
        y: slot.yOffset,
        scale: scaleVal,
        opacity: slot.opacity,
      }}
      transition={shouldReduceMotion ? { duration: 0.15 } : RAIL_SPRING}
      style={{
        zIndex: slot.zIndex,
        transform: "translate3d(0,0,0)",
      }}
      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[250px] sm:w-[262px] h-[365px] sm:h-[380px] perspective-1000 will-change-transform"
    >
      {/* Subtle studio shadow underneath the Protagonist Label */}
      {isProtagonist && (
        <div
          aria-hidden="true"
          className="absolute -bottom-9 left-1/2 -translate-x-1/2 w-[82%] h-7 rounded-full blur-xl pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(255,255,255,0.14) 0%, rgba(0,0,0,0.8) 55%, rgba(0,0,0,0) 80%)",
          }}
        />
      )}

      {/* Outer 3D Cursor Tilt Layer */}
      <motion.div
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onClick={onCardClick}
        onKeyDown={handleKeyDown}
        role="button"
        tabIndex={0}
        aria-pressed={isFlipped}
        aria-label={`${brand.name} — ${brand.category}. ${
          isProtagonist
            ? "Tocá para dar vuelta la etiqueta y ver demo."
            : "Tocá para traer esta etiqueta al frente."
        }`}
        style={{
          rotateX: shouldReduceMotion ? 0 : tiltX,
          rotateY: shouldReduceMotion ? 0 : tiltY,
          transformStyle: "preserve-3d",
        }}
        whileTap={{ scale: 0.97 }}
        className="relative w-full h-full cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
      >
        {/* Inner 3D Flip Layer (rotateY: 0 <-> 180deg) */}
        <motion.div
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={shouldReduceMotion ? { duration: 0.15 } : FLIP_SPRING}
          className="relative w-full h-full preserve-3d"
        >
          {/* ================= FRONT OF WOVEN LABEL ================= */}
          <div
            className={`absolute inset-0 backface-hidden flex flex-col justify-between border overflow-hidden ${
              isDark
                ? "woven-fabric-dark text-white border-white/20 shadow-[0_24px_60px_rgba(0,0,0,0.65)]"
                : "woven-fabric-light text-[#090909] border-[#DCDAD3] shadow-[0_24px_60px_rgba(0,0,0,0.55)]"
            }`}
          >
            {/* Brand Signature Chromatic Selvedge Bar */}
            <div
              aria-hidden="true"
              style={{ backgroundColor: brand.threadColor }}
              className={`w-full shrink-0 transition-all duration-300 ${
                isProtagonist ? "h-[4px]" : "h-[3px]"
              }`}
            />

            {/* Top Sewn Fold Hem */}
            <div
              className={`px-4 py-3 border-b border-dashed flex items-center justify-between ${
                isDark ? "border-white/25" : "border-[#090909]/25"
              }`}
            >
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: brand.threadColor }}
                  className="w-4 h-[2.5px] inline-block"
                />
                <span className="font-mono text-[10px] tracking-[0.16em] uppercase opacity-80">
                  {brand.sizeTag}
                </span>
              </div>
              <span
                aria-hidden="true"
                style={{ backgroundColor: brand.threadColor }}
                className="w-3.5 h-[2.5px] inline-block opacity-85"
              />
            </div>

            {/* Center Woven Brand Identity */}
            <div className="px-5 py-6 flex-1 flex flex-col justify-between relative">
              <span
                aria-hidden="true"
                style={{ borderColor: brand.threadColor }}
                className="absolute left-2.5 top-5 bottom-5 border-l border-dashed opacity-65 pointer-events-none"
              />

              <div className="flex items-center justify-between pl-2">
                <span className="font-mono text-[10px] tracking-[0.18em] uppercase opacity-60 tabular-nums">
                  {brand.index} // ARCHIVE
                </span>
                <RotateCw
                  className="w-3.5 h-3.5 opacity-50 stroke-[1.5]"
                  aria-hidden="true"
                />
              </div>

              <div className="my-auto py-3 pl-2">
                <h3 className="font-sans font-extrabold text-[1.45rem] leading-[0.94] tracking-[-0.04em] uppercase mb-2.5">
                  {brand.name}
                </h3>
                <p
                  className={`font-serif italic text-lg leading-snug ${
                    isDark ? "text-white/80" : "text-[#5A5955]"
                  }`}
                >
                  {brand.category}
                </p>
              </div>

              <div
                className={`pt-4 pl-2 border-t ${
                  isDark ? "border-white/15" : "border-[#DCDAD3]"
                }`}
              >
                <p
                  className={`font-mono text-[10px] leading-relaxed tracking-[0.06em] uppercase ${
                    isDark ? "text-white/70" : "text-[#5A5955]"
                  }`}
                >
                  {brand.features}
                </p>
              </div>
            </div>

            {/* Bottom Woven Edge */}
            <div
              className={`px-4 py-2.5 border-t border-dashed flex items-center justify-between font-mono text-[9px] tracking-[0.14em] uppercase ${
                isDark
                  ? "border-white/20 text-white/60"
                  : "border-[#090909]/20 text-[#5A5955]"
              }`}
            >
              <span>{isProtagonist ? "TOCAR PARA GIRAR" : "TRAER AL FRENTE"}</span>
              <span>{isProtagonist ? "↻ 180°" : "→"}</span>
            </div>
          </div>

          {/* ================= BACK OF WOVEN LABEL (CARE SPECS + LIVE DEMO) ================= */}
          <div
            style={{ transform: "rotateY(180deg)" }}
            className={`absolute inset-0 backface-hidden flex flex-col justify-between border overflow-hidden ${
              isDark
                ? "woven-fabric-dark text-white border-white/25 shadow-[0_24px_60px_rgba(0,0,0,0.7)]"
                : "woven-fabric-light text-[#090909] border-[#DCDAD3] shadow-[0_24px_60px_rgba(0,0,0,0.6)]"
            }`}
          >
            {/* Brand Signature Chromatic Selvedge Bar */}
            <div
              aria-hidden="true"
              style={{ backgroundColor: brand.threadColor }}
              className="h-[4px] w-full shrink-0"
            />

            {/* Top Sewn Fold Hem */}
            <div
              className={`px-4 py-3 border-b border-dashed flex items-center justify-between ${
                isDark ? "border-white/25" : "border-[#090909]/25"
              }`}
            >
              <span className="font-mono text-[10px] tracking-[0.16em] uppercase opacity-75">
                CARE &amp; SPECS // {brand.index}
              </span>
              <span
                aria-hidden="true"
                style={{ backgroundColor: brand.threadColor }}
                className="w-2.5 h-2.5 inline-block"
              />
            </div>

            {/* Care Symbols & Real Specs */}
            <div className="px-5 py-4 flex-1 flex flex-col justify-between">
              <div>
                <CareSymbols isDark={isDark} />
                <p
                  className={`font-mono text-[9px] tracking-[0.12em] uppercase mt-3 pb-3 border-b ${
                    isDark
                      ? "text-white/60 border-white/15"
                      : "text-[#5A5955] border-[#DCDAD3]"
                  }`}
                >
                  {brand.composition}
                </p>
              </div>

              <ul className="space-y-2 my-3">
                {brand.careSpecs.map((spec) => (
                  <li
                    key={spec}
                    className="font-mono text-[10px] tracking-[0.06em] uppercase flex items-start gap-2 leading-snug"
                  >
                    <span
                      style={{ backgroundColor: brand.threadColor }}
                      className="mt-1 w-1.5 h-1.5 shrink-0"
                    />
                    <span>{spec}</span>
                  </li>
                ))}
              </ul>

              {/* Full-width Demo CTA */}
              <motion.a
                href={brand.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                whileTap={{ scale: 0.97 }}
                className={`w-full py-3 px-3 font-mono text-[11px] font-bold tracking-[0.1em] uppercase flex items-center justify-center gap-1.5 transition-colors duration-200 ${
                  isDark
                    ? "bg-white text-[#090909] hover:bg-[#1D4ED8] hover:text-white"
                    : "bg-[#090909] text-white hover:bg-[#1D4ED8]"
                }`}
              >
                <span>ABRIR DEMO EN VIVO</span>
                <ArrowUpRight className="w-3.5 h-3.5 stroke-[2]" />
              </motion.a>
            </div>

            {/* Back footer */}
            <div
              className={`px-4 py-2 border-t border-dashed text-center font-mono text-[9px] tracking-[0.14em] uppercase ${
                isDark
                  ? "border-white/20 text-white/50"
                  : "border-[#090909]/20 text-[#5A5955]"
              }`}
            >
              TOCAR PARA VOLVER AL FRENTE
            </div>
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

export function WovenLabelsSection() {
  // activeOffset controls which brand sits in Slot 1 (Protagonist).
  // Initial activeOffset = 3 puts Brand 0 (01 // NEXO ARCHIVE) in Slot 1!
  const [activeOffset, setActiveOffset] = useState(3);
  const [flippedIds, setFlippedIds] = useState<Record<string, boolean>>({});
  const [viewportMode, setViewportMode] = useState<
    "desktop" | "tablet" | "mobile"
  >("desktop");

  const dragStartX = useRef<number | null>(null);
  const total = BRAND_ARCHETYPES.length;

  useEffect(() => {
    const updateViewport = () => {
      const w = window.innerWidth;
      if (w >= 1024) setViewportMode("desktop");
      else if (w >= 640) setViewportMode("tablet");
      else setViewportMode("mobile");
    };
    updateViewport();
    window.addEventListener("resize", updateViewport);
    return () => window.removeEventListener("resize", updateViewport);
  }, []);

  // Advance rail right-to-left (next brand enters Protagonist Slot 1)
  const advanceNext = () => {
    setActiveOffset((prev) => (prev + 1) % total);
  };

  // Retreat rail left-to-right (previous brand enters Protagonist Slot 1)
  const advancePrev = () => {
    setActiveOffset((prev) => (prev - 1 + total) % total);
  };

  const getSlotForBrand = (brandIndex: number) => {
    return (brandIndex - activeOffset + total) % total;
  };

  const protagonistBrandIndex = (activeOffset + 1) % total;
  const protagonistBrand = BRAND_ARCHETYPES[protagonistBrandIndex];

  const handleCardClick = (brandIndex: number, brandId: string) => {
    const slot = getSlotForBrand(brandIndex);
    if (slot === 1) {
      setFlippedIds((prev) => ({ ...prev, [brandId]: !prev[brandId] }));
    } else {
      // Bring clicked label directly into Protagonist Slot 1
      setActiveOffset((brandIndex - 1 + total) % total);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragStartX.current = e.clientX;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartX.current === null) return;
    const dx = e.clientX - dragStartX.current;
    dragStartX.current = null;

    if (Math.abs(dx) > 48) {
      if (dx < 0) advanceNext();
      else advancePrev();
    }
  };

  return (
    <section
      id="universos"
      data-nav-theme="dark"
      aria-labelledby="universos-heading"
      className="relative z-10 bg-[#090909] text-white pt-10 pb-24 md:pt-16 md:pb-32 overflow-x-clip"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-6">
        {/* Header on Ink Black (#090909) */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 md:mb-14">
          <div>
            <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#8E8E93] mb-3">
              [ ARCHIVO DE ARQUETIPOS // 4 UNIVERSOS ]
            </p>
            <h2
              id="universos-heading"
              className="font-sans font-extrabold text-[clamp(2.25rem,5.8vw,4.5rem)] leading-[0.88] tracking-[-0.04em] uppercase text-white"
            >
              CERO MOLDE ÚNICO.
            </h2>
          </div>

          <p className="font-serif italic text-base sm:text-lg text-[#8E8E93] max-w-sm md:text-right">
            Navegá el riel · Pasá el cursor para sentir la tela · Tocá una
            etiqueta para darla vuelta.
          </p>
        </div>
      </div>

      {/* 3D Perspective Rack Stage (Swipeable / Draggable) */}
      <div
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        className="relative w-full h-[460px] sm:h-[510px] md:h-[540px] touch-pan-y select-none"
      >
        {/* Architectural Metal Perchero Rail Line */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-[14%] h-px bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none"
        />

        {/* Subtle Studio Floor Spotlight under Protagonist */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-40 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 45% 75% at 45% 100%, rgba(255,255,255,0.06) 0%, rgba(9,9,9,0) 75%)",
          }}
        />

        {/* 4 Perspective Woven Labels */}
        {BRAND_ARCHETYPES.map((brand, idx) => (
          <RackLabelCard
            key={brand.id}
            brand={brand}
            slotIndex={getSlotForBrand(idx)}
            viewportMode={viewportMode}
            isFlipped={Boolean(flippedIds[brand.id])}
            onCardClick={() => handleCardClick(idx, brand.id)}
          />
        ))}
      </div>

      {/* Bottom Controls Bar: Circular < > Buttons + Active Brand Telemetry */}
      <div className="max-w-7xl mx-auto px-5 sm:px-6 mt-6 flex flex-col sm:flex-row items-center justify-between gap-6">
        {/* Active Protagonist Telemetry */}
        <div className="flex items-center gap-3 font-mono text-xs tracking-[0.14em] uppercase">
          <span
            aria-hidden="true"
            style={{ backgroundColor: protagonistBrand.threadColor }}
            className="w-2.5 h-2.5 inline-block"
          />
          <span className="text-white font-bold tabular-nums">
            {protagonistBrand.index} / 04
          </span>
          <span className="text-[#8E8E93]">—</span>
          <span className="text-white/90">{protagonistBrand.name}</span>
          <span className="hidden sm:inline text-[#8E8E93]">
            ({protagonistBrand.category})
          </span>
        </div>

        {/* Circular < > Navigation Controls */}
        <div className="flex items-center gap-3">
          <motion.button
            type="button"
            onClick={advancePrev}
            whileTap={{ scale: 0.97 }}
            aria-label="Etiqueta anterior"
            className="w-11 h-11 rounded-full border border-white/25 bg-[#090909] text-white hover:bg-white hover:text-[#090909] transition-colors duration-200 flex items-center justify-center cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5 stroke-[1.75]" />
          </motion.button>

          <motion.button
            type="button"
            onClick={advanceNext}
            whileTap={{ scale: 0.97 }}
            aria-label="Siguiente etiqueta"
            className="w-11 h-11 rounded-full border border-white bg-white text-[#090909] hover:bg-[#1D4ED8] hover:border-[#1D4ED8] hover:text-white transition-colors duration-200 flex items-center justify-center cursor-pointer"
          >
            <ChevronRight className="w-5 h-5 stroke-[1.75]" />
          </motion.button>
        </div>
      </div>
    </section>
  );
}
