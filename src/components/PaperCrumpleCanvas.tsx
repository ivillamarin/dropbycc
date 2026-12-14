"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

interface PaperCrumpleCanvasProps {
  /** Progress value 0..1 driven by GSAP ScrollTrigger (0 = flat sheet, 1 = fully crumpled ball) */
  crumpleProgressRef: React.MutableRefObject<number>;
  /** Reference to the flat DOM white sheet so the 3D plane matches its exact pixel dimensions */
  sheetRef: React.RefObject<HTMLDivElement | null>;
}

interface FoldPlane {
  cos: number;
  sin: number;
  offset: number;
  freq: number;
  amp: number;
  phase: number;
}

const FOLD_COUNT = 8;
const FOLD_SHARPNESS = 0.75;
const SEGMENTS = 64;

/** Deterministic pseudo-random generator for consistent angular paper creases */
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createFoldPlanes(): FoldPlane[] {
  const rand = mulberry32(202604);
  const planes: FoldPlane[] = [];
  for (let i = 0; i < FOLD_COUNT; i++) {
    const angle = (i / FOLD_COUNT) * Math.PI + (rand() - 0.5) * 0.45;
    planes.push({
      cos: Math.cos(angle),
      sin: Math.sin(angle),
      offset: (rand() - 0.5) * 1.3,
      freq: 2.1 + rand() * 2.4,
      amp: 0.16 + rand() * 0.16,
      phase: rand() * Math.PI * 2,
    });
  }
  return planes;
}

/** Draws a crisp high-DPI texture matching the White Editorial Sheet */
function paintEditorialSheetTexture(width = 1400, height = 962): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  // Pure white archival paper fill
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, width, height);

  // Subtle border frame
  ctx.strokeStyle = "#E8E6DF";
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, width - 4, height - 4);

  const padX = Math.round(width * 0.085);
  const padTop = Math.round(height * 0.105);

  // Top micro-tag in Stamp Red (#C81D11)
  ctx.fillStyle = "#C81D11";
  ctx.font = `700 ${Math.round(width * 0.0155)}px "Space Mono", monospace`;
  ctx.textBaseline = "top";
  ctx.fillText("[ 00 // EL ESPEJO DEL FUNDADOR ]", padX, padTop);

  // Editorial Headline (Serif italic + Bold Sans wrapped cleanly)
  const maxTextWidth = width - padX * 2;
  const lineH = Math.round(width * 0.049);
  let cursorY = padTop + Math.round(height * 0.095);

  const serifFont = `italic 400 ${Math.round(width * 0.041)}px "Instrument Serif", Georgia, serif`;
  const sansFont = `800 ${Math.round(width * 0.0365)}px "Plus Jakarta Sans", system-ui, sans-serif`;

  const segments: Array<{ text: string; font: string }> = [
    {
      text: "Pasás meses ajustando moldería, eligiendo telas y produciendo fotos de campaña. ",
      font: serifFont,
    },
    {
      text: "No subas tu colección a una plantilla genérica que tarda en abrir desde Instagram y te cobra comisión en cada venta.",
      font: sansFont,
    },
  ];

  // Word-by-word mixed font layout
  ctx.fillStyle = "#090909";
  let cursorX = padX;

  for (const seg of segments) {
    ctx.font = seg.font;
    const words = seg.text.split(" ");
    for (let i = 0; i < words.length; i++) {
      const word = words[i];
      if (!word) continue;
      const piece = word + " ";
      const w = ctx.measureText(piece).width;
      if (cursorX + w > padX + maxTextWidth && cursorX > padX) {
        cursorX = padX;
        cursorY += lineH;
      }
      ctx.fillText(piece, cursorX, cursorY);
      cursorX += w;
    }
  }

  // Bottom divider rule (#DCDAD3)
  const footerY = height - Math.round(height * 0.215);
  ctx.strokeStyle = "#DCDAD3";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX, footerY);
  ctx.lineTo(width - padX, footerY);
  ctx.stroke();

  // 3 Bottom Metrics in Ink Black
  const metrics = [
    { value: "< 0.8s en Mobile", sub: "Tráfico desde IG sin rebotes" },
    { value: "0% de Comisión", sub: "100% de la venta para tu marca" },
    { value: "Pre-Drop + Drop", sub: "Cuenta regresiva + tienda lista" },
  ];

  const colW = (width - padX * 2) / 3;
  metrics.forEach((m, idx) => {
    const mx = padX + idx * colW;
    ctx.fillStyle = "#090909";
    ctx.font = `700 ${Math.round(width * 0.02)}px "Space Mono", monospace`;
    ctx.fillText(m.value, mx, footerY + Math.round(height * 0.042));

    ctx.fillStyle = "#5A5955";
    ctx.font = `400 ${Math.round(width * 0.0135)}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillText(m.sub, mx, footerY + Math.round(height * 0.088));
  });

  return canvas;
}

export function PaperCrumpleCanvas({
  crumpleProgressRef,
  sheetRef,
}: PaperCrumpleCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const isMobile = /iPhone|iPad|Android/i.test(navigator.userAgent);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.25 : 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const fov = 36;
    const cameraZ = 6.2;
    const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 100);
    camera.position.set(0, 0, cameraZ);

    // Studio Directional Lighting to carve sharp shadows on paper folds
    const ambient = new THREE.AmbientLight(0xffffff, 0.85);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.45);
    keyLight.position.set(3.2, 4.5, 5.5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xdbe4ff, 0.55);
    rimLight.position.set(-4.0, -2.5, 3.0);
    scene.add(rimLight);

    // High-DPI Canvas 2D texture of the editorial sheet
    const textureCanvas = paintEditorialSheetTexture();
    const texture = new THREE.CanvasTexture(textureCanvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    texture.needsUpdate = true;

    // Repaint once fonts are guaranteed ready
    if (typeof document !== "undefined" && document.fonts) {
      document.fonts.ready.then(() => {
        const fresh = paintEditorialSheetTexture();
        const tCtx = textureCanvas.getContext("2d");
        if (tCtx) {
          tCtx.clearRect(0, 0, textureCanvas.width, textureCanvas.height);
          tCtx.drawImage(fresh, 0, 0);
          texture.needsUpdate = true;
        }
      });
    }

    const foldPlanes = createFoldPlanes();

    let geometry = new THREE.PlaneGeometry(3, 2, SEGMENTS, SEGMENTS);
    let basePositions = new Float32Array(
      (geometry.attributes.position as THREE.BufferAttribute).array
    );
    let planeW = 3;
    let planeH = 2;
    let visibleH = 4;

    const material = new THREE.MeshStandardMaterial({
      map: texture,
      roughness: 0.88,
      metalness: 0.02,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 1,
    });

    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    const resize = () => {
      const cw = container.clientWidth || window.innerWidth;
      const ch = container.clientHeight || window.innerHeight;
      renderer.setSize(cw, ch, false);
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";

      camera.aspect = cw / ch;
      camera.updateProjectionMatrix();

      visibleH = 2 * Math.tan(THREE.MathUtils.degToRad(fov / 2)) * cameraZ;
      const visibleW = visibleH * camera.aspect;

      // Match the DOM white sheet's exact pixel size at crumple = 0
      const sheetEl = sheetRef.current;
      if (sheetEl) {
        const sRect = sheetEl.getBoundingClientRect();
        planeW = Math.max(1.2, visibleW * (sRect.width / cw));
        planeH = Math.max(0.9, visibleH * (sRect.height / ch));
      } else {
        planeW = Math.min(visibleW * 0.72, 3.6);
        planeH = planeW * (11 / 16);
      }

      const nextGeo = new THREE.PlaneGeometry(planeW, planeH, SEGMENTS, SEGMENTS);
      geometry.dispose();
      geometry = nextGeo;
      mesh.geometry = geometry;
      basePositions = new Float32Array(
        (geometry.attributes.position as THREE.BufferAttribute).array
      );
      lastRendered = -1;
    };

    let lastRendered = -1;
    let rafId = 0;

    const deformMesh = (progress: number) => {
      // crumpleAmount finishes smoothly by progress = 0.85 so the paper ball rests still in place
      const settleT = Math.min(1, Math.max(0, progress / 0.85));
      const crumpleAmount = settleT * 0.92;
      const posAttr = geometry.attributes.position as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      const halfW = planeW * 0.5;
      const halfH = planeH * 0.5;
      const minDim = Math.min(planeW, planeH);

      // Smooth nonlinear onset so initial folding feels tactile & crisp
      const foldPower = Math.pow(crumpleAmount, 0.85);
      const radialCollapse = Math.pow(crumpleAmount, 1.12);

      for (let i = 0; i < arr.length; i += 3) {
        const bx = basePositions[i];
        const by = basePositions[i + 1];

        // Normalized coordinates [-1, 1]
        const nx = bx / halfW;
        const ny = by / halfH;
        const dist = Math.sqrt(nx * nx + ny * ny);
        const angle = Math.atan2(ny, nx);

        // 1. Accumulate 8 angular faceted fold planes (foldSharpness = 0.75)
        let ridgeZ = 0;
        let ridgeXY = 0;
        for (let f = 0; f < foldPlanes.length; f++) {
          const fp = foldPlanes[f];
          const proj = nx * fp.cos + ny * fp.sin + fp.offset;
          const wave = Math.sin(proj * fp.freq + fp.phase);
          // Sharp V-fold ridge crease
          const sharpFold =
            Math.sign(wave) * Math.pow(Math.abs(wave), 1 - FOLD_SHARPNESS * 0.55);
          ridgeZ += sharpFold * fp.amp;
          ridgeXY += Math.abs(sharpFold) * fp.amp * 0.35;
        }

        // 2. Radial inward collapse into a compact 3D paper ball
        const ballRadius = minDim * 0.36;
        const targetR = dist > 0.0001 ? ballRadius * (0.48 + 0.52 * Math.sin(dist * 1.45)) : 0;
        const pull = radialCollapse * 0.88;

        const targetX = Math.cos(angle) * targetR + Math.sin(ridgeZ * 3.1) * minDim * 0.08 * foldPower;
        const targetY = Math.sin(angle) * targetR + Math.cos(ridgeZ * 2.7) * minDim * 0.08 * foldPower;

        const x = bx * (1 - pull) + targetX * pull - nx * ridgeXY * minDim * 0.14 * foldPower;
        const y = by * (1 - pull) + targetY * pull - ny * ridgeXY * minDim * 0.14 * foldPower;

        // 3. Spherical depth + angular paper ridges along Z
        const domeZ = Math.cos(Math.min(dist, 1.35) * 1.15) * ballRadius * 0.92 * radialCollapse;
        const z = domeZ + ridgeZ * minDim * 0.44 * foldPower;

        arr[i] = x;
        arr[i + 1] = y;
        arr[i + 2] = z;
      }

      posAttr.needsUpdate = true;
      geometry.computeVertexNormals();

      // Scale compression (1 -> 0.44) & 3D rotation — settles into a resting paper ball and NEVER fades out
      const t = Math.min(1, Math.max(0, progress / 0.85));
      const scale = 1 - t * 0.56;
      mesh.scale.setScalar(scale);
      mesh.rotation.z = THREE.MathUtils.degToRad(26 * t);
      mesh.rotation.x = THREE.MathUtils.degToRad(18 * t);
      mesh.rotation.y = THREE.MathUtils.degToRad(-14 * t);
      mesh.position.y = 0;
      material.opacity = 1;
    };

    resize();
    window.addEventListener("resize", resize);

    const tick = () => {
      const target = crumpleProgressRef.current;
      // Render on-demand only when scroll progress changes
      if (Math.abs(target - lastRendered) > 0.0005) {
        deformMesh(target);
        renderer.render(scene, camera);
        lastRendered = target;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      geometry.dispose();
      material.dispose();
      texture.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [crumpleProgressRef, sheetRef]);

  if (webglFailed) {
    return null;
  }

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none"
    />
  );
}
