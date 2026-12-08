"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Award } from "lucide-react";
import { useState } from "react";
import type { CertificationsProps } from "./types";

export function Certifications({ items }: CertificationsProps) {
  const [activeId, setActiveId] = useState<string>(items[0]?.id ?? "");

  if (!items || items.length === 0) return null;

  return (
    <section
      id="certifications"
      className="relative bg-[#060B19] py-24 sm:py-32 text-[#F5F5F0]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Left Large Stat Counter */}
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div>
              <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#A8C5FF]">
                06 — Milestones &amp; Recognitions
              </span>
              <div className="mt-6 flex items-baseline gap-4">
                <span className="font-serif text-7xl sm:text-8xl leading-none text-[#1D5BFF]">
                  {items.length}
                </span>
                <span className="font-serif text-3xl sm:text-4xl leading-tight text-[#F5F5F0]">
                  Milestones &amp; <em className="italic text-[#A8C5FF]">recognitions</em>
                </span>
              </div>
              <p className="mt-5 max-w-sm text-sm sm:text-base leading-relaxed text-[#F5F5F0]/70">
                National hackathon recognition, sustained competitive programming
                consistency, and technical club leadership at REC Banda.
              </p>
            </div>

            <div className="mt-10 hidden lg:inline-flex w-fit items-center gap-3 rounded-2xl border border-[#A8C5FF]/15 bg-[#0C1429] px-4 py-3 text-xs font-mono text-[#A8C5FF]">
              <Award className="h-4 w-4 text-[#1D5BFF]" />
              <span>Select any row to inspect credential details</span>
            </div>
          </div>

          {/* Right Indexed Interactive List */}
          <div className="lg:col-span-7 divide-y divide-[#A8C5FF]/15 border-y border-[#A8C5FF]/15">
            {items.map((cert, index) => {
              const isOpen = activeId === cert.id;
              const indexText =
                cert.index_label || String(index + 1).padStart(2, "0");

              return (
                <div key={cert.id} className="py-5 sm:py-6">
                  <button
                    type="button"
                    onClick={() => setActiveId(isOpen ? "" : cert.id)}
                    className="flex w-full items-start justify-between gap-4 text-left group"
                  >
                    <div className="flex items-baseline gap-4 sm:gap-6">
                      <span className="font-mono text-xs sm:text-sm text-[#1D5BFF] group-hover:text-[#A8C5FF]">
                        {indexText}
                      </span>
                      <div>
                        <h3 className="font-serif text-xl sm:text-2xl text-[#F5F5F0] transition-colors group-hover:text-[#A8C5FF]">
                          {cert.title}
                        </h3>
                        <p className="mt-1 text-xs sm:text-sm text-[#F5F5F0]/60">
                          {cert.issuer} · {cert.issued_year}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition ${
                        isOpen
                          ? "border-[#1D5BFF] bg-[#1D5BFF] text-white rotate-45"
                          : "border-[#A8C5FF]/25 text-[#A8C5FF] group-hover:border-[#A8C5FF]"
                      }`}
                    >
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden"
                      >
                        <div className="mt-4 ml-8 sm:ml-11 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#A8C5FF]/15 bg-[#0C1429] px-4 py-3.5">
                          <div className="font-mono text-xs text-[#A8C5FF]/85">
                            Credential ID:{" "}
                            <span className="text-[#F5F5F0]">
                              {cert.credential_id || "Verified"}
                            </span>
                          </div>
                          {cert.credential_url && cert.credential_url !== "#" && (
                            <a
                              href={cert.credential_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-[#A8C5FF] hover:text-white"
                            >
                              <span>Verify Credential</span>
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </a>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
