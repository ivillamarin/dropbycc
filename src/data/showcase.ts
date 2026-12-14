export interface BrandArchetype {
  id: string;
  index: string;
  code: string;
  name: string;
  category: string;
  features: string;
  sizeTag: string;
  theme: "dark" | "light";
  /** Hilo/puntada cromática característica de cada universo */
  threadColor: string;
  threadLabel: string;
  composition: string;
  careSpecs: string[];
  liveUrl: string;
}

/**
 * Reemplazá cada `liveUrl` con el link final desplegado en Vercel.
 */
export const BRAND_ARCHETYPES: BrandArchetype[] = [
  {
    id: "nexo-archive",
    index: "01",
    code: "01 // NEXO ARCHIVE",
    name: "NEXO ARCHIVE",
    category: "Streetwear & Outerwear 3D",
    features: "Perchero 3D · Hotspots · Lupa Macro",
    sizeTag: "SIZE: DROP // 26",
    theme: "dark",
    threadColor: "#1D4ED8",
    threadLabel: "COBALT STITCH",
    composition: "100% TECHNICAL SHELL · 0% TEMPLATES",
    careSpecs: [
      "NO USAR PLANTILLAS",
      "CARGA INSTANTÁNEA < 0.8S",
      "PERCHERO 3D + ZOOM MACRO",
      "MODO PRE-DROP + DROP ACTIVO",
    ],
    liveUrl: "https://nexoarchive.vercel.app/",
  },
  {
    id: "block94",
    index: "02",
    code: "02 // BLOCK94",
    name: "BLOCK94",
    category: "Streetwear Brutalista",
    features: "Lookbook a sangre · 15% Off Transf.",
    sizeTag: "SIZE: DROP // 26",
    theme: "light",
    threadColor: "#E23805",
    threadLabel: "SIGNAL ORANGE",
    composition: "480 GSM HEAVY COTTON · DIRECT DROP",
    careSpecs: [
      "NO USAR PLANTILLAS",
      "CARGA INSTANTÁNEA < 0.8S",
      "CHECKOUT TRANSF. 15% OFF",
      "MODO PRE-DROP + DROP ACTIVO",
    ],
    liveUrl: "https://block94-nu.vercel.app/",
  },
  {
    id: "alba-atelier",
    index: "03",
    code: "03 // ALBA ATELIER",
    name: "ALBA ATELIER",
    category: "Editorial Mujer & Lujo Silencioso",
    features: "Telón calado · Lookbook · Pase VIP",
    sizeTag: "SIZE: DROP // 26",
    theme: "dark",
    threadColor: "#D6CBB9",
    threadLabel: "SAND LINEN",
    composition: "PURE LINEN & SILK · CURATED CAPSULE",
    careSpecs: [
      "NO USAR PLANTILLAS",
      "CARGA INSTANTÁNEA < 0.8S",
      "ACCESO PRIVADO PASE VIP",
      "MODO PRE-DROP + DROP ACTIVO",
    ],
    liveUrl: "https://alba-nine-mauve.vercel.app/",
  },
  {
    id: "kineta-run-lab",
    index: "04",
    code: "04 // KINETA RUN LAB",
    name: "KINETA RUN LAB",
    category: "Deportiva & Performance",
    features: "Laboratorio textil · Dorsal Pre-Drop",
    sizeTag: "SIZE: DROP // 26",
    theme: "light",
    threadColor: "#A3E635",
    threadLabel: "VOLT LIME",
    composition: "AERO-KNIT MESH · ZERO FRICTION",
    careSpecs: [
      "NO USAR PLANTILLAS",
      "CARGA INSTANTÁNEA < 0.8S",
      "DORSAL INTERACTIVO PRE-DROP",
      "MODO PRE-DROP + DROP ACTIVO",
    ],
    liveUrl: "https://kineta-43fmt5we8-ivans-projects-fb771e99.vercel.app/",
  },
];

export const STUDIO_CONTACT = {
  /** Número de WhatsApp en formato internacional sin + ni espacios */
  whatsappNumber: "5492345662470",
  instagramUrl: "https://instagram.com/clickandcraft.ar",
  email: "hola@clickandcraft.com.ar",
} as const;
