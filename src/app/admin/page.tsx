import { redirect } from "next/navigation";
import { getPortfolioData } from "@/lib/supabase/data";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  AdminRole,
  AuthorizedAdmin,
  ContactMessage,
} from "@/lib/supabase/types";
import { AdminDashboardClient } from "./AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    redirect("/admin/login?setup=required");
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.email) {
    redirect("/admin/login");
  }

  const { data: adminRecord } = await supabase
    .from("authorized_admins")
    .select("email, role")
    .ilike("email", user.email)
    .maybeSingle();

  if (!adminRecord) {
    redirect("/admin/login?error=unauthorized");
  }

  const [portfolioData, messagesRes, adminsRes] = await Promise.all([
    getPortfolioData(),
    supabase
      .from("contact_messages")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("authorized_admins")
      .select("*")
      .order("created_at", { ascending: true }),
  ]);

  return (
    <AdminDashboardClient
      initialData={portfolioData}
      initialMessages={(messagesRes.data as ContactMessage[] | null) ?? []}
      initialAdmins={(adminsRes.data as AuthorizedAdmin[] | null) ?? []}
      currentUserEmail={user.email}
      currentUserRole={(adminRecord.role as AdminRole) ?? "editor"}
    />
  );
}
