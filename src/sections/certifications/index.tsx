"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, Award, BadgeCheck, ShieldCheck } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import type { CertificationItem } from "@/lib/supabase/types";
import type { CertificationsProps } from "./types";

function isImageUrl(url: string): boolean {
  return /\.(png|jpe?g|webp|gif|svg)(\?.*)?$/i.test(url);
}

export function Certifications({ items }: CertificationsProps) {
  const [selectedCert, setSelectedCert] = useState<CertificationItem | null>(
    null
  );

  if (!items || items.length === 0) return null;

  return (
    <section
      id="certifications"
      className="relative bg-[#060B19] py-24 sm:py-32 text-[#F5F5F0] border-t border-white/10"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Left Large Stat Counter */}
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div>
              <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#A8C5FF]">
                06 — Certifications &amp; Achievements
              </span>
              <div className="mt-6 flex items-baseline gap-4">
                <span className="font-serif text-7xl sm:text-8xl leading-none text-[#1D5BFF]">
                  {items.length}
                </span>
                <span className="font-serif text-3xl sm:text-4xl leading-tight text-[#F5F5F0]">
                  Verified{" "}
                  <em className="italic text-[#A8C5FF]">credentials</em>
                </span>
              </div>
              <p className="mt-5 max-w-sm text-sm sm:text-base leading-relaxed text-[#F5F5F0]/70">
                National hackathon recognitions, competitive programming
                milestones, and full-stack AI engineering credentials.
              </p>
            </div>

            <div className="mt-10 hidden lg:inline-flex w-fit items-center gap-3 rounded-2xl border border-white/10 bg-[#070B14] px-4 py-3 text-xs font-mono text-[#A8C5FF]">
              <Award className="h-4 w-4 text-[#1D5BFF]" />
              <span>Select any credential card to verify details</span>
            </div>
          </div>

          {/* Right Editorial Credential Cards */}
          <div className="lg:col-span-7 grid grid-cols-1 gap-4">
            {items.map((cert, index) => {
              const indexText =
                cert.index_label || String(index + 1).padStart(2, "0");
              const hasExternalUrl =
                Boolean(cert.credential_url) && cert.credential_url !== "#";

              return (
                <motion.article
                  key={cert.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.5, delay: index * 0.05 }}
                  className="group rounded-3xl border border-white/10 bg-[#070B14] p-6 sm:p-7 transition-colors hover:border-[#1D5BFF]/60"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-xs text-[#1D5BFF]">
                        {indexText}
                      </span>
                      <span className="rounded-full bg-[#1D5BFF]/15 border border-[#1D5BFF]/40 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-[#A8C5FF]">
                        {cert.issued_year}
                      </span>
                    </div>

                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-emerald-300">
                      <BadgeCheck className="h-3.5 w-3.5" />
                      Verified Credential
                    </span>
                  </div>

                  <h3 className="mt-4 font-serif text-2xl sm:text-3xl text-white transition-colors group-hover:text-[#A8C5FF]">
                    {cert.title}
                  </h3>

                  <p className="mt-1.5 text-sm text-[#F5F5F0]/70">
                    {cert.issuer}
                  </p>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                    <span className="font-mono text-xs text-[#A8C5FF]/75">
                      ID:{" "}
                      <span className="text-white">
                        {cert.credential_id || "Verified"}
                      </span>
                    </span>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setSelectedCert(cert)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#A8C5FF]/25 bg-[#0C1429] px-4 py-1.5 font-mono text-[11px] uppercase tracking-wider text-[#A8C5FF] transition hover:border-[#1D5BFF] hover:bg-[#1D5BFF] hover:text-white"
                      >
                        <span>View Credential / Certificate</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>

                      {hasExternalUrl && (
                        <a
                          href={cert.credential_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open external link for ${cert.title}`}
                          className="inline-flex items-center justify-center rounded-full border border-white/10 p-2 text-[#A8C5FF] transition hover:border-[#1D5BFF] hover:text-white"
                        >
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </div>

      {/* Credential Inspection Modal */}
      <Modal
        isOpen={Boolean(selectedCert)}
        onClose={() => setSelectedCert(null)}
        title={selectedCert?.title}
        subtitle={
          selectedCert
            ? `${selectedCert.issuer} · Issued ${selectedCert.issued_year}`
            : undefined
        }
        maxWidthClass="max-w-2xl"
      >
        {selectedCert && (
          <div className="space-y-5">
            {selectedCert.credential_url &&
              isImageUrl(selectedCert.credential_url) && (
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#060B19]">
                  <Image
                    src={selectedCert.credential_url}
                    alt={selectedCert.title}
                    fill
                    className="object-contain"
                  />
                </div>
              )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 rounded-2xl border border-[#A8C5FF]/15 bg-[#060B19] p-4 font-mono text-xs">
              <div>
                <span className="block text-[10px] uppercase text-[#A8C5FF]/65">
                  Credential ID
                </span>
                <span className="mt-0.5 block text-white">
                  {selectedCert.credential_id || "Verified Record"}
                </span>
              </div>
              <div>
                <span className="block text-[10px] uppercase text-[#A8C5FF]/65">
                  Verification Status
                </span>
                <span className="mt-0.5 inline-flex items-center gap-1.5 text-emerald-300">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Verified Milestone ({selectedCert.issued_year})
                </span>
              </div>
            </div>

            {selectedCert.credential_url &&
              selectedCert.credential_url !== "#" && (
                <div className="flex justify-end">
                  <a
                    href={selectedCert.credential_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[#1D5BFF] px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-[#3770FF]"
                  >
                    <span>Open Verification Link</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              )}
          </div>
        )}
      </Modal>
    </section>
  );
}
