import { DEFAULT_CODING_STATS, DEFAULT_PORTFOLIO_DATA } from "./defaults";
import { createSupabaseServerClient } from "./server";
import type {
  CertificationItem,
  CodingStatsSnapshot,
  FeaturedProjectItem,
  JourneyItem,
  PortfolioData,
  ProfileSettings,
  SelectedWorkItem,
  SkillItem,
  StatMetric,
} from "./types";

export async function getPortfolioData(): Promise<PortfolioData> {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return DEFAULT_PORTFOLIO_DATA;
    }

    const [
      profileRes,
      statsRes,
      workRes,
      projectsRes,
      skillsRes,
      journeyRes,
      certsRes,
      codingStatsRes,
    ] = await Promise.all([
      supabase.from("profile_settings").select("*").eq("id", 1).maybeSingle(),
      supabase
        .from("stats_metrics")
        .select("*")
        .order("display_order", { ascending: true }),
      supabase
        .from("selected_work")
        .select("*")
        .order("display_order", { ascending: true }),
      supabase
        .from("featured_projects")
        .select("*")
        .order("display_order", { ascending: true }),
      supabase
        .from("skills")
        .select("*")
        .order("display_order", { ascending: true }),
      supabase
        .from("journey_items")
        .select("*")
        .order("display_order", { ascending: true }),
      supabase
        .from("certifications")
        .select("*")
        .order("display_order", { ascending: true }),
      supabase
        .from("coding_stats_cache")
        .select("*")
        .eq("id", 1)
        .maybeSingle(),
    ]);

    const profile =
      (profileRes.data as ProfileSettings | null) ??
      DEFAULT_PORTFOLIO_DATA.profile;
    const stats =
      statsRes.data && statsRes.data.length > 0
        ? (statsRes.data as StatMetric[])
        : DEFAULT_PORTFOLIO_DATA.stats;
    const selectedWork =
      workRes.data && workRes.data.length > 0
        ? (workRes.data as SelectedWorkItem[])
        : DEFAULT_PORTFOLIO_DATA.selectedWork;
    const featuredProjects =
      projectsRes.data && projectsRes.data.length > 0
        ? (projectsRes.data as FeaturedProjectItem[])
        : DEFAULT_PORTFOLIO_DATA.featuredProjects;
    const skills =
      skillsRes.data && skillsRes.data.length > 0
        ? (skillsRes.data as SkillItem[])
        : DEFAULT_PORTFOLIO_DATA.skills;
    const journey =
      journeyRes.data && journeyRes.data.length > 0
        ? (journeyRes.data as JourneyItem[])
        : DEFAULT_PORTFOLIO_DATA.journey;
    const certifications =
      certsRes.data && certsRes.data.length > 0
        ? (certsRes.data as CertificationItem[])
        : DEFAULT_PORTFOLIO_DATA.certifications;
    const codingStats =
      (codingStatsRes.data as CodingStatsSnapshot | null) ??
      DEFAULT_CODING_STATS;

    return {
      profile,
      stats,
      selectedWork,
      featuredProjects,
      skills,
      journey,
      certifications,
      codingStats,
      isFallback: false,
    };
  } catch {
    return DEFAULT_PORTFOLIO_DATA;
  }
}
