import type { CodingStatsSnapshot, ProfileSettings } from "@/lib/supabase/types";

export interface HeroProps {
  profile: ProfileSettings;
  codingStats: CodingStatsSnapshot;
  onOpenResume?: () => void;
}
