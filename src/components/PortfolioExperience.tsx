"use client";

import { useEffect, useState } from "react";
import { CommandPalette } from "@/components/ui/CommandPalette";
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
  const [codingStats, setCodingStats] = useState<CodingStatsSnapshot>(
    data.codingStats
  );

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
      <Navbar
        monogram={data.profile.monogram}
        fullName={data.profile.full_name}
        onOpenContact={() => setContactModalOpen(true)}
        onOpenCommandPalette={() => setCommandPaletteOpen(true)}
      />

      <main>
        <Hero profile={data.profile} codingStats={codingStats} />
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
      />

      <CommandPalette
        profile={data.profile}
        codingStats={codingStats}
        isOpen={commandPaletteOpen}
        onOpen={() => setCommandPaletteOpen(true)}
        onClose={() => setCommandPaletteOpen(false)}
      />
    </SmoothScroll>
  );
}
