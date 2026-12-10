"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Award,
  BookOpen,
  Code2,
  Download,
  FileText,
  GraduationCap,
  Layers,
  Trophy,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import type { CodingStatsSnapshot, ProfileSettings } from "@/lib/supabase/types";

interface ResumeModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: ProfileSettings;
  codingStats: CodingStatsSnapshot;
}

export function ResumeModal({
  isOpen,
  onClose,
  profile,
  codingStats,
}: ResumeModalProps) {
  const [activeTab, setActiveTab] = useState<"structured" | "pdf">(
    "structured"
  );

  const resumeUrl =
    profile.resume_url?.trim() ||
    (profile.social_links?.resume &&
    profile.social_links.resume !== "#" &&
    !profile.social_links.resume.startsWith("#")
      ? profile.social_links.resume
      : "/resume/Prakash_Kumar_Resume.pdf");

  const email = profile.contact_email?.trim() || "prakash953449@gmail.com";

  useEffect(() => {
    if (!isOpen) return;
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
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Interactive Resume and Achievements"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#060B19]/85 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 300, damping: 28 }}
            className="relative z-10 flex w-full max-w-4xl max-h-[90vh] flex-col overflow-hidden rounded-[2rem] border border-[#A8C5FF]/25 bg-[#0C1429]/95 text-[#F5F5F0] shadow-[0_32px_110px_rgba(29,91,255,0.3)] backdrop-blur-2xl"
          >
            {/* Top Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#A8C5FF]/15 bg-[#060B19]/75 px-5 sm:px-8 py-4">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1D5BFF]/20 border border-[#1D5BFF]/40 text-[#A8C5FF]">
                  <FileText className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="font-serif text-2xl sm:text-3xl leading-none text-white">
                    {profile.full_name} — Resume
                  </h2>
                  <p className="mt-1 font-mono text-[11px] text-[#A8C5FF]/75">
                    B.Tech IT &apos;28 · Full-Stack AI Engineer · {email}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={resumeUrl}
                  download="Prakash_Kumar_Resume.pdf"
                  className="inline-flex items-center gap-2 rounded-full bg-[#1D5BFF] px-4 py-2 font-mono text-xs font-semibold text-white transition hover:bg-[#3770FF]"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download Resume PDF</span>
                </a>

                <a
                  href={resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#A8C5FF]/25 bg-[#0C1429] px-3.5 py-2 font-mono text-xs text-[#A8C5FF] transition hover:border-[#A8C5FF] hover:text-white"
                >
                  <span>Open Full PDF</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close resume modal"
                  className="rounded-full border border-[#A8C5FF]/25 p-2 text-[#A8C5FF] transition hover:border-[#1D5BFF] hover:bg-[#1D5BFF] hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Tab Switcher */}
            <div className="flex items-center gap-2 border-b border-[#A8C5FF]/10 bg-[#060B19]/40 px-5 sm:px-8 py-3">
              <button
                type="button"
                onClick={() => setActiveTab("structured")}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 font-mono text-xs transition ${
                  activeTab === "structured"
                    ? "bg-[#1D5BFF] text-white"
                    : "border border-[#A8C5FF]/20 text-[#A8C5FF]/80 hover:text-white"
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>Structured Resume &amp; Achievements</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("pdf")}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 font-mono text-xs transition ${
                  activeTab === "pdf"
                    ? "bg-[#1D5BFF] text-white"
                    : "border border-[#A8C5FF]/20 text-[#A8C5FF]/80 hover:text-white"
                }`}
              >
                <FileText className="h-3.5 w-3.5" />
                <span>PDF Preview</span>
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="overflow-y-auto p-5 sm:p-8 space-y-6">
              {activeTab === "pdf" ? (
                <div className="space-y-3">
                  <iframe
                    src={resumeUrl}
                    title={`${profile.full_name} Resume PDF`}
                    className="h-[62vh] w-full rounded-2xl border border-[#A8C5FF]/20 bg-white"
                  />
                  <p className="text-center font-mono text-[11px] text-[#A8C5FF]/70">
                    If your browser blocks inline PDF preview, use{" "}
                    <a
                      href={resumeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline text-white"
                    >
                      Open Full PDF ↗
                    </a>{" "}
                    or Download Resume PDF above.
                  </p>
                </div>
              ) : (
                <>
                  {/* Education & Identity */}
                  <div className="rounded-2xl border border-[#A8C5FF]/15 bg-[#060B19] p-5">
                    <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#38BDF8]">
                      <GraduationCap className="h-4 w-4" />
                      <span>Education &amp; Identity</span>
                    </div>
                    <h3 className="mt-2.5 font-serif text-2xl sm:text-3xl text-white">
                      {profile.full_name} — B.Tech Information Technology (IT &apos;28)
                    </h3>
                    <p className="mt-1 text-sm text-[#A8C5FF]/85">
                      Rajkiya Engineering College, Banda (2024–2028) · Full-Stack AI Engineer &amp; Competitive Programmer
                    </p>
                    <p className="mt-2 font-mono text-xs text-[#F5F5F0]/70">
                      Direct Contact: {email} · Madhubani, Bihar / Banda, Uttar Pradesh, India
                    </p>
                  </div>

                  {/* Competitive Programming & DSA Highlights */}
                  <div className="rounded-2xl border border-[#A8C5FF]/15 bg-[#060B19] p-5">
                    <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#A8C5FF]">
                      <Trophy className="h-4 w-4 text-[#1D5BFF]" />
                      <span>Competitive Programming &amp; DSA Highlights</span>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div className="rounded-xl border border-[#A8C5FF]/15 bg-[#0C1429] p-3.5">
                        <p className="font-mono text-[10px] uppercase text-[#A8C5FF]/75">
                          LeetCode (@{codingStats.leetcode_handle})
                        </p>
                        <p className="mt-1 font-serif text-3xl text-white">
                          {codingStats.leetcode_solved}+ Solved
                        </p>
                        <p className="mt-0.5 font-mono text-[11px] text-[#38BDF8]">
                          {codingStats.leetcode_rating}+ Peak · {codingStats.leetcode_streak}+ Day Streak · 2026 Badge
                        </p>
                      </div>

                      <div className="rounded-xl border border-[#A8C5FF]/15 bg-[#0C1429] p-3.5">
                        <p className="font-mono text-[10px] uppercase text-[#A8C5FF]/75">
                          Codeforces &amp; CodeChef (@{codingStats.codeforces_handle})
                        </p>
                        <p className="mt-1 font-serif text-3xl text-white">
                          {codingStats.codeforces_solved + codingStats.codechef_solved}+ Solved
                        </p>
                        <p className="mt-0.5 font-mono text-[11px] text-[#A8C5FF]">
                          CF {codingStats.codeforces_rating} ({codingStats.codeforces_rank}) · CC {codingStats.codechef_rating} ({codingStats.codechef_stars})
                        </p>
                      </div>

                      <div className="rounded-xl border border-[#A8C5FF]/15 bg-[#0C1429] p-3.5">
                        <p className="font-mono text-[10px] uppercase text-[#A8C5FF]/75">
                          Combined DSA &amp; GFG
                        </p>
                        <p className="mt-1 font-serif text-3xl text-white">
                          {codingStats.total_dsa_solved}+ Total
                        </p>
                        <p className="mt-0.5 font-mono text-[11px] text-[#A8C5FF]">
                          GFG (@{codingStats.gfg_handle}) · DP, Graphs, Trees, DSU
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Hackathon & National Achievements */}
                  <div className="rounded-2xl border border-[#A8C5FF]/15 bg-[#060B19] p-5">
                    <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#38BDF8]">
                      <Award className="h-4 w-4" />
                      <span>Hackathon &amp; National Achievements</span>
                    </div>

                    <ul className="mt-4 space-y-2.5 text-sm text-[#F5F5F0]/85">
                      <li className="flex items-start gap-2.5">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1D5BFF]" />
                        <span>
                          <strong className="text-white">SRCAS Hackathon 3.0 (Coimbatore):</strong> Top 100 National Finalist among 1,000+ teams for <em>HealthOS</em> (Team Fourier).
                        </span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1D5BFF]" />
                        <span>
                          <strong className="text-white">Hackfest 2.0 Finalist Build:</strong> Built <em>Future Self</em> collaboratively for intelligent personal &amp; engineering habit workflows.
                        </span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1D5BFF]" />
                        <span>
                          <strong className="text-white">Campus Technical Leadership (REC Banda):</strong> Technical Activities Coordinator at SDC (Dept. of IT), Virtual Labs Coordinator with IIT Kanpur, and Hackfest 3.0 Organizing Team.
                        </span>
                      </li>
                    </ul>
                  </div>

                  {/* Core Projects & Tech Stack */}
                  <div className="rounded-2xl border border-[#A8C5FF]/15 bg-[#060B19] p-5">
                    <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#A8C5FF]">
                      <Layers className="h-4 w-4 text-[#1D5BFF]" />
                      <span>Core Projects &amp; Tech Stack</span>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div className="rounded-xl border border-[#A8C5FF]/15 bg-[#0C1429] p-3.5">
                        <p className="font-serif text-xl text-white">CodeMedic</p>
                        <p className="mt-1 text-xs text-[#F5F5F0]/70">
                          AI DSA mentor diagnosing brute-force logic, O(N) complexity &amp; topic mastery.
                        </p>
                      </div>
                      <div className="rounded-xl border border-[#A8C5FF]/15 bg-[#0C1429] p-3.5">
                        <p className="font-serif text-xl text-white">HealthOS</p>
                        <p className="mt-1 text-xs text-[#F5F5F0]/70">
                          Emergency SOS, live ambulance, EHR &amp; ICU/ventilator/oxygen hospital telemetry.
                        </p>
                      </div>
                      <div className="rounded-xl border border-[#A8C5FF]/15 bg-[#0C1429] p-3.5">
                        <p className="font-serif text-xl text-white">Future Self</p>
                        <p className="mt-1 text-xs text-[#F5F5F0]/70">
                          Hackfest 2.0 collaborative goal-to-habit engineering workflow app.
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <Code2 className="h-3.5 w-3.5 text-[#1D5BFF] mr-1" />
                      {[
                        "Next.js",
                        "React",
                        "TypeScript",
                        "FastAPI",
                        "Python",
                        "C++",
                        "Supabase",
                        "PostgreSQL",
                        "Gemini API",
                      ].map((tech) => (
                        <span
                          key={tech}
                          className="rounded-full border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-[#A8C5FF]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
