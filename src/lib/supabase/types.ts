export type AdminRole = "owner" | "editor";

export interface AboutMetaItem {
  label: string;
  value: string;
}

export interface SocialLinks {
  github?: string;
  leetcode?: string;
  codeforces?: string;
  codechef?: string;
  linkedin?: string;
  x?: string;
  resume?: string;
}

export interface ProfileSettings {
  id: number;
  full_name: string;
  monogram: string;
  eyebrow_label: string;
  hero_headline: string;
  hero_cta_label: string;
  hero_portrait_url: string | null;
  arch_headline: string;
  signature_text: string;
  about_portrait_url: string | null;
  about_headline: string;
  about_bio: string;
  about_meta: AboutMetaItem[];
  contact_headline: string;
  contact_subtext: string;
  contact_email: string;
  resume_url?: string | null;
  social_links: SocialLinks;
  updated_at?: string;
}

export interface StatMetric {
  id: string;
  value: string;
  label: string;
  sublabel: string;
  display_order: number;
}

export interface ProjectDeepDive {
  badge: string;
  problem_vision: string;
  architecture_summary: string;
  tech_stack: string[];
  features: string[];
  my_role_takeaways: string[];
  github_url?: string;
  live_url?: string;
}

export interface SelectedWorkItem {
  id: string;
  title: string;
  category: string;
  description: string;
  case_study_url: string;
  preview_image_url: string | null;
  accent_color: string;
  client_name: string;
  year: string;
  impact_metric: string;
  deep_dive?: ProjectDeepDive | null;
  display_order: number;
}

export type ProjectPreviewType = "heatmap" | "telemetry" | "pipeline" | "image";

export interface FeaturedProjectItem {
  id: string;
  title: string;
  tagline: string;
  problem_summary: string;
  tech_stack: string[];
  github_url: string;
  live_url: string;
  preview_type: ProjectPreviewType;
  preview_image_url: string | null;
  deep_dive?: ProjectDeepDive | null;
  display_order: number;
}

export type SkillVariant = "dark" | "blue" | "light";

export interface SkillItem {
  id: string;
  name: string;
  category: string;
  variant: SkillVariant;
  display_order: number;
}

export type JourneyKind = "experience" | "education";

export interface JourneyGalleryItem {
  src: string;
  caption: string;
}

export interface JourneyItem {
  id: string;
  year: string;
  title: string;
  organization: string;
  location: string;
  kind: JourneyKind;
  description: string;
  highlights: string[];
  image_url?: string | null;
  gallery?: JourneyGalleryItem[];
  display_order: number;
}

export interface CertificationItem {
  id: string;
  index_label: string;
  title: string;
  issuer: string;
  issued_year: string;
  credential_id: string;
  credential_url: string;
  display_order: number;
}

export interface ContactMessage {
  id: string;
  sender_name: string;
  sender_email: string;
  subject: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface AuthorizedAdmin {
  id: string;
  email: string;
  role: AdminRole;
  invited_by: string | null;
  created_at: string;
}

export interface CodingStatsSnapshot {
  id: number;
  leetcode_handle: string;
  codeforces_handle: string;
  codechef_handle: string;
  gfg_handle: string;
  leetcode_solved: number;
  leetcode_easy: number;
  leetcode_medium: number;
  leetcode_hard: number;
  leetcode_rating: number;
  leetcode_streak: number;
  codeforces_solved: number;
  codeforces_rating: number;
  codeforces_rank: string;
  codechef_solved: number;
  codechef_rating: number;
  codechef_stars: string;
  gfg_solved: number;
  gfg_score: number;
  total_dsa_solved: number;
  last_synced_at: string;
  lastSyncedAt?: string;
  sync_status: Record<string, string>;
  platforms?: Record<
    string,
    {
      status: "live" | "cached";
      error?: string;
    }
  >;
}

export interface PortfolioData {
  profile: ProfileSettings;
  stats: StatMetric[];
  selectedWork: SelectedWorkItem[];
  featuredProjects: FeaturedProjectItem[];
  skills: SkillItem[];
  journey: JourneyItem[];
  certifications: CertificationItem[];
  codingStats: CodingStatsSnapshot;
  isFallback: boolean;
}
