"use client";

import { Loader2, Shield, Trash2, UserPlus } from "lucide-react";
import { useState, type FormEvent } from "react";
import type { AdminRole, AuthorizedAdmin } from "@/lib/supabase/types";

interface AccessManagerProps {
  admins: AuthorizedAdmin[];
  currentUserEmail: string;
  currentUserRole: AdminRole;
  onChange: (next: AuthorizedAdmin[]) => void;
}

export function AccessManager({
  admins,
  currentUserEmail,
  currentUserRole,
  onChange,
}: AccessManagerProps) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<AdminRole>("editor");
  const [sendInviteEmail, setSendInviteEmail] = useState(true);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const isOwner = currentUserRole === "owner";

  const handleInvite = async (event: FormEvent) => {
    event.preventDefault();
    if (!isOwner) return;
    setLoading(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/admin/invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, role, sendInviteEmail }),
      });

      const payload = (await res.json()) as {
        admin?: AuthorizedAdmin;
        message?: string;
        error?: string;
      };

      if (!res.ok || !payload.admin) {
        throw new Error(payload.error || "Failed to invite admin.");
      }

      const existingIdx = admins.findIndex(
        (a) => a.email.toLowerCase() === payload.admin!.email.toLowerCase()
      );
      if (existingIdx >= 0) {
        const updated = [...admins];
        updated[existingIdx] = payload.admin;
        onChange(updated);
      } else {
        onChange([...admins, payload.admin]);
      }

      setEmail("");
      setFeedback({
        type: "success",
        text: payload.message || "Admin access granted.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Invite failed.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (admin: AuthorizedAdmin, nextRole: AdminRole) => {
    if (!isOwner) return;
    setFeedback(null);

    try {
      const res = await fetch("/api/admin/invite", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: admin.id, role: nextRole }),
      });

      const payload = (await res.json()) as {
        admin?: AuthorizedAdmin;
        error?: string;
      };
      if (!res.ok || !payload.admin) {
        throw new Error(payload.error || "Unable to update role.");
      }

      onChange(
        admins.map((a) => (a.id === admin.id ? payload.admin! : a))
      );
      setFeedback({
        type: "success",
        text: `Updated ${admin.email} to ${nextRole}.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Role update failed.",
      });
    }
  };

  const handleRemove = async (admin: AuthorizedAdmin) => {
    if (!isOwner) return;
    setFeedback(null);

    try {
      const res = await fetch("/api/admin/invite", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: admin.id }),
      });

      const payload = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(payload.error || "Unable to remove admin.");
      }

      onChange(admins.filter((a) => a.id !== admin.id));
      setFeedback({
        type: "success",
        text: `Revoked CMS access for ${admin.email}.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Delete failed.",
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#A8C5FF]/15 pb-4">
        <h2 className="font-serif text-3xl text-[#F5F5F0]">
          Shareable Admin Access Manager
        </h2>
        <p className="mt-1 text-sm text-[#A8C5FF]/75">
          Invite collaborators as <code className="text-[#F5F5F0]">owner</code> or{" "}
          <code className="text-[#F5F5F0]">editor</code> via server-side Supabase Auth invites.
        </p>
      </div>

      {!isOwner && (
        <div className="rounded-2xl border border-amber-400/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
          You are signed in as an <strong>editor</strong>. Only an{" "}
          <strong>owner</strong> can invite, modify, or revoke admin access.
        </div>
      )}

      {feedback && (
        <div
          className={`rounded-2xl border px-4 py-3 text-xs font-mono ${
            feedback.type === "success"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
              : "border-rose-500/30 bg-rose-500/10 text-rose-300"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Invite Form (Owner Only) */}
      {isOwner && (
        <form
          onSubmit={handleInvite}
          className="space-y-4 rounded-2xl border border-dashed border-[#A8C5FF]/30 bg-[#060B19]/70 p-5"
        >
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#A8C5FF]">
            <UserPlus className="h-4 w-4 text-[#1D5BFF]" />
            <span>Invite Collaborator</span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 items-center">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="collaborator@domain.com"
              className="sm:col-span-6 rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-4 py-2.5 text-sm text-[#F5F5F0]"
            />
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as AdminRole)}
              className="sm:col-span-3 rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-2.5 text-sm text-[#F5F5F0]"
            >
              <option value="editor">Editor (Content CMS)</option>
              <option value="owner">Owner (Full Access)</option>
            </select>
            <button
              type="submit"
              disabled={loading}
              className="sm:col-span-3 inline-flex items-center justify-center gap-2 rounded-xl bg-[#1D5BFF] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#3770FF] disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <UserPlus className="h-4 w-4" />
              )}
              <span>{loading ? "Inviting..." : "Grant & Invite"}</span>
            </button>
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-[#A8C5FF]/80 cursor-pointer">
            <input
              type="checkbox"
              checked={sendInviteEmail}
              onChange={(e) => setSendInviteEmail(e.target.checked)}
              className="rounded border-[#A8C5FF]/30 bg-[#0C1429]"
            />
            <span>Send Supabase Auth invitation email automatically</span>
          </label>
        </form>
      )}

      {/* Authorized Admins List */}
      <div className="space-y-3">
        {admins.map((admin) => {
          const isSelf =
            admin.email.toLowerCase() === currentUserEmail.toLowerCase();

          return (
            <div
              key={admin.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#A8C5FF]/15 bg-[#060B19] p-4"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1D5BFF]/20 text-[#A8C5FF]">
                  <Shield className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#F5F5F0]">
                    {admin.email}{" "}
                    {isSelf && (
                      <span className="ml-1.5 rounded-full bg-[#1D5BFF]/25 px-2 py-0.5 font-mono text-[10px] text-[#A8C5FF]">
                        You
                      </span>
                    )}
                  </p>
                  <p className="font-mono text-[11px] text-[#F5F5F0]/55">
                    Added {new Date(admin.created_at).toLocaleDateString()}
                    {admin.invited_by ? ` · Invited by ${admin.invited_by}` : ""}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {isOwner && !isSelf ? (
                  <>
                    <select
                      value={admin.role}
                      onChange={(e) =>
                        handleRoleChange(admin, e.target.value as AdminRole)
                      }
                      className="rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-1.5 font-mono text-xs text-[#F5F5F0]"
                    >
                      <option value="editor">editor</option>
                      <option value="owner">owner</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => handleRemove(admin)}
                      className="rounded-xl border border-rose-400/30 p-2 text-rose-300 hover:bg-rose-500/20"
                      title="Revoke access"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </>
                ) : (
                  <span className="rounded-full border border-[#A8C5FF]/20 px-3 py-1 font-mono text-xs uppercase text-[#A8C5FF]">
                    {admin.role}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
