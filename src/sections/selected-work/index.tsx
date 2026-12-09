"use client";

import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, Sparkles } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import {
  ProjectShowcaseModal,
  type ProjectShowcasePayload,
} from "@/components/ui/ProjectShowcaseModal";
import type { SelectedWorkItem } from "@/lib/supabase/types";
import type { SelectedWorkProps } from "./types";

function toShowcasePayload(item: SelectedWorkItem): ProjectShowcasePayload {
  const fallbackDive = {
    badge: item.impact_metric || item.client_name || item.category,
    problem_vision: item.description,
    architecture_summary: `Designed and shipped ${item.title} (${item.year}) with modular frontend architecture and reliable backend persistence.`,
    tech_stack: [item.category.toUpperCase()],
    features: [item.description],
    my_role_takeaways: [
      `Owned end-to-end engineering and UI delivery for ${item.title}.`,
    ],
    github_url: item.case_study_url?.startsWith("http")
      ? item.case_study_url
      : undefined,
    live_url: "",
  };

  return {
    title: item.title,
    category: item.category,
    summary: item.description,
    deepDive: item.deep_dive ?? fallbackDive,
  };
}

export function SelectedWork({ items }: SelectedWorkProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [modalProject, setModalProject] =
    useState<ProjectShowcasePayload | null>(null);

  if (!items || items.length === 0) return null;

  const total = items.length;
  const activeItem = items[activeIndex];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % total);
  };

  const getRelativeOffset = (index: number) => {
    let diff = index - activeIndex;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  };

  return (
    <section
      id="work"
      className="relative overflow-hidden bg-[#060B19] py-24 sm:py-32 text-[#F5F5F0]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#A8C5FF]">
              02 — Selected Work
            </span>
            <h2 className="mt-3 font-serif text-4xl sm:text-6xl tracking-tight">
              Flagship <em className="italic text-[#A8C5FF]">case studies</em>
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous case study"
              className="rounded-full border border-[#A8C5FF]/25 p-3 text-[#F5F5F0] transition hover:border-[#1D5BFF] hover:bg-[#1D5BFF]"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next case study"
              className="rounded-full border border-[#A8C5FF]/25 p-3 text-[#F5F5F0] transition hover:border-[#1D5BFF] hover:bg-[#1D5BFF]"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 3D Perspective Horizontal Carousel */}
      <div
        className="relative mx-auto mt-14 h-[430px] sm:h-[480px] max-w-7xl px-4"
        style={{ perspective: "1400px" }}
      >
        <div className="relative flex h-full w-full items-center justify-center">
          {items.map((item, index) => {
            const offset = getRelativeOffset(index);
            const isCenter = offset === 0;
            const absOffset = Math.abs(offset);

            if (absOffset > 2) return null;

            return (
              <motion.article
                key={item.id}
                onClick={() => {
                  if (isCenter) {
                    setModalProject(toShowcasePayload(item));
                  } else {
                    setActiveIndex(index);
                  }
                }}
                animate={{
                  x: offset * 340,
                  scale: isCenter ? 1 : 0.84,
                  rotateY: offset * -22,
                  zIndex: 20 - absOffset * 5,
                  opacity: isCenter ? 1 : 0.45,
                }}
                transition={{ type: "spring", stiffness: 240, damping: 28 }}
                className={`absolute w-[90vw] max-w-[600px] cursor-pointer overflow-hidden rounded-[2rem] border p-6 sm:p-8 transition-colors ${
                  isCenter
                    ? "border-[#A8C5FF]/35 bg-[#0C1429] shadow-[0_32px_90px_rgba(29,91,255,0.26)] hover:border-[#1D5BFF]"
                    : "border-[#A8C5FF]/15 bg-[#0A1124]"
                }`}
                style={{ transformStyle: "preserve-3d" }}
              >
                {/* Interactive Architectural Preview Canvas */}
                <div className="relative mb-6 h-48 sm:h-56 w-full overflow-hidden rounded-2xl border border-white/10 bg-[#060B19]">
                  {item.preview_image_url ? (
                    <Image
                      src={item.preview_image_url}
                      alt={item.title}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col justify-between p-5">
                      <div className="flex items-center justify-between">
                        <span
                          className="rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-white"
                          style={{ backgroundColor: item.accent_color || "#1D5BFF" }}
                        >
                          {item.client_name || item.category}
                        </span>
                        <span className="font-mono text-xs text-[#A8C5FF]/70">
                          {item.year}
                        </span>
                      </div>

                      {/* Stylized Architecture Wireframe */}
                      <div className="grid grid-cols-3 gap-2.5 my-2">
                        <div className="col-span-2 rounded-xl border border-[#A8C5FF]/15 bg-[#0C1429] p-3">
                          <div className="h-2 w-20 rounded bg-[#A8C5FF]/30 mb-2" />
                          <div className="flex items-end gap-1 h-12">
                            {[45, 70, 55, 88, 65, 96].map((h, i) => (
                              <div
                                key={i}
                                className="flex-1 rounded-sm"
                                style={{
                                  height: `${h}%`,
                                  backgroundColor:
                                    i === 5
                                      ? item.accent_color || "#1D5BFF"
                                      : "rgba(168,197,255,0.22)",
                                }}
                              />
                            ))}
                          </div>
                        </div>
                        <div className="rounded-xl border border-[#A8C5FF]/15 bg-[#0C1429] p-3 flex flex-col justify-between">
                          <span className="font-mono text-[10px] text-[#A8C5FF]/60">
                            IMPACT
                          </span>
                          <span className="font-serif text-lg leading-tight text-[#F5F5F0]">
                            {item.impact_metric || "Production"}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Card Copy */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#A8C5FF]">
                    {item.category}
                  </span>
                  {item.impact_metric && (
                    <span className="font-mono text-[11px] text-[#F5F5F0]/60">
                      {item.impact_metric}
                    </span>
                  )}
                </div>

                <h3 className="mt-2 font-serif text-2xl sm:text-3xl text-[#F5F5F0]">
                  {item.title}
                </h3>

                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#F5F5F0]/70">
                  {item.description}
                </p>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setModalProject(toShowcasePayload(item));
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#1D5BFF] px-4 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-white transition hover:bg-[#3770FF]"
                    >
                      <Sparkles className="h-3 w-3" />
                      <span>3D Case Study</span>
                    </button>

                    <a
                      href={item.case_study_url || "#projects"}
                      target={
                        item.case_study_url?.startsWith("http")
                          ? "_blank"
                          : undefined
                      }
                      rel={
                        item.case_study_url?.startsWith("http")
                          ? "noopener noreferrer"
                          : undefined
                      }
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 font-mono text-xs font-semibold uppercase tracking-wider text-[#A8C5FF] transition hover:text-[#F5F5F0]"
                    >
                      <span>LIVE CASE STUDY</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>

                  <span className="font-mono text-xs text-[#F5F5F0]/40">
                    0{index + 1} / 0{total}
                  </span>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>

      {/* Active Case Study Dots */}
      <div className="mt-6 flex items-center justify-center gap-2">
        {items.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveIndex(idx)}
            aria-label={`Select ${item.title}`}
            className={`h-2 rounded-full transition-all ${
              idx === activeIndex
                ? "w-8 bg-[#1D5BFF]"
                : "w-2 bg-[#A8C5FF]/30 hover:bg-[#A8C5FF]/60"
            }`}
          />
        ))}
      </div>

      <p className="sr-only">Active project: {activeItem.title}</p>

      <ProjectShowcaseModal
        project={modalProject}
        onClose={() => setModalProject(null)}
      />
    </section>
  );
}
