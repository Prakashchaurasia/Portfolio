import type { CodingStatsSnapshot, StatMetric } from "@/lib/supabase/types";

export interface StatsArchProps {
  stats: StatMetric[];
  archHeadline: string;
  signatureText: string;
  codingStats: CodingStatsSnapshot;
}
