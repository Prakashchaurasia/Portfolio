"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import type { StatsArchProps } from "./types";

export function StatsArch({
  stats,
  archHeadline,
  signatureText,
  codingStats,
}: StatsArchProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end end"],
  });

  // Expand the royal-blue arch portal cleanly as the user scrolls through the section
  const archScale = useTransform(scrollYProgress, [0.22, 0.72], [1, 2.75]);
  const archRadius = useTransform(scrollYProgress, [0.22, 0.68], [260, 0]);
  const metricsOpacity = useTransform(scrollYProgress, [0.15, 0.45], [1, 0]);
  const creamRevealOpacity = useTransform(scrollYProgress, [0.64, 0.92], [0, 1]);
  const portalContentOpacity = useTransform(
    scrollYProgress,
    [0.15, 0.62, 0.8],
    [1, 1, 0]
  );

  const topStats = stats.slice(0, 3).map((metric) => {
    const labelLower = metric.label.toLowerCase();
    if (labelLower.includes("leetcode")) {
      return {
        ...metric,
        value: `${codingStats.leetcode_solved}+`,
        sublabel: `${codingStats.leetcode_rating}+ Max Rating · ${codingStats.leetcode_streak}+ Day Streak`,
      };
    }
    if (labelLower.includes("total dsa") || labelLower.includes("dsa problems")) {
      return {
        ...metric,
        value: `${codingStats.total_dsa_solved}+`,
        sublabel: `LC ${codingStats.leetcode_solved} · CF ${codingStats.codeforces_solved} · CC ${codingStats.codechef_solved} · GFG ${codingStats.gfg_solved}`,
      };
    }
    return metric;
  });

  return (
    <section
      ref={containerRef}
      aria-label="Impact Metrics & Editorial Portal"
      className="relative h-[185vh] bg-[#060B19]"
    >
      <div className="sticky top-0 flex h-screen w-full items-center justify-center overflow-hidden px-4 sm:px-6">
        <div className="relative z-10 mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-8 lg:grid-cols-12">
          {/* Left Stat */}
          <motion.div
            style={{ opacity: metricsOpacity }}
            className="lg:col-span-3 flex flex-col items-center lg:items-start text-center lg:text-left"
          >
            {topStats[0] && (
              <div className="rounded-3xl border border-[#A8C5FF]/15 bg-[#0C1429]/70 p-6 backdrop-blur-md w-full max-w-xs">
                <p className="font-serif text-5xl sm:text-6xl text-[#F5F5F0]">
                  {topStats[0].value}
                </p>
                <p className="mt-2 text-sm font-semibold text-[#A8C5FF]">
                  {topStats[0].label}
                </p>
                <p className="mt-0.5 text-xs text-[#F5F5F0]/60">
                  {topStats[0].sublabel}
                </p>
              </div>
            )}

            {topStats[2] && (
              <div className="mt-5 rounded-3xl border border-[#A8C5FF]/15 bg-[#0C1429]/70 p-6 backdrop-blur-md w-full max-w-xs hidden lg:block">
                <p className="font-serif text-4xl sm:text-5xl text-[#F5F5F0]">
                  {topStats[2].value}
                </p>
                <p className="mt-2 text-sm font-semibold text-[#A8C5FF]">
                  {topStats[2].label}
                </p>
                <p className="mt-0.5 text-xs text-[#F5F5F0]/60">
                  {topStats[2].sublabel}
                </p>
              </div>
            )}
          </motion.div>

          {/* Center Scroll-Expanding Royal Blue Arch Portal */}
          <div className="lg:col-span-6 flex items-center justify-center">
            <motion.div
              style={{
                scale: archScale,
                borderTopLeftRadius: archRadius,
                borderTopRightRadius: archRadius,
              }}
              className="relative flex h-[430px] sm:h-[500px] w-full max-w-[380px] flex-col items-center justify-center overflow-hidden bg-[#1D5BFF] px-8 py-12 text-center shadow-[0_30px_120px_rgba(29,91,255,0.45)]"
            >
              <motion.div
                style={{ opacity: portalContentOpacity }}
                className="relative z-10 flex flex-col items-center"
              >
                <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#A8C5FF]">
                  Engineering Ethos
                </span>
                <h2 className="mt-4 font-serif text-4xl sm:text-5xl leading-[1.06] text-[#F5F5F0]">
                  {archHeadline}
                </h2>
                <p className="mt-8 font-script text-4xl sm:text-5xl text-[#F5F5F0]/90">
                  {signatureText}
                </p>
              </motion.div>

              {/* Cream Wash Revealed at Peak Zoom */}
              <motion.div
                style={{ opacity: creamRevealOpacity }}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[#F5F5F0]"
              />
            </motion.div>
          </div>

          {/* Right Stat */}
          <motion.div
            style={{ opacity: metricsOpacity }}
            className="lg:col-span-3 flex flex-col items-center lg:items-end text-center lg:text-right"
          >
            {topStats[1] && (
              <div className="rounded-3xl border border-[#A8C5FF]/15 bg-[#0C1429]/70 p-6 backdrop-blur-md w-full max-w-xs">
                <p className="font-serif text-5xl sm:text-6xl text-[#F5F5F0]">
                  {topStats[1].value}
                </p>
                <p className="mt-2 text-sm font-semibold text-[#A8C5FF]">
                  {topStats[1].label}
                </p>
                <p className="mt-0.5 text-xs text-[#F5F5F0]/60">
                  {topStats[1].sublabel}
                </p>
              </div>
            )}

            {topStats[2] && (
              <div className="mt-5 rounded-3xl border border-[#A8C5FF]/15 bg-[#0C1429]/70 p-6 backdrop-blur-md w-full max-w-xs lg:hidden">
                <p className="font-serif text-4xl text-[#F5F5F0]">
                  {topStats[2].value}
                </p>
                <p className="mt-2 text-sm font-semibold text-[#A8C5FF]">
                  {topStats[2].label}
                </p>
                <p className="mt-0.5 text-xs text-[#F5F5F0]/60">
                  {topStats[2].sublabel}
                </p>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
