import { NextResponse, type NextRequest } from "next/server";
import {
  syncCodingStats,
  type CodingHandlesInput,
} from "@/lib/coding-stats/sync";
import {
  createSupabaseServerClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";

export const revalidate = 3600;

export async function GET() {
  const snapshot = await syncCodingStats({ forceFresh: false });
  return NextResponse.json(snapshot, {
    headers: {
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=7200",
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

  // If Supabase Auth is configured, ensure only authorized admins can push handle updates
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

  const snapshot = await syncCodingStats({ handles, forceFresh: true });
  return NextResponse.json(snapshot);
}
