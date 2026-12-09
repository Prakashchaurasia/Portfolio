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

const BROWSER_USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

const BASE_HEADERS = {
  "User-Agent": BROWSER_USER_AGENT,
  Accept: "application/json, text/html, */*",
  "Accept-Language": "en-US,en;q=0.9",
};

function createNoStoreInit(extraHeaders?: Record<string, string>): RequestInit {
  return {
    cache: "no-store",
    signal: AbortSignal.timeout(7000),
    headers: {
      ...BASE_HEADERS,
      ...(extraHeaders ?? {}),
    },
  };
}

async function fetchLeetCodeStats(handle: string) {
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
          totalActiveDays
        }
      }
      userContestRanking(username: $username) {
        rating
        globalRanking
      }
    }
  `;

  const res = await fetch("https://leetcode.com/graphql", {
    ...createNoStoreInit({
      "Content-Type": "application/json",
      Referer: "https://leetcode.com",
      Origin: "https://leetcode.com",
    }),
    method: "POST",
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
        userCalendar?: { streak?: number; totalActiveDays?: number };
      };
      userContestRanking?: { rating?: number; globalRanking?: number } | null;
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
    leetcode_streak:
      user.userCalendar?.streak || user.userCalendar?.totalActiveDays || 0,
  };
}

async function fetchCodeforcesStats(handle: string) {
  const encoded = encodeURIComponent(handle);
  const [infoRes, statusRes] = await Promise.all([
    fetch(
      `https://codeforces.com/api/user.info?handles=${encoded}`,
      createNoStoreInit()
    ),
    fetch(
      `https://codeforces.com/api/user.status?handle=${encoded}`,
      createNoStoreInit()
    ),
  ]);

  if (!infoRes.ok || !statusRes.ok) {
    throw new Error(
      `Codeforces HTTP ${infoRes.status}/${statusRes.status}`
    );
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

async function fetchCodeChefStats(handle: string) {
  const res = await fetch(
    `https://www.codechef.com/users/${encodeURIComponent(handle)}`,
    createNoStoreInit({ Referer: "https://www.codechef.com/" })
  );
  if (!res.ok) {
    throw new Error(`CodeChef HTTP ${res.status}`);
  }

  const html = await res.text();
  const ratingMatch = html.match(/class="rating-number"[^>]*>\s*(\d+)/i);
  const solvedMatch =
    html.match(/Total Problems Solved:\s*(\d+)/i) ??
    html.match(/Fully Solved\s*\((\d+)\)/i);
  const starsMatch = html.match(/class="rating-star"[^>]*>([\s\S]*?)<\/div>/i);

  let starCount = 0;
  if (starsMatch?.[1]) {
    const matches = starsMatch[1].match(/&#9733;|★/g);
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

async function fetchGfgStats(handle: string) {
  const res = await fetch(
    `https://www.geeksforgeeks.org/user/${encodeURIComponent(handle)}/`,
    createNoStoreInit({ Referer: "https://www.geeksforgeeks.org/" })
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
}): Promise<CodingStatsSnapshot> {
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
    fetchLeetCodeStats(leetcodeHandle),
    fetchCodeforcesStats(codeforcesHandle),
    fetchCodeChefStats(codechefHandle),
    fetchGfgStats(gfgHandle),
  ]);

  const nowIso = new Date().toISOString();
  const syncStatus: Record<string, string> = {};
  const platforms: Record<string, { status: "live" | "cached"; error?: string }> =
    {};

  const next: CodingStatsSnapshot = {
    ...baseline,
    id: 1,
    leetcode_handle: leetcodeHandle,
    codeforces_handle: codeforcesHandle,
    codechef_handle: codechefHandle,
    gfg_handle: gfgHandle,
    last_synced_at: nowIso,
    lastSyncedAt: nowIso,
  };

  if (lcRes.status === "fulfilled") {
    if (lcRes.value.leetcode_solved > 0) {
      next.leetcode_solved = lcRes.value.leetcode_solved;
      next.leetcode_easy = lcRes.value.leetcode_easy;
      next.leetcode_medium = lcRes.value.leetcode_medium;
      next.leetcode_hard = lcRes.value.leetcode_hard;
    }
    if (lcRes.value.leetcode_rating > 0) {
      next.leetcode_rating = Math.max(
        lcRes.value.leetcode_rating,
        baseline.leetcode_rating
      );
    }
    if (lcRes.value.leetcode_streak > 0) {
      next.leetcode_streak = lcRes.value.leetcode_streak;
    }
    syncStatus.leetcode = "live";
    platforms.leetcode = { status: "live" };
  } else {
    syncStatus.leetcode = "cached";
    platforms.leetcode = {
      status: "cached",
      error:
        lcRes.reason instanceof Error
          ? lcRes.reason.message
          : "LeetCode fetch failed",
    };
  }

  if (cfRes.status === "fulfilled") {
    if (cfRes.value.codeforces_solved > 0) {
      next.codeforces_solved = cfRes.value.codeforces_solved;
    }
    if (cfRes.value.codeforces_rating > 0) {
      next.codeforces_rating = cfRes.value.codeforces_rating;
    }
    next.codeforces_rank = cfRes.value.codeforces_rank;
    syncStatus.codeforces = "live";
    platforms.codeforces = { status: "live" };
  } else {
    syncStatus.codeforces = "cached";
    platforms.codeforces = {
      status: "cached",
      error:
        cfRes.reason instanceof Error
          ? cfRes.reason.message
          : "Codeforces fetch failed",
    };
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
    syncStatus.codechef = "live";
    platforms.codechef = { status: "live" };
  } else {
    syncStatus.codechef = "cached";
    platforms.codechef = {
      status: "cached",
      error:
        ccRes.reason instanceof Error
          ? ccRes.reason.message
          : "CodeChef fetch failed",
    };
  }

  if (gfgRes.status === "fulfilled") {
    if (gfgRes.value.gfg_solved !== undefined) {
      next.gfg_solved = gfgRes.value.gfg_solved;
    }
    if (gfgRes.value.gfg_score !== undefined) {
      next.gfg_score = gfgRes.value.gfg_score;
    }
    syncStatus.gfg = "live";
    platforms.gfg = { status: "live" };
  } else {
    syncStatus.gfg = "cached";
    platforms.gfg = {
      status: "cached",
      error:
        gfgRes.reason instanceof Error
          ? gfgRes.reason.message
          : "GFG fetch failed",
    };
  }

  next.total_dsa_solved =
    next.leetcode_solved +
    next.codeforces_solved +
    next.codechef_solved +
    next.gfg_solved;
  next.sync_status = syncStatus;
  next.platforms = platforms;

  try {
    const adminClient = createSupabaseAdminClient();
    if (adminClient) {
      const dbRow = {
        id: next.id,
        leetcode_handle: next.leetcode_handle,
        codeforces_handle: next.codeforces_handle,
        codechef_handle: next.codechef_handle,
        gfg_handle: next.gfg_handle,
        leetcode_solved: next.leetcode_solved,
        leetcode_easy: next.leetcode_easy,
        leetcode_medium: next.leetcode_medium,
        leetcode_hard: next.leetcode_hard,
        leetcode_rating: next.leetcode_rating,
        leetcode_streak: next.leetcode_streak,
        codeforces_solved: next.codeforces_solved,
        codeforces_rating: next.codeforces_rating,
        codeforces_rank: next.codeforces_rank,
        codechef_solved: next.codechef_solved,
        codechef_rating: next.codechef_rating,
        codechef_stars: next.codechef_stars,
        gfg_solved: next.gfg_solved,
        gfg_score: next.gfg_score,
        total_dsa_solved: next.total_dsa_solved,
        last_synced_at: next.last_synced_at,
        sync_status: next.sync_status,
      };
      await adminClient
        .from("coding_stats_cache")
        .upsert(dbRow, { onConflict: "id" });
    }
  } catch {
    // Graceful fallback if coding_stats_cache table is not yet created
  }

  return next;
}
