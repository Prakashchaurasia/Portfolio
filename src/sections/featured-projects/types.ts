import type {
  CodingStatsSnapshot,
  FeaturedProjectItem,
} from "@/lib/supabase/types";

export interface FeaturedProjectsProps {
  projects: FeaturedProjectItem[];
  codingStats: CodingStatsSnapshot;
}
