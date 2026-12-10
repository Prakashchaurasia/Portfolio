"use client";

import { useEffect, useState } from "react";
import { CommandPalette } from "@/components/ui/CommandPalette";
import { IntroPreloader } from "@/components/ui/IntroPreloader";
import { ResumeModal } from "@/components/ui/ResumeModal";
import { SmoothScroll } from "@/components/ui/SmoothScroll";
import type { CodingStatsSnapshot, PortfolioData } from "@/lib/supabase/types";
import { About } from "@/sections/about";
import { Certifications } from "@/sections/certifications";
import { ContactFooter } from "@/sections/contact-footer";
import { FeaturedProjects } from "@/sections/featured-projects";
import { Hero } from "@/sections/hero";
import { JourneyDial } from "@/sections/journey-dial";
import { Navbar } from "@/sections/navbar";
import { SelectedWork } from "@/sections/selected-work";
import { SkillsPhysics } from "@/sections/skills-physics";
import { StatsArch } from "@/sections/stats-arch";

interface PortfolioExperienceProps {
  data: PortfolioData;
}

export function PortfolioExperience({ data }: PortfolioExperienceProps) {
  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [resumeModalOpen, setResumeModalOpen] = useState(false);
  const [showIntro, setShowIntro] = useState(true);
  const [introKey, setIntroKey] = useState(0);
  const [codingStats, setCodingStats] = useState<CodingStatsSnapshot>(
    data.codingStats
  );

  useEffect(() => {
    try {
      const seen = sessionStorage.getItem("portfolio_intro_seen") === "1";
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      if (seen || reduced) {
        const id = window.setTimeout(() => setShowIntro(false), 0);
        return () => window.clearTimeout(id);
      }
    } catch {
      // Proceed with intro if sessionStorage is restricted
    }
  }, []);

  const handleReplayIntro = () => {
    try {
      sessionStorage.removeItem("portfolio_intro_seen");
    } catch {
      // Ignore
    }
    window.scrollTo({ top: 0, behavior: "auto" });
    setIntroKey((k) => k + 1);
    setShowIntro(true);
  };

  useEffect(() => {
    let active = true;
    fetch("/api/coding-stats", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((fresh: CodingStatsSnapshot | null) => {
        if (active && fresh && typeof fresh.leetcode_solved === "number") {
          setCodingStats((prev) => ({ ...prev, ...fresh }));
        }
      })
      .catch(() => {
        // Keep initial SSR/cached stats on transient network failure
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <SmoothScroll>
      {showIntro && (
        <IntroPreloader
          key={introKey}
          onComplete={() => setShowIntro(false)}
        />
      )}

      <Navbar
        monogram={data.profile.monogram}
        fullName={data.profile.full_name}
        onOpenContact={() => setContactModalOpen(true)}
        onOpenCommandPalette={() => setCommandPaletteOpen(true)}
      />

      <main>
        <Hero
          profile={data.profile}
          codingStats={codingStats}
          onOpenResume={() => setResumeModalOpen(true)}
        />
        <StatsArch
          stats={data.stats}
          archHeadline={data.profile.arch_headline}
          signatureText={data.profile.signature_text}
          codingStats={codingStats}
        />
        <About profile={data.profile} />
        <SelectedWork items={data.selectedWork} />
        <FeaturedProjects
          projects={data.featuredProjects}
          codingStats={codingStats}
        />
        <SkillsPhysics skills={data.skills} />
        <JourneyDial items={data.journey} />
        <Certifications items={data.certifications} />
      </main>

      <ContactFooter
        profile={data.profile}
        isModalOpen={contactModalOpen}
        onOpenModal={() => setContactModalOpen(true)}
        onCloseModal={() => setContactModalOpen(false)}
        onReplayIntro={handleReplayIntro}
      />

      <CommandPalette
        profile={data.profile}
        codingStats={codingStats}
        isOpen={commandPaletteOpen}
        onOpen={() => setCommandPaletteOpen(true)}
        onClose={() => setCommandPaletteOpen(false)}
        onOpenResume={() => setResumeModalOpen(true)}
      />

      <ResumeModal
        isOpen={resumeModalOpen}
        onClose={() => setResumeModalOpen(false)}
        profile={data.profile}
        codingStats={codingStats}
      />
    </SmoothScroll>
  );
}
