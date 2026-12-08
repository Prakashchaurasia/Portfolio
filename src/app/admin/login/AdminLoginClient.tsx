"use client";

import { ArrowLeft, KeyRound, Loader2, Mail } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  createSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";

interface LoginClientProps {
  setupRequired: boolean;
  unauthorizedError: boolean;
}

function AdminLoginForm({
  setupRequired,
  unauthorizedError,
}: LoginClientProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"password" | "magic">("password");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "info" | "error";
    text: string;
  } | null>(
    unauthorizedError
      ? {
          type: "error",
          text: "Your account is signed in, but its email is not listed in the authorized_admins table.",
        }
      : null
  );

  const configured = isSupabaseConfigured();

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setFeedback(null);

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setFeedback({
        type: "error",
        text: "Supabase environment variables are not configured yet.",
      });
      setLoading(false);
      return;
    }

    try {
      if (mode === "magic") {
        const { error } = await supabase.auth.signInWithOtp({
          email: email.trim(),
          options: {
            emailRedirectTo: `${window.location.origin}/admin`,
          },
        });
        if (error) throw error;
        setFeedback({
          type: "info",
          text: "Magic sign-in link sent! Check your inbox and open the link.",
        });
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;
        router.push("/admin");
        router.refresh();
      }
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Authentication failed.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#060B19] text-[#F5F5F0] flex flex-col justify-center px-4 py-12">
      <div className="mx-auto w-full max-w-md">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#A8C5FF] hover:text-white mb-8"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Portfolio</span>
        </Link>

        <div className="rounded-[2rem] border border-[#A8C5FF]/20 bg-[#0C1429] p-8 shadow-2xl">
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#1D5BFF]">
            Portfolio CMS
          </span>
          <h1 className="mt-2 font-serif text-4xl text-[#F5F5F0]">
            Admin <em className="italic text-[#A8C5FF]">Sign In</em>
          </h1>
          <p className="mt-2 text-sm text-[#F5F5F0]/65">
            Access is protected by Supabase Auth and the{" "}
            <code className="text-[#A8C5FF]">authorized_admins</code> policy.
          </p>

          {(setupRequired || !configured) && (
            <div className="mt-5 rounded-2xl border border-amber-400/30 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-200">
              <strong>Supabase Setup Required:</strong> Copy{" "}
              <code>.env.example</code> to <code>.env.local</code>, add your
              Supabase URL/keys, run <code>supabase/schema.sql</code>, and
              insert your email into <code>authorized_admins</code> as{" "}
              <code>owner</code>.
            </div>
          )}

          {feedback && (
            <div
              className={`mt-5 rounded-2xl border p-4 text-xs ${
                feedback.type === "error"
                  ? "border-rose-500/30 bg-rose-500/10 text-rose-300"
                  : "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
              }`}
            >
              {feedback.text}
            </div>
          )}

          <div className="mt-6 grid grid-cols-2 gap-2 rounded-full border border-[#A8C5FF]/15 bg-[#060B19] p-1">
            <button
              type="button"
              onClick={() => setMode("password")}
              className={`rounded-full py-2 font-mono text-xs transition ${
                mode === "password"
                  ? "bg-[#1D5BFF] text-white"
                  : "text-[#A8C5FF]/70 hover:text-white"
              }`}
            >
              Password
            </button>
            <button
              type="button"
              onClick={() => setMode("magic")}
              className={`rounded-full py-2 font-mono text-xs transition ${
                mode === "magic"
                  ? "bg-[#1D5BFF] text-white"
                  : "text-[#A8C5FF]/70 hover:text-white"
              }`}
            >
              Magic Link
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#A8C5FF]">
                Authorized Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-[#A8C5FF]/20 bg-[#060B19] px-4 py-2.5 text-sm text-[#F5F5F0] focus:border-[#1D5BFF] focus:outline-none"
              />
            </div>

            {mode === "password" && (
              <div>
                <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#A8C5FF]">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-[#A8C5FF]/20 bg-[#060B19] px-4 py-2.5 text-sm text-[#F5F5F0] focus:border-[#1D5BFF] focus:outline-none"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !configured}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1D5BFF] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#3770FF] disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : mode === "magic" ? (
                <Mail className="h-4 w-4" />
              ) : (
                <KeyRound className="h-4 w-4" />
              )}
              <span>
                {loading
                  ? "Authenticating..."
                  : mode === "magic"
                  ? "Send Magic Link"
                  : "Sign In to CMS"}
              </span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default AdminLoginForm;
