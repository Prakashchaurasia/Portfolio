"use client";

import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  Activity,
  ArrowDownRight,
  Award,
  Code2,
  Cpu,
  FileText,
  Layers,
  Terminal,
} from "lucide-react";
import Image from "next/image";
import { useState, type MouseEvent } from "react";
import { MagneticButton } from "@/components/ui/MagneticButton";
import type { HeroProps } from "./types";

export function Hero({ profile, codingStats, onOpenResume }: HeroProps) {
  const [imgError, setImgError] = useState(false);
  const portraitSrc = profile.hero_portrait_url || "/images/prakash-hero.png";

  // Subtle mouse-tracking 3D tilt/parallax for the background marquee & reticle
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 110, damping: 24 });
  const smoothY = useSpring(mouseY, { stiffness: 110, damping: 24 });

  const marqueeParallaxX = useTransform(smoothX, [-0.5, 0.5], [-26, 26]);
  const marqueeParallaxY = useTransform(smoothY, [-0.5, 0.5], [-16, 16]);
  const marqueeRotateY = useTransform(smoothX, [-0.5, 0.5], [-3.5, 3.5]);
  const marqueeRotateX = useTransform(smoothY, [-0.5, 0.5], [2.5, -2.5]);

  const reticleX = useTransform(smoothX, [-0.5, 0.5], [14, -14]);
  const reticleY = useTransform(smoothY, [-0.5, 0.5], [10, -10]);

  const handlePointerMove = (event: MouseEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    mouseX.set((event.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((event.clientY - rect.top) / rect.height - 0.5);
  };

  const words = profile.hero_headline.split(" ");
  const splitPoint = Math.max(2, Math.ceil(words.length / 2));
  const firstLine = words.slice(0, splitPoint).join(" ");
  const secondLine = words.slice(splitPoint).join(" ");

  const marqueeCards = [
    {
      tag: "PORTFOLIO",
      title: `${profile.full_name} · IT '28`,
      metric: `${codingStats.total_dsa_solved}+ Total DSA Solved`,
      detail: "B.Tech IT · REC Banda · C++ & TypeScript",
      accent: "#1D5BFF",
      icon: Layers,
      bars: [42, 65, 58, 84, 72, 92, 86],
    },
    {
      tag: "CODEMEDIC · AI DSA MENTOR",
      title: "Algorithmic Diagnostics",
      metric: `${codingStats.leetcode_solved} Benchmarked`,
      detail: "Brute-force detection · Topic mastery · Gemini API",
      accent: "#3B82F6",
      icon: Terminal,
      bars: [50, 74, 62, 88, 79, 95, 90],
    },
    {
      tag: "HEALTHOS · TOP 100 FINALIST",
      title: "Emergency & ICU Telemetry",
      metric: "1,000+ Teams · Top 100",
      detail: "SOS Dispatch · Live Ambulance · EHR & Oxygen",
      accent: "#1D5BFF",
      icon: Activity,
      bars: [64, 70, 82, 76, 90, 88, 96],
    },
    {
      tag: `LEETCODE · ${codingStats.leetcode_solved}+ SOLVED`,
      title: `${codingStats.leetcode_rating}+ Rating · ${codingStats.leetcode_streak}d+ Streak`,
      metric: `${codingStats.leetcode_easy}E · ${codingStats.leetcode_medium}M · ${codingStats.leetcode_hard}H`,
      detail: `Handle: @${codingStats.leetcode_handle}`,
      accent: "#38BDF8",
      icon: Cpu,
      bars: [45, 58, 72, 80, 86, 94, 98],
    },
    {
      tag: "SRCAS HACKATHON 3.0",
      title: "Team Fourier · Coimbatore",
      metric: "National Finals",
      detail: "Built & demoed HealthOS with FastAPI + Supabase",
      accent: "#2563EB",
      icon: Award,
      bars: [55, 68, 74, 86, 82, 91, 95],
    },
    {
      tag: `CODEFORCES · ${codingStats.codeforces_rank.toUpperCase()}`,
      title: `${codingStats.codeforces_solved}+ Unique Solved`,
      metric: `Peak ${codingStats.codeforces_rating} · CodeChef ${codingStats.codechef_stars} · GFG ${codingStats.gfg_solved}+`,
      detail: `CF: @${codingStats.codeforces_handle} · CC: @${codingStats.codechef_handle}`,
      accent: "#1D5BFF",
      icon: Code2,
      bars: [48, 60, 70, 78, 84, 89, 93],
    },
  ];

  return (
    <section
      id="hero"
      onMouseMove={handlePointerMove}
      className="relative min-h-screen overflow-hidden bg-[#060B19] flex flex-col justify-end"
    >
      {/* Subtle Ambient Royal-Blue & Cyan Radial Glow + Grain */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute right-[10%] sm:right-[18%] top-[18%] h-[540px] w-[540px] rounded-full bg-[#1D5BFF]/28 blur-[140px]" />
        <div className="absolute right-[16%] top-[24%] h-[320px] w-[320px] rounded-full bg-[#38BDF8]/15 blur-[110px]" />
        <div className="absolute left-[15%] bottom-[15%] h-[360px] w-[360px] rounded-full bg-[#A8C5FF]/10 blur-[120px]" />
        <div className="editorial-grain absolute inset-0 opacity-40" />
      </div>

      {/* Continuous Horizontal Sliding Background Marquee with 3D Cursor Parallax (z-10) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[18%] sm:top-[20%] z-10 overflow-hidden py-4"
        style={{ perspective: "1200px" }}
      >
        <motion.div
          style={{
            x: marqueeParallaxX,
            y: marqueeParallaxY,
            rotateX: marqueeRotateX,
            rotateY: marqueeRotateY,
          }}
        >
          <motion.div
            animate={{ x: ["0%", "-50%"] }}
            transition={{ duration: 26, ease: "linear", repeat: Infinity }}
            className="flex w-max gap-5 sm:gap-6 will-change-transform"
          >
            {[...marqueeCards, ...marqueeCards].map((card, idx) => {
              const Icon = card.icon;
              return (
                <div
                  key={`${card.tag}-${idx}`}
                  className="w-[290px] sm:w-[340px] shrink-0 rounded-3xl border border-[#A8C5FF]/20 bg-[#0C1429]/75 p-5 backdrop-blur-xl shadow-[0_24px_60px_rgba(0,0,0,0.45)]"
                >
                  <div className="flex items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-wider text-[#A8C5FF]/80">
                    <span className="flex items-center gap-1.5 truncate">
                      <Icon className="h-3.5 w-3.5 shrink-0 text-[#1D5BFF]" />
                      <span className="truncate">{card.tag}</span>
                    </span>
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: card.accent }}
                    />
                  </div>

                  <div className="mt-3 flex items-baseline justify-between gap-2">
                    <p className="font-serif text-2xl text-[#F5F5F0] truncate">
                      {card.title}
                    </p>
                  </div>

                  <p className="mt-1 font-mono text-xs text-[#A8C5FF]">
                    {card.metric}
                  </p>

                  <div className="mt-4 flex items-end gap-1.5 h-14">
                    {card.bars.map((height, bIdx) => (
                      <div
                        key={bIdx}
                        className="flex-1 rounded-t bg-gradient-to-t from-[#1D5BFF]/65 to-[#A8C5FF]/85"
                        style={{ height: `${height}%` }}
                      />
                    ))}
                  </div>

                  <p className="mt-3 border-t border-[#A8C5FF]/10 pt-2.5 text-[11px] text-[#F5F5F0]/65 truncate">
                    {card.detail}
                  </p>
                </div>
              );
            })}
          </motion.div>
        </motion.div>

        {/* Left & Right Smooth Edge Fades */}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-24 sm:w-40 bg-gradient-to-r from-[#060B19] to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-24 sm:w-40 bg-gradient-to-l from-[#060B19] to-transparent" />
      </div>

      {/* Holographic Geometric Reticle & Telemetry HUD Behind Portrait Shoulders (z-[15]) */}
      <motion.div
        aria-hidden="true"
        style={{ x: reticleX, y: reticleY }}
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[15] mx-auto flex w-full max-w-7xl justify-center px-4 sm:px-6"
      >
        <div className="relative h-[78vh] sm:h-[82vh] lg:h-[85vh] w-[88vw] max-w-[540px] sm:max-w-[600px] lg:max-w-[640px] flex items-center justify-center">
          <motion.svg
            viewBox="0 0 420 420"
            animate={{ rotate: 360 }}
            transition={{ duration: 48, ease: "linear", repeat: Infinity }}
            className="w-[340px] sm:w-[440px] h-[340px] sm:h-[440px] -mt-20 opacity-40"
          >
            <defs>
              <linearGradient id="hudReticleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#1D5BFF" stopOpacity="0.8" />
                <stop offset="50%" stopColor="#38BDF8" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#A8C5FF" stopOpacity="0.15" />
              </linearGradient>
            </defs>
            <circle
              cx="210"
              cy="210"
              r="188"
              fill="none"
              stroke="url(#hudReticleGrad)"
              strokeWidth="1"
              strokeDasharray="6 10"
            />
            <circle
              cx="210"
              cy="210"
              r="146"
              fill="none"
              stroke="#38BDF8"
              strokeOpacity="0.28"
              strokeWidth="1"
              strokeDasharray="36 18"
            />
            <circle
              cx="210"
              cy="210"
              r="102"
              fill="none"
              stroke="#1D5BFF"
              strokeOpacity="0.35"
              strokeWidth="1"
            />
            <line x1="210" y1="8" x2="210" y2="34" stroke="#38BDF8" strokeOpacity="0.5" strokeWidth="1.5" />
            <line x1="210" y1="386" x2="210" y2="412" stroke="#38BDF8" strokeOpacity="0.5" strokeWidth="1.5" />
            <line x1="8" y1="210" x2="34" y2="210" stroke="#1D5BFF" strokeOpacity="0.5" strokeWidth="1.5" />
            <line x1="386" y1="210" x2="412" y2="210" stroke="#1D5BFF" strokeOpacity="0.5" strokeWidth="1.5" />
          </motion.svg>
        </div>
      </motion.div>

      {/* Bottom-Anchored Transparent Cutout Container with Visibly Rising Bottom-to-Top Entrance (z-20) */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 mx-auto flex w-full max-w-7xl justify-center px-4 sm:px-6">
        <div className="relative h-[78vh] sm:h-[82vh] lg:h-[85vh] w-[88vw] max-w-[540px] sm:max-w-[600px] lg:max-w-[640px] overflow-hidden">
          <motion.div
            initial={{ y: "100%", opacity: 0.2 }}
            animate={{ y: "0%", opacity: 1 }}
            transition={{ duration: 1.15, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="relative h-full w-full will-change-transform"
          >
            {!imgError ? (
              <Image
                src={portraitSrc}
                alt={profile.full_name}
                fill
                priority
                onError={() => setImgError(true)}
                className="object-contain object-bottom drop-shadow-[0_24px_60px_rgba(29,91,255,0.22)]"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <span className="font-serif text-8xl italic text-[#A8C5FF]">
                  {profile.monogram}
                </span>
              </div>
            )}
          </motion.div>
        </div>
      </div>

      {/* Bottom Gradient Fade for Crisp Text Contrast (z-[25]) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[25] h-72 sm:h-80 bg-gradient-to-t from-[#060B19] via-[#060B19]/80 to-transparent"
      />

      {/* Bottom Overlay: Editorial Headline (Bottom-Left) & Bold Nameplate (Bottom-Right) (z-30) */}
      <div className="pointer-events-none relative z-30 w-full px-6 pb-8 md:px-12 md:pb-12 pt-32">
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 md:flex-row md:items-end md:justify-between">
          {/* Bottom-Left Editorial Headline & CTA */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto max-w-xl"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-[#A8C5FF]/25 bg-[#0C1429]/85 px-4 py-1.5 text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.18em] text-[#A8C5FF] backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-[#1D5BFF] animate-pulse" />
              {profile.eyebrow_label}
            </span>

            <h1 className="mt-4 font-serif text-4xl sm:text-5xl lg:text-[4.1rem] leading-[0.98] tracking-tight text-[#F5F5F0]">
              {firstLine}
              {secondLine && (
                <>
                  <br />
                  <em className="italic text-[#A8C5FF]">{secondLine}</em>
                </>
              )}
            </h1>

            <div className="mt-6 flex flex-wrap items-center gap-4">
              <MagneticButton
                href="#work"
                className="group inline-flex items-center gap-3 rounded-full bg-[#1D5BFF] px-7 py-3.5 text-sm font-semibold text-[#F5F5F0] shadow-[0_14px_40px_rgba(29,91,255,0.45)] transition hover:bg-[#3770FF]"
              >
                <span>{profile.hero_cta_label}</span>
                <ArrowDownRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
              </MagneticButton>

              <button
                type="button"
                onClick={onOpenResume}
                className="inline-flex items-center gap-2 rounded-full border border-[#A8C5FF]/25 bg-[#060B19]/70 px-6 py-3.5 text-sm font-medium text-[#A8C5FF] backdrop-blur-md transition hover:border-[#A8C5FF] hover:text-[#F5F5F0]"
              >
                <FileText className="h-4 w-4" />
                <span>View Resume</span>
              </button>
            </div>
          </motion.div>

          {/* Bottom-Right Bold Geometric Sans Nameplate */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto flex flex-col items-start md:items-end text-left md:text-right shrink-0"
          >
            <div className="flex items-center gap-3.5">
              <span className="h-7 sm:h-9 w-1.5 rounded-full bg-[#1D5BFF] shadow-[0_0_16px_#1D5BFF] md:hidden" />
              <p className="font-sans text-2xl sm:text-3xl md:text-5xl lg:text-[3.5rem] font-extrabold uppercase tracking-[0.12em] leading-none text-white">
                {profile.full_name}
              </p>
              <span className="hidden md:inline-block h-10 w-1.5 rounded-full bg-[#1D5BFF] shadow-[0_0_18px_#1D5BFF]" />
            </div>
            <p className="mt-2.5 font-mono text-xs uppercase tracking-widest text-slate-400">
              DSA ENGINE · ONLINE · {codingStats.leetcode_rating}+ PEAK · {codingStats.leetcode_streak}+ DAYS
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
