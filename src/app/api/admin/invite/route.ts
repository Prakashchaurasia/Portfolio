import { NextResponse, type NextRequest } from "next/server";
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
} from "@/lib/supabase/server";
import type { AdminRole } from "@/lib/supabase/types";

async function requireOwner() {
  const serverSupabase = await createSupabaseServerClient();
  const adminSupabase = createSupabaseAdminClient();

  if (!serverSupabase || !adminSupabase) {
    return {
      errorResponse: NextResponse.json(
        {
          error:
            "Supabase credentials or SUPABASE_SERVICE_ROLE_KEY are not configured.",
        },
        { status: 503 }
      ),
    };
  }

  const {
    data: { user },
  } = await serverSupabase.auth.getUser();

  if (!user?.email) {
    return {
      errorResponse: NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      ),
    };
  }

  const { data: callerRecord, error } = await adminSupabase
    .from("authorized_admins")
    .select("id, email, role")
    .ilike("email", user.email)
    .maybeSingle();

  if (error || !callerRecord || callerRecord.role !== "owner") {
    return {
      errorResponse: NextResponse.json(
        { error: "Only portfolio owners can manage admin access." },
        { status: 403 }
      ),
    };
  }

  return { adminSupabase, caller: callerRecord };
}

export async function POST(request: NextRequest) {
  const auth = await requireOwner();
  if ("errorResponse" in auth) return auth.errorResponse;

  const { adminSupabase, caller } = auth;

  try {
    const body = (await request.json()) as {
      email?: string;
      role?: AdminRole;
      sendInviteEmail?: boolean;
    };

    const email = (body.email ?? "").trim().toLowerCase();
    const role: AdminRole = body.role === "owner" ? "owner" : "editor";

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    const { data: savedAdmin, error: upsertError } = await adminSupabase
      .from("authorized_admins")
      .upsert(
        {
          email,
          role,
          invited_by: caller.email,
        },
        { onConflict: "email" }
      )
      .select()
      .single();

    if (upsertError) {
      return NextResponse.json(
        { error: upsertError.message },
        { status: 400 }
      );
    }

    let inviteStatus = "Authorized in access table.";
    if (body.sendInviteEmail !== false) {
      const origin = request.nextUrl.origin;
      const { error: inviteError } =
        await adminSupabase.auth.admin.inviteUserByEmail(email, {
          redirectTo: `${origin}/admin/login`,
        });

      if (inviteError) {
        if (inviteError.message.toLowerCase().includes("already")) {
          inviteStatus =
            "Access granted. User already has an Auth account and can sign in immediately.";
        } else {
          inviteStatus = `Access saved, though email invite returned: ${inviteError.message}`;
        }
      } else {
        inviteStatus = "Invitation email sent and admin role assigned.";
      }
    }

    return NextResponse.json({
      admin: savedAdmin,
      message: inviteStatus,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to invite collaborator.",
      },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  const auth = await requireOwner();
  if ("errorResponse" in auth) return auth.errorResponse;

  const { adminSupabase, caller } = auth;

  try {
    const body = (await request.json()) as { id?: string; role?: AdminRole };
    if (!body.id || (body.role !== "owner" && body.role !== "editor")) {
      return NextResponse.json(
        { error: "Valid admin id and role ('owner' or 'editor') required." },
        { status: 400 }
      );
    }

    if (body.id === caller.id && body.role !== "owner") {
      return NextResponse.json(
        { error: "You cannot demote your own owner account." },
        { status: 400 }
      );
    }

    const { data, error } = await adminSupabase
      .from("authorized_admins")
      .update({ role: body.role })
      .eq("id", body.id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ admin: data });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Update failed." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const auth = await requireOwner();
  if ("errorResponse" in auth) return auth.errorResponse;

  const { adminSupabase, caller } = auth;

  try {
    const body = (await request.json()) as { id?: string };
    if (!body.id) {
      return NextResponse.json({ error: "Admin id required." }, { status: 400 });
    }

    if (body.id === caller.id) {
      return NextResponse.json(
        { error: "You cannot remove your own active owner account." },
        { status: 400 }
      );
    }

    const { error } = await adminSupabase
      .from("authorized_admins")
      .delete()
      .eq("id", body.id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ deleted: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Delete failed." },
      { status: 500 }
    );
  }
}
