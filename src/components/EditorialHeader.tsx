"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

const NAV_LINKS = [
  { label: "UNIVERSOS", href: "#universos" },
  { label: "COMISIONES", href: "#comisiones" },
  { label: "PROCESO", href: "#proceso" },
];

export function EditorialHeader() {
  const [isOverDark, setIsOverDark] = useState(false);

  useEffect(() => {
    let ticking = false;

    const checkTheme = () => {
      const darkSections = document.querySelectorAll<HTMLElement>(
        '[data-nav-theme="dark"]'
      );
      const probeY = 32; // Vertical midpoint of h-16 (64px) navbar
      let overDark = false;

      darkSections.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY && rect.bottom >= probeY) {
          overDark = true;
        }
      });

      setIsOverDark(overDark);
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        requestAnimationFrame(checkTheme);
        ticking = true;
      }
    };

    checkTheme();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <header className="fixed top-0 inset-x-0 z-50 h-16 bg-transparent pointer-events-none">
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between pointer-events-auto">
        {/* Left: Editorial Wordmark */}
        <a
          href="#"
          className="flex items-baseline gap-2 group focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D4ED8]"
        >
          <span
            className={`font-sans font-extrabold text-sm sm:text-base tracking-[-0.04em] uppercase transition-colors duration-200 ${
              isOverDark ? "text-white" : "text-[#090909]"
            }`}
          >
            DROP STUDIO
          </span>
          <span
            className={`font-serif italic text-sm sm:text-[15px] transition-colors duration-200 ${
              isOverDark
                ? "text-white/65 group-hover:text-white"
                : "text-[#5A5955] group-hover:text-[#090909]"
            }`}
          >
            by Click&amp;Craft
          </span>
        </a>

        {/* Center: Clean Editorial Anchors (Desktop) */}
        <nav
          aria-label="Navegación principal"
          className="hidden md:flex items-center gap-8"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={`font-mono text-[11px] tracking-[0.16em] uppercase transition-colors duration-200 relative py-1 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-full after:h-[1px] after:scale-x-0 hover:after:scale-x-100 after:origin-left after:transition-transform after:duration-200 ${
                isOverDark
                  ? "text-white/70 hover:text-white after:bg-white"
                  : "text-[#5A5955] hover:text-[#090909] after:bg-[#090909]"
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Right: Adaptive Solid CTA */}
        <motion.a
          href="#hangtag-cierre"
          whileTap={{ scale: 0.97 }}
          transition={{ type: "spring", stiffness: 380, damping: 28 }}
          className={`inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 font-mono text-[11px] sm:text-xs tracking-[0.12em] uppercase transition-colors duration-200 ${
            isOverDark
              ? "bg-white text-[#090909] hover:bg-[#1D4ED8] hover:text-white"
              : "bg-[#090909] text-white hover:bg-[#1D4ED8]"
          }`}
        >
          <span>LANZAR DROP</span>
          <ArrowUpRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
        </motion.a>
      </div>
    </header>
  );
}
