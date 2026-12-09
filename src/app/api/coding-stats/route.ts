import { NextResponse, type NextRequest } from "next/server";
import {
  syncCodingStats,
  type CodingHandlesInput,
} from "@/lib/coding-stats/sync";
import {
  createSupabaseServerClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(request: NextRequest) {
  const refresh = request.nextUrl.searchParams.get("refresh") === "1";
  const snapshot = await syncCodingStats();

  return NextResponse.json(snapshot, {
    headers: {
      "Cache-Control": refresh
        ? "no-store, max-age=0"
        : "no-store, must-revalidate",
    },
  });
}

export async function POST(request: NextRequest) {
  let handles: CodingHandlesInput | undefined;

  try {
    const body = (await request.json()) as CodingHandlesInput;
    handles = body;
  } catch {
    handles = undefined;
  }

  if (isSupabaseServerConfigured()) {
    const serverSupabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = (await serverSupabase?.auth.getUser()) ?? { data: { user: null } };

    if (!user?.email) {
      return NextResponse.json(
        { error: "Sign in as an authorized admin to trigger manual sync." },
        { status: 401 }
      );
    }

    const { data: adminRecord } = await serverSupabase!
      .from("authorized_admins")
      .select("role")
      .ilike("email", user.email)
      .maybeSingle();

    if (!adminRecord) {
      return NextResponse.json(
        { error: "Unauthorized admin account." },
        { status: 403 }
      );
    }
  }

  const snapshot = await syncCodingStats({ handles });
  return NextResponse.json(snapshot, {
    headers: {
      "Cache-Control": "no-store, max-age=0",
    },
  });
}
