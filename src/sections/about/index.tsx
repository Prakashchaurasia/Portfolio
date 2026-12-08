"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { useState } from "react";
import type { AboutProps } from "./types";

export function About({ profile }: AboutProps) {
  const [imgError, setImgError] = useState(false);
  const portraitSrc =
    profile.about_portrait_url || "/images/prakash-about.jpeg";

  const headlineWords = profile.about_headline.split(" ");
  const highlightStart = Math.max(2, Math.floor(headlineWords.length * 0.45));

  return (
    <section
      id="about"
      className="relative bg-[#F5F5F0] text-[#060B19] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Left Circular Portrait */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7 }}
            className="lg:col-span-5 flex justify-center lg:justify-start"
          >
            <div className="relative">
              <div className="relative h-72 w-72 sm:h-80 sm:w-80 overflow-hidden rounded-full border-4 border-[#1D5BFF]/15 bg-[#060B19] shadow-[0_24px_60px_rgba(6,11,25,0.14)]">
                {!imgError ? (
                  <Image
                    src={portraitSrc}
                    alt={`${profile.full_name} portrait`}
                    fill
                    onError={() => setImgError(true)}
                    className="object-cover object-top"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-[#060B19] text-[#A8C5FF] font-serif text-6xl italic">
                    {profile.monogram}
                  </div>
                )}
              </div>

              {/* Floating Editorial Badge */}
              <div className="absolute -bottom-3 right-2 rounded-full border border-[#060B19]/10 bg-[#1D5BFF] px-4 py-2 text-xs font-mono uppercase tracking-wider text-[#F5F5F0] shadow-lg">
                {profile.monogram} · IT &apos;28
              </div>
            </div>
          </motion.div>

          {/* Right Editorial Statement */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="lg:col-span-7"
          >
            <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#1D5BFF]">
              01 — About & Philosophy
            </span>

            <h2 className="mt-4 font-serif text-4xl sm:text-5xl lg:text-[3.4rem] leading-[1.08] tracking-tight text-[#060B19]">
              {headlineWords.map((word, idx) => (
                <span key={idx}>
                  {idx >= highlightStart && idx <= highlightStart + 2 ? (
                    <em className="italic text-[#1D5BFF]">{word}</em>
                  ) : (
                    word
                  )}
                  {idx < headlineWords.length - 1 ? " " : ""}
                </span>
              ))}
            </h2>

            <p className="mt-6 max-w-2xl text-base sm:text-lg leading-relaxed text-[#060B19]/75">
              {profile.about_bio}
            </p>
          </motion.div>
        </div>

        {/* 3-Column Metadata Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="mt-16 grid grid-cols-1 gap-6 border-t border-[#060B19]/12 pt-10 sm:grid-cols-3"
        >
          {(profile.about_meta ?? []).slice(0, 3).map((meta, idx) => (
            <div key={idx} className="space-y-1.5">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#1D5BFF]">
                {meta.label}
              </p>
              <p className="text-sm sm:text-base font-medium leading-snug text-[#060B19]">
                {meta.value}
              </p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
