"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  Briefcase,
  ChevronDown,
  ChevronUp,
  Expand,
  GraduationCap,
  MapPin,
} from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import type { JourneyGalleryItem } from "@/lib/supabase/types";
import type { JourneyDialProps } from "./types";

export function JourneyDial({ items }: JourneyDialProps) {
  const [activeIndex, setActiveIndex] = useState(
    Math.max(0, items.length - 1)
  );
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [lightboxPhoto, setLightboxPhoto] =
    useState<JourneyGalleryItem | null>(null);

  if (!items || items.length === 0) return null;

  const total = items.length;
  const activeItem = items[activeIndex];
  const stepAngle = 360 / total;
  const dialRotation = -activeIndex * stepAngle;

  const selectMilestone = (nextIndex: number) => {
    setActiveIndex(nextIndex);
    setActivePhotoIndex(0);
  };

  // Build gallery array seamlessly from activeItem.gallery and/or image_url
  const galleryPhotos: JourneyGalleryItem[] =
    activeItem.gallery && activeItem.gallery.length > 0
      ? activeItem.gallery
      : activeItem.image_url
      ? [
          {
            src: activeItem.image_url,
            caption: `${activeItem.title} — ${activeItem.organization}`,
          },
        ]
      : [];

  const currentPhoto =
    galleryPhotos[activePhotoIndex] ?? galleryPhotos[0] ?? null;

  return (
    <section
      id="journey"
      className="relative bg-[#F5F5F0] py-24 sm:py-32 text-[#060B19]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#1D5BFF]">
            05 — Career, Events &amp; Academic Arc
          </span>
          <h2 className="mt-3 font-serif text-4xl sm:text-6xl tracking-tight">
            The journey <em className="italic text-[#1D5BFF]">dial</em>
          </h2>
        </div>

        <div className="mt-14 grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
          {/* Left Interactive Circular Year Dial */}
          <div className="lg:col-span-5 flex flex-col items-center lg:sticky lg:top-28">
            <div className="relative flex h-80 w-80 sm:h-96 sm:w-96 items-center justify-center">
              {/* Outer Dial Ring */}
              <div className="absolute inset-4 rounded-full border border-[#060B19]/12 bg-white/60 shadow-[0_24px_70px_rgba(6,11,25,0.08)]" />
              <div className="absolute inset-14 rounded-full border border-dashed border-[#1D5BFF]/30" />

              {/* Active Top Pointer */}
              <div className="absolute top-1 left-1/2 -translate-x-1/2 z-20 h-4 w-4 rotate-45 rounded-xs bg-[#1D5BFF]" />

              {/* Rotating Dial Nodes */}
              <motion.div
                animate={{ rotate: dialRotation }}
                transition={{ type: "spring", stiffness: 180, damping: 24 }}
                className="relative h-full w-full"
              >
                {items.map((item, idx) => {
                  const angleDeg = idx * stepAngle - 90;
                  const angleRad = (angleDeg * Math.PI) / 180;
                  const radiusPercent = 41;
                  const left = 50 + radiusPercent * Math.cos(angleRad);
                  const top = 50 + radiusPercent * Math.sin(angleRad);
                  const isActive = idx === activeIndex;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectMilestone(idx)}
                      style={{
                        left: `${left}%`,
                        top: `${top}%`,
                      }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 focus:outline-none"
                    >
                      <motion.div
                        animate={{ rotate: -dialRotation }}
                        transition={{ type: "spring", stiffness: 180, damping: 24 }}
                        className={`flex h-14 w-14 items-center justify-center rounded-full font-mono text-xs font-semibold transition-all ${
                          isActive
                            ? "scale-115 bg-[#1D5BFF] text-[#F5F5F0] shadow-[0_10px_28px_rgba(29,91,255,0.45)]"
                            : "border border-[#060B19]/15 bg-[#F5F5F0] text-[#060B19] hover:border-[#1D5BFF]"
                        }`}
                      >
                        {item.year}
                      </motion.div>
                    </button>
                  );
                })}
              </motion.div>

              {/* Center Year Readout */}
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#1D5BFF]">
                  Milestone
                </span>
                <span className="font-serif text-5xl sm:text-6xl text-[#060B19]">
                  {activeItem.year}
                </span>
              </div>
            </div>

            {/* Step Controls */}
            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                onClick={() => selectMilestone((activeIndex - 1 + total) % total)}
                aria-label="Previous year"
                className="rounded-full border border-[#060B19]/15 bg-white p-2.5 text-[#060B19] transition hover:border-[#1D5BFF] hover:text-[#1D5BFF]"
              >
                <ChevronUp className="h-4 w-4" />
              </button>
              <span className="font-mono text-xs text-[#060B19]/65">
                Click any year on the dial
              </span>
              <button
                type="button"
                onClick={() => selectMilestone((activeIndex + 1) % total)}
                aria-label="Next year"
                className="rounded-full border border-[#060B19]/15 bg-white p-2.5 text-[#060B19] transition hover:border-[#1D5BFF] hover:text-[#1D5BFF]"
              >
                <ChevronDown className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Right Milestone Details + Event Gallery Panel */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeItem.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.35 }}
                className="rounded-[2rem] border border-[#060B19]/10 bg-white p-7 sm:p-10 shadow-[0_20px_60px_rgba(6,11,25,0.06)]"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1D5BFF]/10 px-3.5 py-1 font-mono text-xs font-medium uppercase tracking-wider text-[#1D5BFF]">
                    {activeItem.kind === "education" ? (
                      <GraduationCap className="h-3.5 w-3.5" />
                    ) : (
                      <Briefcase className="h-3.5 w-3.5" />
                    )}
                    {activeItem.kind}
                  </span>

                  {activeItem.location && (
                    <span className="inline-flex items-center gap-1 font-mono text-xs text-[#060B19]/60">
                      <MapPin className="h-3.5 w-3.5 text-[#1D5BFF]" />
                      {activeItem.location}
                    </span>
                  )}
                </div>

                <h3 className="mt-5 font-serif text-3xl sm:text-4xl leading-tight text-[#060B19]">
                  {activeItem.title}
                </h3>
                <p className="mt-1.5 text-base font-semibold text-[#1D5BFF]">
                  {activeItem.organization} · {activeItem.year}
                </p>

                <p className="mt-5 text-sm sm:text-base leading-relaxed text-[#060B19]/75">
                  {activeItem.description}
                </p>

                {activeItem.highlights && activeItem.highlights.length > 0 && (
                  <ul className="mt-6 space-y-2.5 border-t border-[#060B19]/10 pt-5">
                    {activeItem.highlights.map((highlight) => (
                      <li
                        key={highlight}
                        className="flex items-start gap-2.5 text-sm text-[#060B19]/85"
                      >
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1D5BFF]" />
                        <span>{highlight}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {/* Event & Hackathon Photo Gallery */}
                {currentPhoto && (
                  <div className="mt-7 border-t border-[#060B19]/10 pt-6">
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#1D5BFF]">
                        Event &amp; Hackathon Moments
                      </span>
                      {galleryPhotos.length > 1 && (
                        <span className="font-mono text-[11px] text-[#060B19]/55">
                          0{activePhotoIndex + 1} / 0{galleryPhotos.length}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => setLightboxPhoto(currentPhoto)}
                      className="group relative block aspect-[16/10] w-full overflow-hidden rounded-2xl border border-[#060B19]/10 bg-[#060B19] text-left"
                    >
                      <Image
                        src={currentPhoto.src}
                        alt={currentPhoto.caption}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-[#060B19]/90 via-[#060B19]/45 to-transparent p-4">
                        <p className="text-xs sm:text-sm font-medium text-[#F5F5F0]">
                          {currentPhoto.caption}
                        </p>
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-[#F5F5F0] backdrop-blur-md">
                          <Expand className="h-3 w-3" />
                          Zoom
                        </span>
                      </div>
                    </button>

                    {galleryPhotos.length > 1 && (
                      <div className="mt-3 grid grid-cols-4 gap-2.5">
                        {galleryPhotos.map((photo, pIdx) => {
                          const selected = pIdx === activePhotoIndex;
                          return (
                            <button
                              key={photo.src}
                              type="button"
                              onClick={() => setActivePhotoIndex(pIdx)}
                              title={photo.caption}
                              className={`group relative aspect-[4/3] overflow-hidden rounded-xl border-2 transition-all ${
                                selected
                                  ? "border-[#1D5BFF] ring-2 ring-[#1D5BFF]/30"
                                  : "border-transparent opacity-70 hover:opacity-100"
                              }`}
                            >
                              <Image
                                src={photo.src}
                                alt={photo.caption}
                                fill
                                className="object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Click-to-Enlarge Event Photo Lightbox Modal */}
      <Modal
        isOpen={Boolean(lightboxPhoto)}
        onClose={() => setLightboxPhoto(null)}
        title={activeItem.year}
        subtitle={lightboxPhoto?.caption}
        maxWidthClass="max-w-3xl"
      >
        {lightboxPhoto && (
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-[#A8C5FF]/20 bg-[#060B19]">
            <Image
              src={lightboxPhoto.src}
              alt={lightboxPhoto.caption}
              fill
              className="object-contain"
            />
          </div>
        )}
      </Modal>
    </section>
  );
}
