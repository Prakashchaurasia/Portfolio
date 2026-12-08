import { PortfolioExperience } from "@/components/PortfolioExperience";
import { getPortfolioData } from "@/lib/supabase/data";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await getPortfolioData();
  return <PortfolioExperience data={data} />;
}
