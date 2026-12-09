"use client";

import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  ArrowUpRight,
  CheckCircle2,
  Cpu,
  Layers,
  Sparkles,
  Target,
  X,
} from "lucide-react";
import { useEffect, type MouseEvent } from "react";
import type { ProjectDeepDive } from "@/lib/supabase/types";

export interface ProjectShowcasePayload {
  title: string;
  category: string;
  summary: string;
  deepDive: ProjectDeepDive;
}

interface ProjectShowcaseModalProps {
  project: ProjectShowcasePayload | null;
  onClose: () => void;
}

export function ProjectShowcaseModal({
  project,
  onClose,
}: ProjectShowcaseModalProps) {
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const smoothX = useSpring(mouseX, { stiffness: 180, damping: 24 });
  const smoothY = useSpring(mouseY, { stiffness: 180, damping: 24 });

  const rotateY = useTransform(smoothX, [0, 1], [-2.8, 2.8]);
  const rotateX = useTransform(smoothY, [0, 1], [2.4, -2.4]);
  const sheenX = useTransform(smoothX, [0, 1], [0, 100]);
  const sheenY = useTransform(smoothY, [0, 1], [0, 100]);
  const sheenBackground = useMotionTemplate`radial-gradient(600px circle at ${sheenX}% ${sheenY}%, rgba(168, 197, 255, 0.12), transparent 60%)`;

  useEffect(() => {
    if (!project) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [project, onClose]);

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    mouseX.set((event.clientX - rect.left) / rect.width);
    mouseY.set((event.clientY - rect.top) / rect.height);
  };

  const handleMouseLeave = () => {
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  return (
    <AnimatePresence>
      {project && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={`${project.title} 3D Case Study`}
          style={{ perspective: "1400px" }}
        >
          {/* Blurred Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#060B19]/85 backdrop-blur-md"
          />

          {/* 3D Perspective Deep-Dive Card */}
          <motion.div
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            style={{
              rotateX,
              rotateY,
              transformStyle: "preserve-3d",
            }}
            initial={{
              opacity: 0,
              rotateX: 14,
              rotateY: -8,
              scale: 0.92,
              y: 36,
            }}
            animate={{
              opacity: 1,
              rotateX: 0,
              rotateY: 0,
              scale: 1,
              y: 0,
            }}
            exit={{
              opacity: 0,
              rotateX: 10,
              scale: 0.94,
              y: 24,
            }}
            transition={{ type: "spring", stiffness: 260, damping: 26 }}
            className="relative z-10 w-full max-w-4xl max-h-[88vh] overflow-y-auto rounded-[2rem] border border-[#A8C5FF]/25 bg-[#0C1429] p-6 sm:p-10 text-[#F5F5F0] shadow-[0_36px_120px_rgba(29,91,255,0.28)]"
          >
            {/* Mouse-Reactive Subtle 3D Card Sheen */}
            <motion.div
              aria-hidden="true"
              style={{ background: sheenBackground }}
              className="pointer-events-none absolute inset-0 rounded-[2rem]"
            />

            <div className="relative z-10 space-y-8">
              {/* 1. Header & Impact Badge */}
              <div className="flex flex-col gap-5 border-b border-[#A8C5FF]/15 pb-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="rounded-full border border-[#A8C5FF]/25 bg-[#060B19] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[#A8C5FF]">
                      {project.category}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1D5BFF]/20 border border-[#1D5BFF]/50 px-3.5 py-1 font-mono text-[10px] uppercase tracking-wider text-[#A8C5FF]">
                      <Sparkles className="h-3 w-3 text-[#38BDF8]" />
                      {project.deepDive.badge}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close project showcase"
                    className="rounded-full border border-[#A8C5FF]/25 bg-[#060B19] p-2 text-[#A8C5FF] transition hover:border-[#1D5BFF] hover:bg-[#1D5BFF] hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <h3 className="font-serif text-4xl sm:text-5xl leading-[1.05] text-[#F5F5F0]">
                      {project.title}
                    </h3>
                    <p className="mt-2.5 max-w-2xl text-sm sm:text-base text-[#F5F5F0]/75">
                      {project.summary}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    {project.deepDive.github_url && (
                      <a
                        href={project.deepDive.github_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-full border border-[#A8C5FF]/25 bg-[#060B19] px-4 py-2.5 font-mono text-xs uppercase tracking-wider text-[#F5F5F0] transition hover:border-[#1D5BFF]"
                      >
                        <span>GitHub Repo</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                    {project.deepDive.live_url &&
                      project.deepDive.live_url !== "#" && (
                        <a
                          href={project.deepDive.live_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 rounded-full bg-[#1D5BFF] px-5 py-2.5 font-mono text-xs uppercase tracking-wider text-white transition hover:bg-[#3770FF]"
                        >
                          <span>Live Demo</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      )}
                  </div>
                </div>
              </div>

              {/* 2. Problem & Vision + 3. System Architecture & Tech Stack */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="rounded-2xl border border-[#A8C5FF]/15 bg-[#060B19] p-5 sm:p-6">
                  <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#38BDF8]">
                    <Target className="h-3.5 w-3.5" />
                    <span>The Problem &amp; Vision</span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[#F5F5F0]/80">
                    {project.deepDive.problem_vision}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#A8C5FF]/15 bg-[#060B19] p-5 sm:p-6">
                  <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#A8C5FF]">
                    <Cpu className="h-3.5 w-3.5 text-[#1D5BFF]" />
                    <span>System Architecture &amp; Tech Stack</span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[#F5F5F0]/80">
                    {project.deepDive.architecture_summary}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {project.deepDive.tech_stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-[#A8C5FF]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* 4. Complete Feature Breakdown */}
              <div className="rounded-2xl border border-[#A8C5FF]/15 bg-[#060B19] p-5 sm:p-6">
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#A8C5FF]">
                    <Layers className="h-3.5 w-3.5 text-[#1D5BFF]" />
                    <span>Complete Feature Breakdown</span>
                  </div>
                  <span className="font-mono text-[11px] text-[#38BDF8]">
                    {project.deepDive.features.length} Capabilities
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {project.deepDive.features.map((feat, idx) => (
                    <div
                      key={feat}
                      className="flex items-start gap-3 rounded-xl border border-[#A8C5FF]/10 bg-[#0C1429]/80 px-3.5 py-2.5 text-xs sm:text-sm text-[#F5F5F0]/85"
                    >
                      <span className="font-mono text-[10px] text-[#1D5BFF] pt-0.5 shrink-0">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* 5. My Role & Engineering Takeaways */}
              <div className="rounded-2xl border border-[#1D5BFF]/30 bg-gradient-to-br from-[#1D5BFF]/10 to-[#060B19] p-5 sm:p-6">
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#A8C5FF]">
                  My Role &amp; Engineering Takeaways
                </p>
                <ul className="mt-4 space-y-2.5">
                  {project.deepDive.my_role_takeaways.map((takeaway) => (
                    <li
                      key={takeaway}
                      className="flex items-start gap-2.5 text-sm text-[#F5F5F0]/85"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#38BDF8]" />
                      <span>{takeaway}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
