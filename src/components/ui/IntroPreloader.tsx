"use client";

import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface IntroPreloaderProps {
  onComplete: () => void;
}

type Stage = 1 | 2 | 3 | 4 | 5 | 6;

const SOURCE_WORD = "PRAKASH KUMAR";
const TARGET_WORD = "Portfolio";
const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";

interface Particle {
  sx: number;
  sy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  tx: number;
  ty: number;
  size: number;
  baseAlpha: number;
  alpha: number;
  color: string;
  phase: number;
}

interface SampledPixel {
  nx: number;
  ny: number;
  lum: number;
  edge: number;
  isFaceZone: boolean;
  priority: number;
}

function getHeroDrawRect(
  viewportW: number,
  viewportH: number,
  imgAspect: number
) {
  const boxH =
    viewportW < 640
      ? viewportH * 0.78
      : viewportW < 1024
      ? viewportH * 0.82
      : viewportH * 0.85;
  const maxBoxW = viewportW < 640 ? 540 : viewportW < 1024 ? 600 : 640;
  const boxW = Math.min(viewportW * 0.88, maxBoxW);

  const drawH = Math.min(boxH, boxW / imgAspect);
  const drawW = drawH * imgAspect;
  const drawX = (viewportW - drawW) / 2;
  const drawY = viewportH - drawH;

  return { drawX, drawY, drawW, drawH };
}

function buildFallbackPixels(count: number): SampledPixel[] {
  const pixels: SampledPixel[] = [];
  for (let i = 0; i < count; i++) {
    const r = i / count;
    if (r < 0.42) {
      const theta = (r / 0.42) * Math.PI * 2 + (i % 7) * 0.13;
      const rad = 0.7 + ((i * 17) % 100) / 340;
      pixels.push({
        nx: 0.5 + Math.cos(theta) * 0.14 * rad,
        ny: 0.2 + Math.sin(theta) * 0.14 * rad,
        lum: 0.85,
        edge: 0.6,
        isFaceZone: true,
        priority: 1,
      });
    } else {
      const t = (r - 0.42) / 0.58;
      const arc = Math.PI + t * Math.PI;
      pixels.push({
        nx: 0.5 + Math.cos(arc) * 0.34,
        ny: 0.55 - Math.sin(arc) * 0.35,
        lum: 0.55,
        edge: 0.4,
        isFaceZone: false,
        priority: 0.5,
      });
    }
  }
  return pixels;
}

function samplePortraitPixels(
  img: HTMLImageElement,
  targetCount: number
): SampledPixel[] {
  const sampleW = 148;
  const aspect =
    img.naturalWidth > 0 && img.naturalHeight > 0
      ? img.naturalWidth / img.naturalHeight
      : 0.751;
  const sampleH = Math.max(120, Math.round(sampleW / aspect));

  const offscreen = document.createElement("canvas");
  offscreen.width = sampleW;
  offscreen.height = sampleH;
  const offCtx = offscreen.getContext("2d", { willReadFrequently: true });
  if (!offCtx) return buildFallbackPixels(targetCount);

  offCtx.drawImage(img, 0, 0, sampleW, sampleH);
  const { data } = offCtx.getImageData(0, 0, sampleW, sampleH);

  const lumGrid = new Float32Array(sampleW * sampleH);
  const alphaGrid = new Uint8Array(sampleW * sampleH);

  for (let i = 0; i < sampleW * sampleH; i++) {
    const o = i * 4;
    const a = data[o + 3];
    alphaGrid[i] = a;
    if (a > 40) {
      lumGrid[i] =
        (0.299 * data[o] + 0.587 * data[o + 1] + 0.114 * data[o + 2]) / 255;
    }
  }

  const candidates: SampledPixel[] = [];

  for (let y = 1; y < sampleH - 1; y++) {
    for (let x = 1; x < sampleW - 1; x++) {
      const idx = y * sampleW + x;
      if (alphaGrid[idx] <= 40) continue;

      const lum = lumGrid[idx];
      const gx = Math.abs(lumGrid[idx + 1] - lumGrid[idx - 1]);
      const gy = Math.abs(lumGrid[idx + sampleW] - lumGrid[idx - sampleW]);
      const edge = Math.min(1, (gx + gy) * 1.45);

      const ny = y / sampleH;
      const nx = x / sampleW;
      const isFaceZone = ny >= 0.04 && ny <= 0.36;

      // Boost facial details (eyes, brows, nose, jawline, hair) & shirt edge highlights
      let priority = 0;
      if (isFaceZone) {
        priority = 2.6 + edge * 3.8 + lum * 1.6;
      } else if (edge > 0.14 || lum > 0.42) {
        // Hands, bracelets, collar, shirt folds & outer silhouette
        priority = 1.4 + edge * 2.8 + lum * 0.9;
      } else {
        // Dark shirt body gets lighter sampling so face keeps crisp density
        priority = (x + y) % 3 === 0 ? 0.45 : 0.15;
      }

      candidates.push({ nx, ny, lum, edge, isFaceZone, priority });
    }
  }

  if (candidates.length === 0) {
    return buildFallbackPixels(targetCount);
  }

  // Deterministic stratified selection prioritizing high-detail facial & edge pixels
  candidates.sort((a, b) => b.priority - a.priority);
  const topPoolCount = Math.min(candidates.length, Math.floor(targetCount * 0.72));
  const selected = candidates.slice(0, topPoolCount);

  const remaining = candidates.slice(topPoolCount);
  const needed = Math.max(0, targetCount - selected.length);
  if (remaining.length > 0 && needed > 0) {
    const step = Math.max(1, Math.floor(remaining.length / needed));
    for (let i = 0; i < remaining.length && selected.length < targetCount; i += step) {
      selected.push(remaining[i]);
    }
  }

  return selected;
}

function colorForPixel(p: SampledPixel, idx: number): string {
  if (p.isFaceZone) {
    if (p.lum > 0.72 || p.edge > 0.28) return "#FFFFFF";
    if (p.lum > 0.45) return "#E2E8F0";
    if (p.edge > 0.15) return "#38BDF8";
    return "#94A3B8";
  }
  if (p.edge > 0.24) return idx % 2 === 0 ? "#E2E8F0" : "#38BDF8";
  if (p.lum > 0.48) return "#E2E8F0";
  return idx % 3 === 0 ? "#38BDF8" : "#1D5BFF";
}

export function IntroPreloader({ onComplete }: IntroPreloaderProps) {
  const [stage, setStage] = useState<Stage>(1);
  const [displayWord, setDisplayWord] = useState<string>(SOURCE_WORD);
  const [exiting, setExiting] = useState(false);

  const stageRef = useRef<Stage>(1);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const finish = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    try {
      sessionStorage.setItem("portfolio_intro_seen", "1");
    } catch {
      // Storage unavailable
    }
    setExiting(true);
    window.setTimeout(() => {
      onCompleteRef.current();
    }, 600);
  };

  // ~7.2s 5-Stage Timeline with Slow Convergence (3.4s-5.8s) + Hold Beat (5.8s-6.6s) + Cross-Fade (6.6s-7.2s)
  useEffect(() => {
    const timers: number[] = [];

    timers.push(
      window.setTimeout(() => {
        stageRef.current = 2;
        setStage(2);
      }, 900)
    );

    timers.push(
      window.setTimeout(() => {
        stageRef.current = 3;
        setStage(3);
      }, 1800)
    );

    timers.push(
      window.setTimeout(() => {
        stageRef.current = 4;
        setStage(4);
      }, 2700)
    );

    timers.push(
      window.setTimeout(() => {
        stageRef.current = 5;
        setStage(5);
      }, 3400)
    );

    // 5.8s - 6.6s: Clear Portrait Hold Beat (0.8s)
    timers.push(
      window.setTimeout(() => {
        stageRef.current = 6;
        setStage(6);
      }, 5800)
    );

    // 6.6s - 7.2s: Seamless Cross-Fade into Hero underneath
    timers.push(
      window.setTimeout(() => {
        finish();
      }, 6600)
    );

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  // Stage 3: Smooth character-by-character morph PRAKASH KUMAR -> PORTFOLIO
  useEffect(() => {
    if (stage !== 3) return;

    const totalSteps = 18;
    let step = 0;

    const interval = window.setInterval(() => {
      step += 1;
      const progress = step / totalSteps;
      const currentLen = Math.round(
        SOURCE_WORD.length + (TARGET_WORD.length - SOURCE_WORD.length) * progress
      );
      const lockedCount = Math.floor(progress * TARGET_WORD.length);

      const nextChars = Array.from({ length: currentLen }, (_, idx) => {
        if (idx < lockedCount && idx < TARGET_WORD.length) {
          return TARGET_WORD[idx];
        }
        if (step <= 2 && idx < SOURCE_WORD.length) {
          return SOURCE_WORD[idx];
        }
        return GLYPHS[(idx * 5 + step * 3) % GLYPHS.length];
      });

      setDisplayWord(nextChars.join(""));

      if (step >= totalSteps) {
        setDisplayWord(TARGET_WORD);
        window.clearInterval(interval);
      }
    }, 48);

    return () => window.clearInterval(interval);
  }, [stage]);

  // HTML5 <canvas> Particle System sampling pixels from /images/prakash-hero.png
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const targetCount = width < 640 ? 2500 : 3200;
    let imgAspect = 1087 / 1447;
    let particles: Particle[] = [];
    let convergeStartMs: number | null = null;

    const buildParticles = (sampled: SampledPixel[]) => {
      const rect = getHeroDrawRect(width, height, imgAspect);
      particles = sampled.map((sp, i) => {
        const sx = ((i * 97 + (i % 13) * 19) % 100) * (width / 100);
        const sy = ((i * 53 + (i % 11) * 29) % 100) * (height / 100);
        const tx = rect.drawX + sp.nx * rect.drawW;
        const ty = rect.drawY + sp.ny * rect.drawH;
        const baseAlpha = sp.isFaceZone
          ? Math.min(0.98, 0.42 + sp.lum * 0.45 + sp.edge * 0.3)
          : Math.min(0.85, 0.25 + sp.lum * 0.32 + sp.edge * 0.35);

        return {
          sx,
          sy,
          x: sx,
          y: sy,
          vx: (((i % 7) - 3) * 0.16) || 0.14,
          vy: -0.22 - (i % 5) * 0.08,
          tx,
          ty,
          size: sp.isFaceZone
            ? sp.edge > 0.25
              ? 1.75
              : 1.35
            : sp.edge > 0.25
            ? 1.9
            : 1.5,
          baseAlpha,
          alpha: 0.4,
          color: colorForPixel(sp, i),
          phase: (i % 60) * 0.1,
        };
      });
    };

    // Initialize immediately with fallback silhouette, then upgrade seamlessly when /images/prakash-hero.png decodes
    buildParticles(buildFallbackPixels(targetCount));

    let cancelled = false;
    const portraitImg = new window.Image();
    portraitImg.src = "/images/prakash-hero.png";
    portraitImg.onload = () => {
      if (cancelled) return;
      if (portraitImg.naturalWidth > 0 && portraitImg.naturalHeight > 0) {
        imgAspect = portraitImg.naturalWidth / portraitImg.naturalHeight;
      }
      const sampled = samplePortraitPixels(portraitImg, targetCount);
      buildParticles(sampled);
    };

    let rafId = 0;
    const render = (now: number) => {
      ctx.clearRect(0, 0, width, height);
      const currentStage = stageRef.current;

      if (currentStage >= 4) {
        if (currentStage >= 5 && convergeStartMs === null) {
          convergeStartMs = now;
          for (let i = 0; i < particles.length; i++) {
            particles[i].sx = particles[i].x;
            particles[i].sy = particles[i].y;
          }
        }

        const elapsedConverge =
          convergeStartMs !== null ? Math.max(0, now - convergeStartMs) : 0;
        // Slow damped 2.4s convergence curve (3.4s -> 5.8s)
        const rawT = Math.min(1, elapsedConverge / 2400);
        const easeOutCubic = 1 - Math.pow(1 - rawT, 3);
        const swirlFactor = (1 - rawT) * (1 - rawT);

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];

          if (currentStage === 4) {
            // Subtle starfield drift
            p.x += p.vx;
            p.y += p.vy;
            if (p.y < -10) p.y = height + 10;
            if (p.x < -10) p.x = width + 10;
            if (p.x > width + 10) p.x = -10;
            p.alpha = 0.45;
          } else if (currentStage === 5) {
            // Slow eased convergence with gentle decaying spiral
            const baseX = p.sx + (p.tx - p.sx) * easeOutCubic;
            const baseY = p.sy + (p.ty - p.sy) * easeOutCubic;
            const dx = p.tx - p.sx;
            const dy = p.ty - p.sy;
            const spiralX = -dy * 0.14 * swirlFactor;
            const spiralY = dx * 0.14 * swirlFactor;
            // Damped lerp (55% slower) for silky settling
            p.x += (baseX + spiralX - p.x) * 0.08;
            p.y += (baseY + spiralY - p.y) * 0.08;
            p.alpha += (p.baseAlpha - p.alpha) * 0.06;
          } else {
            // Stage 6 (5.8s - 6.6s): Clear Portrait Hold with subtle breathing glow
            p.x += (p.tx - p.x) * 0.12;
            p.y += (p.ty - p.y) * 0.12;
            const breathe = 0.92 + Math.sin(now * 0.004 + p.phase) * 0.08;
            p.alpha = p.baseAlpha * breathe;
          }

          ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <motion.div
      aria-label="Opening Portfolio Intro"
      initial={{ opacity: 1, scale: 1 }}
      animate={
        exiting ? { opacity: 0, scale: 1.02 } : { opacity: 1, scale: 1 }
      }
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#040711] overflow-hidden select-none"
    >
      {/* Stage 1 Radial Spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 50%, rgba(29,91,255,0.14) 0%, transparent 65%)",
        }}
      />

      {/* Ambient Royal Blue Backlight Behind Settled Dot Portrait */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: stage >= 5 ? 0.55 : 0 }}
        transition={{ duration: 1.2 }}
        className="pointer-events-none absolute left-1/2 top-[35%] h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-[#1D5BFF]/20 blur-[130px]"
      />

      {/* HTML5 Pixel-Sampled Portrait Particle Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
      />

      {/* Center Stage Typography & Motion Choreography */}
      <div className="relative z-10 flex flex-col items-center justify-center px-6 text-center">
        {/* Stage 1: Bouncing 12px Pulse Dot */}
        {stage === 1 && (
          <div className="relative flex items-center justify-center h-28">
            <motion.div
              initial={{ y: -150, scale: 0.7, opacity: 0 }}
              animate={{
                y: [-150, 0, -40, 0, -12, 0],
                scale: [0.7, 1.15, 0.95, 1.05, 1, 1],
                opacity: [0, 1, 1, 1, 1, 1],
              }}
              transition={{ duration: 0.85, ease: "easeOut" }}
              className="h-3 w-3 rounded-full bg-white shadow-[0_0_24px_rgba(255,255,255,0.95),0_0_48px_rgba(29,91,255,0.85)]"
            />
            <motion.span
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: [0.8, 2.8], opacity: [0.7, 0] }}
              transition={{
                duration: 0.85,
                delay: 0.32,
                repeat: Infinity,
                ease: "easeOut",
              }}
              className="absolute h-3 w-3 rounded-full border border-[#A8C5FF]"
            />
          </div>
        )}

        {/* Stages 2–6: Sweeping Bar Reveal, Character Morph, Subtitle, Fade Out During Portrait Hold */}
        {stage >= 2 && (
          <motion.div
            animate={{
              y: stage >= 4 ? 16 : 0,
              opacity: stage >= 5 ? 0 : 1,
            }}
            transition={{
              y: { duration: 0.75, ease: [0.16, 1, 0.3, 1] },
              opacity: { duration: 0.8, ease: "easeOut" },
            }}
            className="relative flex flex-col items-center"
          >
            <div className="relative inline-block overflow-hidden py-2 px-3">
              <motion.h1
                initial={{ clipPath: "inset(0 100% 0 0)" }}
                animate={{ clipPath: "inset(0 0% 0 0)" }}
                transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
                className={`leading-none whitespace-nowrap bg-gradient-to-b from-white via-slate-200 to-slate-500 bg-clip-text text-transparent transition-all duration-500 ${
                  stage === 2
                    ? "uppercase font-[family-name:var(--font-trade-winds)] text-3xl sm:text-5xl md:text-7xl tracking-wider"
                    : "normal-case font-[family-name:var(--font-great-vibes)] text-5xl sm:text-7xl md:text-8xl tracking-normal py-2"
                }`}
              >
                {stage === 2
                  ? SOURCE_WORD
                  : stage === 3
                  ? displayWord
                  : TARGET_WORD}
              </motion.h1>

              {stage === 2 && (
                <motion.div
                  initial={{ left: "-10%", opacity: 1 }}
                  animate={{ left: "110%", opacity: [1, 1, 0] }}
                  transition={{ duration: 0.78, ease: [0.22, 1, 0.36, 1] }}
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 bottom-0 w-3 -skew-x-12 bg-gradient-to-b from-white via-[#A8C5FF] to-white blur-[1px] shadow-[0_0_28px_rgba(255,255,255,0.9)]"
                />
              )}
            </div>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={
                stage >= 4 ? { opacity: 1, y: 14 } : { opacity: 0, y: 12 }
              }
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="mt-4 font-mono text-[11px] sm:text-xs uppercase tracking-[0.26em] text-[#A8C5FF]/85"
            >
              Full-Stack AI Engineer · Competitive Programmer
            </motion.p>
          </motion.div>
        )}
      </div>

      {/* Subtle Bottom-Right Skip Intro Button */}
      <button
        type="button"
        onClick={finish}
        className="absolute bottom-6 right-6 z-20 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-4 py-2 font-mono text-[11px] uppercase tracking-wider text-slate-300 backdrop-blur-md transition hover:border-[#1D5BFF] hover:text-white"
      >
        <span>Skip Intro</span>
        <ArrowUpRight className="h-3.5 w-3.5" />
      </button>
    </motion.div>
  );
}
