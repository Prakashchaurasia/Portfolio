import { DEFAULT_CODING_STATS } from "@/lib/supabase/defaults";
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
} from "@/lib/supabase/server";
import type { CodingStatsSnapshot } from "@/lib/supabase/types";

export interface CodingHandlesInput {
  leetcode_handle?: string;
  codeforces_handle?: string;
  codechef_handle?: string;
  gfg_handle?: string;
}

const REQUEST_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (compatible; PortfolioStatsBot/1.0; +https://vercel.app)",
  Accept: "application/json, text/html",
};

function buildFetchInit(forceFresh: boolean): RequestInit {
  if (forceFresh) {
    return {
      cache: "no-store",
      signal: AbortSignal.timeout(6500),
      headers: REQUEST_HEADERS,
    };
  }
  return {
    next: { revalidate: 3600 },
    signal: AbortSignal.timeout(6500),
    headers: REQUEST_HEADERS,
  };
}

async function fetchLeetCodeStats(handle: string, forceFresh: boolean) {
  const query = `
    query userCodingStats($username: String!) {
      matchedUser(username: $username) {
        submitStatsGlobal {
          acSubmissionNum {
            difficulty
            count
          }
        }
        userCalendar {
          streak
        }
      }
      userContestRanking(username: $username) {
        rating
      }
    }
  `;

  const res = await fetch("https://leetcode.com/graphql", {
    ...buildFetchInit(forceFresh),
    method: "POST",
    headers: {
      ...REQUEST_HEADERS,
      "Content-Type": "application/json",
      Referer: "https://leetcode.com",
    },
    body: JSON.stringify({
      query,
      variables: { username: handle },
    }),
  });

  if (!res.ok) {
    throw new Error(`LeetCode HTTP ${res.status}`);
  }

  const json = (await res.json()) as {
    data?: {
      matchedUser?: {
        submitStatsGlobal?: {
          acSubmissionNum?: { difficulty: string; count: number }[];
        };
        userCalendar?: { streak?: number };
      };
      userContestRanking?: { rating?: number } | null;
    };
  };

  const user = json.data?.matchedUser;
  if (!user) {
    throw new Error("LeetCode user not found");
  }

  const counts = user.submitStatsGlobal?.acSubmissionNum ?? [];
  const getCount = (diff: string) =>
    counts.find((c) => c.difficulty === diff)?.count ?? 0;

  return {
    leetcode_solved: getCount("All"),
    leetcode_easy: getCount("Easy"),
    leetcode_medium: getCount("Medium"),
    leetcode_hard: getCount("Hard"),
    leetcode_rating: Math.round(json.data?.userContestRanking?.rating ?? 0),
    leetcode_streak: user.userCalendar?.streak ?? 0,
  };
}

async function fetchCodeforcesStats(handle: string, forceFresh: boolean) {
  const encoded = encodeURIComponent(handle);
  const [infoRes, statusRes] = await Promise.all([
    fetch(
      `https://codeforces.com/api/user.info?handles=${encoded}`,
      buildFetchInit(forceFresh)
    ),
    fetch(
      `https://codeforces.com/api/user.status?handle=${encoded}`,
      buildFetchInit(forceFresh)
    ),
  ]);

  if (!infoRes.ok || !statusRes.ok) {
    throw new Error("Codeforces API unavailable");
  }

  const infoJson = (await infoRes.json()) as {
    status: string;
    result?: { rating?: number; maxRating?: number; rank?: string }[];
  };
  const statusJson = (await statusRes.json()) as {
    status: string;
    result?: {
      verdict?: string;
      problem?: { contestId?: number; index?: string; name?: string };
    }[];
  };

  if (infoJson.status !== "OK" || !infoJson.result?.[0]) {
    throw new Error("Codeforces profile not found");
  }

  const solvedSet = new Set<string>();
  for (const sub of statusJson.result ?? []) {
    if (sub.verdict === "OK" && sub.problem) {
      const key = `${sub.problem.contestId ?? "x"}-${
        sub.problem.index ?? sub.problem.name ?? ""
      }`;
      solvedSet.add(key);
    }
  }

  const profile = infoJson.result[0];
  const rawRank = profile.rank ?? "Pupil";
  const rankFormatted = rawRank.charAt(0).toUpperCase() + rawRank.slice(1);

  return {
    codeforces_solved: solvedSet.size,
    codeforces_rating: profile.maxRating ?? profile.rating ?? 0,
    codeforces_rank: rankFormatted,
  };
}

async function fetchCodeChefStats(handle: string, forceFresh: boolean) {
  const res = await fetch(
    `https://www.codechef.com/users/${encodeURIComponent(handle)}`,
    buildFetchInit(forceFresh)
  );
  if (!res.ok) {
    throw new Error(`CodeChef HTTP ${res.status}`);
  }

  const html = await res.text();
  const ratingMatch = html.match(/class="rating-number"[^>]*>(\d+)/i);
  const solvedMatch =
    html.match(/Total Problems Solved:\s*(\d+)/i) ??
    html.match(/Fully Solved\s*\((\d+)\)/i);
  const starsMatch = html.match(/class="rating-star"[^>]*>([\s\S]*?)<\/div>/i);

  let starCount = 0;
  if (starsMatch?.[1]) {
    const matches = starsMatch[1].match(/&#9733;|★|<span[^>]*>/g);
    starCount = matches ? matches.length : 0;
  }

  if (!ratingMatch && !solvedMatch) {
    throw new Error("CodeChef HTML layout unrecognized");
  }

  return {
    codechef_rating: ratingMatch ? Number(ratingMatch[1]) : undefined,
    codechef_solved: solvedMatch ? Number(solvedMatch[1]) : undefined,
    codechef_stars: starCount > 0 ? `${starCount}★` : undefined,
  };
}

async function fetchGfgStats(handle: string, forceFresh: boolean) {
  const res = await fetch(
    `https://www.geeksforgeeks.org/user/${encodeURIComponent(handle)}/`,
    buildFetchInit(forceFresh)
  );
  if (!res.ok) {
    throw new Error(`GFG HTTP ${res.status}`);
  }

  const html = await res.text();
  const nextDataMatch = html.match(
    /<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/i
  );

  let solved: number | undefined;
  let score: number | undefined;

  if (nextDataMatch?.[1]) {
    const solvedJson = nextDataMatch[1].match(
      /"total_problems_solved"\s*:\s*(\d+)/i
    );
    const scoreJson = nextDataMatch[1].match(/"score"\s*:\s*(\d+)/i);
    if (solvedJson) solved = Number(solvedJson[1]);
    if (scoreJson) score = Number(scoreJson[1]);
  }

  if (solved === undefined) {
    const textSolved = html.match(/Problem Solved[^0-9]{0,40}(\d+)/i);
    if (textSolved) solved = Number(textSolved[1]);
  }
  if (score === undefined) {
    const textScore = html.match(/Coding Score[^0-9]{0,40}(\d+)/i);
    if (textScore) score = Number(textScore[1]);
  }

  if (solved === undefined && score === undefined) {
    throw new Error("GFG profile data unavailable");
  }

  return {
    gfg_solved: solved,
    gfg_score: score,
  };
}

export async function getCachedCodingStats(): Promise<CodingStatsSnapshot> {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return DEFAULT_CODING_STATS;

    const { data } = await supabase
      .from("coding_stats_cache")
      .select("*")
      .eq("id", 1)
      .maybeSingle();

    return (data as CodingStatsSnapshot | null) ?? DEFAULT_CODING_STATS;
  } catch {
    return DEFAULT_CODING_STATS;
  }
}

export async function syncCodingStats(options?: {
  handles?: CodingHandlesInput;
  forceFresh?: boolean;
}): Promise<CodingStatsSnapshot> {
  const forceFresh = options?.forceFresh ?? false;
  const baseline = await getCachedCodingStats();

  const leetcodeHandle =
    options?.handles?.leetcode_handle?.trim() || baseline.leetcode_handle;
  const codeforcesHandle =
    options?.handles?.codeforces_handle?.trim() || baseline.codeforces_handle;
  const codechefHandle =
    options?.handles?.codechef_handle?.trim() || baseline.codechef_handle;
  const gfgHandle =
    options?.handles?.gfg_handle?.trim() || baseline.gfg_handle;

  const [lcRes, cfRes, ccRes, gfgRes] = await Promise.allSettled([
    fetchLeetCodeStats(leetcodeHandle, forceFresh),
    fetchCodeforcesStats(codeforcesHandle, forceFresh),
    fetchCodeChefStats(codechefHandle, forceFresh),
    fetchGfgStats(gfgHandle, forceFresh),
  ]);

  const syncStatus: Record<string, string> = {};
  const next: CodingStatsSnapshot = {
    ...baseline,
    id: 1,
    leetcode_handle: leetcodeHandle,
    codeforces_handle: codeforcesHandle,
    codechef_handle: codechefHandle,
    gfg_handle: gfgHandle,
    last_synced_at: new Date().toISOString(),
  };

  if (lcRes.status === "fulfilled") {
    next.leetcode_solved = lcRes.value.leetcode_solved || baseline.leetcode_solved;
    next.leetcode_easy = lcRes.value.leetcode_easy || baseline.leetcode_easy;
    next.leetcode_medium = lcRes.value.leetcode_medium || baseline.leetcode_medium;
    next.leetcode_hard = lcRes.value.leetcode_hard || baseline.leetcode_hard;
    if (lcRes.value.leetcode_rating > 0) {
      next.leetcode_rating = Math.max(
        lcRes.value.leetcode_rating,
        baseline.leetcode_rating
      );
    }
    if (lcRes.value.leetcode_streak > 0) {
      next.leetcode_streak = lcRes.value.leetcode_streak;
    }
    syncStatus.leetcode = "synced";
  } else {
    syncStatus.leetcode = "cached";
  }

  if (cfRes.status === "fulfilled") {
    if (cfRes.value.codeforces_solved > 0) {
      next.codeforces_solved = cfRes.value.codeforces_solved;
    }
    if (cfRes.value.codeforces_rating > 0) {
      next.codeforces_rating = cfRes.value.codeforces_rating;
    }
    next.codeforces_rank = cfRes.value.codeforces_rank;
    syncStatus.codeforces = "synced";
  } else {
    syncStatus.codeforces = "cached";
  }

  if (ccRes.status === "fulfilled") {
    if (ccRes.value.codechef_solved !== undefined) {
      next.codechef_solved = ccRes.value.codechef_solved;
    }
    if (ccRes.value.codechef_rating !== undefined) {
      next.codechef_rating = ccRes.value.codechef_rating;
    }
    if (ccRes.value.codechef_stars) {
      next.codechef_stars = ccRes.value.codechef_stars;
    }
    syncStatus.codechef = "synced";
  } else {
    syncStatus.codechef = "cached";
  }

  if (gfgRes.status === "fulfilled") {
    if (gfgRes.value.gfg_solved !== undefined) {
      next.gfg_solved = gfgRes.value.gfg_solved;
    }
    if (gfgRes.value.gfg_score !== undefined) {
      next.gfg_score = gfgRes.value.gfg_score;
    }
    syncStatus.gfg = "synced";
  } else {
    syncStatus.gfg = "cached";
  }

  next.total_dsa_solved =
    next.leetcode_solved +
    next.codeforces_solved +
    next.codechef_solved +
    next.gfg_solved;
  next.sync_status = syncStatus;

  const adminClient = createSupabaseAdminClient();
  if (adminClient) {
    await adminClient
      .from("coding_stats_cache")
      .upsert(next, { onConflict: "id" });
  }

  return next;
}
