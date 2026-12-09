"use client";

import { motion } from "framer-motion";
import { Activity, ArrowUpRight, ShieldAlert, Sparkles, Terminal } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import {
  ProjectShowcaseModal,
  type ProjectShowcasePayload,
} from "@/components/ui/ProjectShowcaseModal";
import type {
  CodingStatsSnapshot,
  FeaturedProjectItem,
} from "@/lib/supabase/types";
import type { FeaturedProjectsProps } from "./types";

const HEATMAP_SERVICES = ["Auth", "Ledger", "Edge", "Billing", "Worker"];
const HEATMAP_ENVS = ["Canary", "US-East", "EU-West", "AP-South", "Prod"];
const HEATMAP_SCORES = [
  [12, 18, 24, 15, 22],
  [35, 68, 42, 29, 54],
  [14, 21, 86, 48, 31],
  [26, 44, 38, 74, 62],
  [9, 16, 22, 19, 28],
];

function getHeatColor(score: number): string {
  if (score >= 70) return "#1D5BFF";
  if (score >= 45) return "#3B82F6";
  if (score >= 25) return "#1E3A8A";
  return "#0F1D3D";
}

function ReleaseRiskHeatmap() {
  const [selectedCell, setSelectedCell] = useState<{
    row: number;
    col: number;
  }>({ row: 2, col: 2 });

  const score = HEATMAP_SCORES[selectedCell.row][selectedCell.col];
  const service = HEATMAP_SERVICES[selectedCell.row];
  const env = HEATMAP_ENVS[selectedCell.col];

  return (
    <div className="rounded-2xl border border-[#A8C5FF]/15 bg-[#060B19] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#A8C5FF]/10">
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#A8C5FF]">
          <ShieldAlert className="h-3.5 w-3.5 text-[#1D5BFF]" />
          <span>Release Risk Heatmap</span>
        </div>
        <span className="rounded-full bg-[#1D5BFF]/20 px-2.5 py-0.5 font-mono text-[10px] text-[#A8C5FF]">
          {service} · {env} · Risk {score}/100
        </span>
      </div>

      <div className="mt-4 space-y-2">
        <div className="grid grid-cols-6 gap-1.5 text-[10px] font-mono text-[#A8C5FF]/60">
          <span />
          {HEATMAP_ENVS.map((label) => (
            <span key={label} className="text-center truncate">
              {label}
            </span>
          ))}
        </div>

        {HEATMAP_SERVICES.map((svc, rIdx) => (
          <div key={svc} className="grid grid-cols-6 gap-1.5 items-center">
            <span className="font-mono text-[10px] text-[#F5F5F0]/70 truncate">
              {svc}
            </span>
            {HEATMAP_SCORES[rIdx].map((cellScore, cIdx) => {
              const active =
                selectedCell.row === rIdx && selectedCell.col === cIdx;
              return (
                <button
                  key={`${rIdx}-${cIdx}`}
                  type="button"
                  onMouseEnter={() => setSelectedCell({ row: rIdx, col: cIdx })}
                  onClick={() => setSelectedCell({ row: rIdx, col: cIdx })}
                  title={`${svc} (${HEATMAP_ENVS[cIdx]}): Risk ${cellScore}`}
                  className={`h-8 rounded-lg font-mono text-[10px] transition-all ${
                    active
                      ? "ring-2 ring-[#F5F5F0] scale-[1.04] text-white font-semibold"
                      : "border border-white/10 text-[#A8C5FF]/80 hover:border-[#A8C5FF]/50"
                  }`}
                  style={{ backgroundColor: getHeatColor(cellScore) }}
                >
                  {cellScore}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between text-[11px] font-mono text-[#F5F5F0]/65">
        <span>Click or hover any cell to inspect blast radius</span>
        <span className="text-[#A8C5FF]">
          {score >= 70 ? "Hold canary" : score >= 45 ? "Verify E2E" : "Clear to ship"}
        </span>
      </div>
    </div>
  );
}

function TelemetryPreview() {
  const [unit, setUnit] = useState<"ICU" | "VENT" | "O2" | "SOS">("ICU");
  const units: Record<
    "ICU" | "VENT" | "O2" | "SOS",
    { primary: string; secondary: string; badge: string; bars: number[] }
  > = {
    ICU: {
      primary: "18 / 24 Beds",
      secondary: "94% Capacity Ready",
      badge: "AUDIT VERIFIED",
      bars: [64, 72, 68, 78, 84, 76, 88, 92],
    },
    VENT: {
      primary: "11 / 14 Active",
      secondary: "3 Standby Units",
      badge: "SYNC LIVE",
      bars: [52, 60, 66, 70, 62, 74, 79, 82],
    },
    O2: {
      primary: "98.4% Reserve",
      secondary: "14,200 L Tank Pressure",
      badge: "NOMINAL",
      bars: [90, 92, 94, 96, 95, 97, 98, 99],
    },
    SOS: {
      primary: "4m 12s ETA",
      secondary: "AMB-07 En Route · EHR Linked",
      badge: "DISPATCHED",
      bars: [88, 76, 84, 92, 86, 95, 90, 97],
    },
  };

  const current = units[unit];

  return (
    <div className="rounded-2xl border border-[#A8C5FF]/15 bg-[#060B19] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#A8C5FF]/10">
        <span className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#A8C5FF]">
          <Activity className="h-3.5 w-3.5 text-[#1D5BFF]" />
          HealthOS Hospital Telemetry
        </span>
        <div className="flex gap-1">
          {(["ICU", "VENT", "O2", "SOS"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setUnit(tab)}
              className={`rounded-md px-2 py-0.5 font-mono text-[10px] transition ${
                unit === tab
                  ? "bg-[#1D5BFF] text-white"
                  : "bg-[#0C1429] text-[#A8C5FF]/70 hover:text-white"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 flex items-end gap-2 h-24">
        {current.bars.map((val, idx) => (
          <div
            key={idx}
            className="flex-1 rounded-t-md bg-gradient-to-t from-[#1D5BFF]/70 to-[#A8C5FF]"
            style={{ height: `${val}%` }}
          />
        ))}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[#A8C5FF]/10 pt-3 font-mono text-xs">
        <div>
          <span className="text-[#A8C5FF]/60 block text-[10px]">
            RESOURCE STATUS
          </span>
          <span className="text-[#F5F5F0]">{current.primary}</span>
        </div>
        <div>
          <span className="text-[#A8C5FF]/60 block text-[10px]">
            {current.badge}
          </span>
          <span className="text-[#A8C5FF]">{current.secondary}</span>
        </div>
      </div>
    </div>
  );
}

function PipelinePreview({
  codingStats,
}: {
  codingStats: CodingStatsSnapshot;
}) {
  const [mode, setMode] = useState<"before" | "after">("before");
  const [showHint, setShowHint] = useState(false);

  const isOptimized = mode === "after";

  const beforeLines = [
    "vector<int> twoSum(vector<int>& nums, int target) {",
    "  for (int i = 0; i < nums.size(); i++) {",
    "    for (int j = i + 1; j < nums.size(); j++) { // ⚠ O(N²) Bottleneck",
    "      if (nums[i] + nums[j] == target) return {i, j};",
    "    }",
    "  }",
    "  return {};",
    "}",
  ];

  const afterLines = [
    "vector<int> twoSum(vector<int>& nums, int target) {",
    "  unordered_map<int, int> seen; // ✓ Single-Pass Hash Lookup",
    "  for (int i = 0; i < nums.size(); i++) {",
    "    int need = target - nums[i];",
    "    if (seen.count(need)) return {seen[need], i};",
    "    seen[nums[i]] = i;",
    "  }",
    "  return {};",
    "}",
  ];

  const lines = isOptimized ? afterLines : beforeLines;

  return (
    <div className="rounded-2xl border border-[#A8C5FF]/15 bg-[#060B19] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#A8C5FF]/10">
        <span className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#A8C5FF]">
          <Terminal className="h-3.5 w-3.5 text-[#1D5BFF]" />
          CodeMedic Complexity Sandbox
        </span>

        {/* Before vs After Toggle */}
        <div className="flex gap-1 rounded-lg bg-[#0C1429] p-1">
          <button
            type="button"
            onClick={() => setMode("before")}
            className={`rounded-md px-2.5 py-1 font-mono text-[10px] transition ${
              !isOptimized
                ? "bg-amber-500/20 text-amber-300 border border-amber-400/40"
                : "text-[#A8C5FF]/70 hover:text-white"
            }`}
          >
            Before: Brute Force O(N²)
          </button>
          <button
            type="button"
            onClick={() => setMode("after")}
            className={`rounded-md px-2.5 py-1 font-mono text-[10px] transition ${
              isOptimized
                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/40"
                : "text-[#A8C5FF]/70 hover:text-white"
            }`}
          >
            After: Optimized O(N)
          </button>
        </div>
      </div>

      {/* C++ Code Frame with Animated AI Diagnostic Scan Line */}
      <div className="relative mt-4 overflow-hidden rounded-xl border border-[#A8C5FF]/15 bg-[#030712] p-3.5 font-mono text-[11px] leading-relaxed">
        <motion.div
          key={mode}
          initial={{ top: "0%", opacity: 0.9 }}
          animate={{ top: ["0%", "100%"], opacity: [0.9, 0.9, 0] }}
          transition={{ duration: 0.95, ease: "easeInOut" }}
          className={`pointer-events-none absolute inset-x-0 h-0.5 z-10 ${
            isOptimized
              ? "bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_16px_#34D399]"
              : "bg-gradient-to-r from-transparent via-amber-400 to-transparent shadow-[0_0_16px_#FBBF24]"
          }`}
        />

        <div className="space-y-0.5 overflow-x-auto">
          {lines.map((line, idx) => {
            const isFlagged = !isOptimized && idx === 2;
            const isOptimalLine = isOptimized && (idx === 1 || idx === 4);
            return (
              <div
                key={idx}
                className={`flex gap-3 rounded px-1.5 py-0.5 whitespace-pre ${
                  isFlagged
                    ? "bg-amber-500/15 text-amber-200"
                    : isOptimalLine
                    ? "bg-emerald-500/12 text-emerald-200"
                    : "text-[#F5F5F0]/80"
                }`}
              >
                <span className="select-none text-[#A8C5FF]/35 w-4 text-right">
                  {idx + 1}
                </span>
                <span>{line}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Dynamic Time / Space Complexity Flip Badges */}
      <div className="mt-4 grid grid-cols-2 gap-2.5 font-mono text-xs">
        <div
          className={`rounded-xl border px-3 py-2 transition-colors ${
            isOptimized
              ? "border-emerald-400/35 bg-emerald-500/10 text-emerald-200"
              : "border-amber-400/35 bg-amber-500/10 text-amber-200"
          }`}
        >
          <span className="block text-[10px] opacity-80">TIME COMPLEXITY</span>
          <span className="font-semibold">
            {isOptimized ? "O(N) · Optimal Hash" : "O(N²) · Nested Loop"}
          </span>
        </div>
        <div
          className={`rounded-xl border px-3 py-2 transition-colors ${
            isOptimized
              ? "border-[#1D5BFF]/45 bg-[#1D5BFF]/15 text-[#A8C5FF]"
              : "border-amber-400/30 bg-amber-500/10 text-amber-200"
          }`}
        >
          <span className="block text-[10px] opacity-80">SPACE COMPLEXITY</span>
          <span className="font-semibold">
            {isOptimized ? "O(N) · Aux Map" : "O(1) · High CPU Cost"}
          </span>
        </div>
      </div>

      {/* Benchmark + On-Demand Hint Toggle */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#A8C5FF]/10 pt-3">
        <span className="font-mono text-[10px] text-[#F5F5F0]/60">
          {codingStats.leetcode_easy} Easy · {codingStats.leetcode_medium} Med ·{" "}
          {codingStats.leetcode_hard} Hard ({codingStats.leetcode_solved} Solved)
        </span>
        <button
          type="button"
          onClick={() => setShowHint((prev) => !prev)}
          className="rounded-full border border-[#A8C5FF]/25 bg-[#0C1429] px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-[#A8C5FF] hover:border-[#1D5BFF] hover:text-white"
        >
          {showHint ? "Hide AI Hint" : "On-Demand Hint"}
        </button>
      </div>

      {showHint && (
        <div className="mt-3 rounded-xl border border-[#1D5BFF]/40 bg-[#1D5BFF]/10 px-3 py-2 text-xs text-[#F5F5F0]/90">
          {isOptimized
            ? "Single-pass unordered_map reduces 10⁸ operations on N=10⁴ down to ~10⁴ constant-time lookups."
            : "Nested loop j = i + 1 triggers TLE above N = 10⁴. Index visited values in a hash map to eliminate the inner scan."}
        </div>
      )}
    </div>
  );
}

function toFeaturedShowcasePayload(
  project: FeaturedProjectItem
): ProjectShowcasePayload {
  const fallbackDive = {
    badge: project.tagline,
    problem_vision: project.problem_summary,
    architecture_summary: `Engineered using ${(project.tech_stack ?? []).join(", ")} with modular state management and scalable backend integrations.`,
    tech_stack: project.tech_stack ?? [],
    features: [project.problem_summary],
    my_role_takeaways: [
      `Architected and built ${project.title} end-to-end.`,
    ],
    github_url: project.github_url,
    live_url: project.live_url,
  };

  return {
    title: project.title,
    category: project.tagline || "Code Project",
    summary: project.problem_summary,
    deepDive: project.deep_dive ?? fallbackDive,
  };
}

export function FeaturedProjects({
  projects,
  codingStats,
}: FeaturedProjectsProps) {
  const [modalProject, setModalProject] =
    useState<ProjectShowcasePayload | null>(null);

  if (!projects || projects.length === 0) return null;

  return (
    <section
      id="projects"
      className="relative bg-[#060B19] py-24 sm:py-32 text-[#F5F5F0]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#A8C5FF]">
            03 — Code Projects
          </span>
          <h2 className="mt-3 font-serif text-4xl sm:text-6xl tracking-tight">
            Interactive systems <em className="italic text-[#A8C5FF]">under the hood</em>
          </h2>
          <p className="mt-3 text-sm text-[#A8C5FF]/70">
            Test the live sandboxes or click any project card to launch its full 3D architecture breakdown.
          </p>
        </div>

        <div className="mt-14 space-y-10">
          {projects.map((project, idx) => (
            <motion.article
              key={project.id}
              onClick={() => setModalProject(toFeaturedShowcasePayload(project))}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6, delay: idx * 0.06 }}
              className="grid cursor-pointer grid-cols-1 items-center gap-8 rounded-[2rem] border border-[#A8C5FF]/15 bg-[#0C1429]/90 p-6 sm:p-10 transition-colors hover:border-[#1D5BFF]/60 lg:grid-cols-12"
            >
              {/* Interactive UI Preview Panel */}
              <div
                className="lg:col-span-6"
                onClick={(e) => e.stopPropagation()}
              >
                {project.preview_type === "image" && project.preview_image_url ? (
                  <div className="relative h-64 w-full overflow-hidden rounded-2xl border border-[#A8C5FF]/15 bg-[#060B19]">
                    <Image
                      src={project.preview_image_url}
                      alt={project.title}
                      fill
                      className="object-cover"
                    />
                  </div>
                ) : project.preview_type === "telemetry" ? (
                  <TelemetryPreview />
                ) : project.preview_type === "pipeline" ? (
                  <PipelinePreview codingStats={codingStats} />
                ) : (
                  <ReleaseRiskHeatmap />
                )}
              </div>

              {/* Project Details */}
              <div className="lg:col-span-6 flex flex-col justify-between">
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#A8C5FF]">
                    {project.tagline}
                  </span>
                  <h3 className="mt-2 font-serif text-3xl sm:text-4xl text-[#F5F5F0]">
                    {project.title}
                  </h3>
                  <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#F5F5F0]/75">
                    {project.problem_summary}
                  </p>

                  {/* Uppercase Tech Stack Pills */}
                  <div className="mt-6 flex flex-wrap gap-2">
                    {(project.tech_stack ?? []).map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-[#A8C5FF]/20 bg-[#060B19] px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-[#A8C5FF]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                {/* GitHub / Live / 3D Modal Links */}
                <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-[#A8C5FF]/10 pt-6">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setModalProject(toFeaturedShowcasePayload(project));
                    }}
                    className="inline-flex items-center gap-2 rounded-full bg-[#1D5BFF] px-5 py-2 text-xs font-mono uppercase tracking-wider text-[#F5F5F0] transition hover:bg-[#3770FF]"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Explore 3D Breakdown</span>
                  </button>

                  {project.github_url && (
                    <a
                      href={project.github_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-2 rounded-full border border-[#A8C5FF]/25 px-4 py-2 text-xs font-mono uppercase tracking-wider text-[#F5F5F0] transition hover:border-[#1D5BFF] hover:bg-[#1D5BFF]/20"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                      >
                        <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12Z" />
                      </svg>
                      <span>Source Code</span>
                    </a>
                  )}
                  {project.live_url && (
                    <a
                      href={project.live_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-2 rounded-full border border-[#A8C5FF]/25 px-4 py-2 text-xs font-mono uppercase tracking-wider text-[#A8C5FF] transition hover:border-[#A8C5FF] hover:text-white"
                    >
                      <span>Live Deployment</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>

      <ProjectShowcaseModal
        project={modalProject}
        onClose={() => setModalProject(null)}
      />
    </section>
  );
}
