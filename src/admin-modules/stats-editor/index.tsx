"use client";

import { Loader2, Plus, RefreshCw, Save, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { CodingStatsSnapshot, StatMetric } from "@/lib/supabase/types";

interface StatsEditorProps {
  items: StatMetric[];
  onChange: (next: StatMetric[]) => void;
  codingStats: CodingStatsSnapshot;
  onCodingStatsChange: (next: CodingStatsSnapshot) => void;
}

export function StatsEditor({
  items,
  onChange,
  codingStats,
  onCodingStatsChange,
}: StatsEditorProps) {
  const [value, setValue] = useState("");
  const [label, setLabel] = useState("");
  const [sublabel, setSublabel] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [leetcodeHandle, setLeetcodeHandle] = useState(
    codingStats.leetcode_handle
  );
  const [codeforcesHandle, setCodeforcesHandle] = useState(
    codingStats.codeforces_handle
  );
  const [codechefHandle, setCodechefHandle] = useState(
    codingStats.codechef_handle
  );
  const [gfgHandle, setGfgHandle] = useState(codingStats.gfg_handle);
  const [syncing, setSyncing] = useState(false);
  const [syncFeedback, setSyncFeedback] = useState<string | null>(null);

  const handleSyncLive = async (event: FormEvent) => {
    event.preventDefault();
    setSyncing(true);
    setSyncFeedback(null);

    try {
      const res = await fetch("/api/coding-stats", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leetcode_handle: leetcodeHandle.trim(),
          codeforces_handle: codeforcesHandle.trim(),
          codechef_handle: codechefHandle.trim(),
          gfg_handle: gfgHandle.trim(),
        }),
      });

      const payload = (await res.json()) as CodingStatsSnapshot & {
        error?: string;
      };

      if (!res.ok) {
        throw new Error(payload.error || "Sync failed.");
      }

      onCodingStatsChange(payload);
      const syncedAt = payload.lastSyncedAt ?? payload.last_synced_at;
      const platformSummary = payload.platforms
        ? Object.entries(payload.platforms)
            .map(([k, v]) => `${k}:${v.status}`)
            .join(" · ")
        : `LC:${payload.sync_status?.leetcode ?? "cached"}`;
      setSyncFeedback(
        `Synced at ${new Date(syncedAt).toLocaleTimeString()} · ${platformSummary} · Total DSA: ${payload.total_dsa_solved}+`
      );
    } catch (err) {
      setSyncFeedback(
        err instanceof Error ? err.message : "Unable to sync coding stats."
      );
    } finally {
      setSyncing(false);
    }
  };

  const handleAdd = async (event: FormEvent) => {
    event.preventDefault();
    setFeedback(null);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    const { data, error } = await supabase
      .from("stats_metrics")
      .insert({
        value: value.trim(),
        label: label.trim(),
        sublabel: sublabel.trim(),
        display_order: items.length + 1,
      })
      .select()
      .single();

    if (error) {
      setFeedback(error.message);
      return;
    }

    onChange([...items, data as StatMetric]);
    setValue("");
    setLabel("");
    setSublabel("");
    setFeedback("Metric added.");
  };

  const handleUpdate = async (item: StatMetric) => {
    setBusyId(item.id);
    setFeedback(null);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    const { error } = await supabase
      .from("stats_metrics")
      .update({
        value: item.value,
        label: item.label,
        sublabel: item.sublabel,
        display_order: item.display_order,
      })
      .eq("id", item.id);

    setBusyId(null);
    setFeedback(error ? error.message : `Saved "${item.value}".`);
  };

  const handleDelete = async (id: string) => {
    setBusyId(id);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    const { error } = await supabase.from("stats_metrics").delete().eq("id", id);
    setBusyId(null);
    if (error) {
      setFeedback(error.message);
      return;
    }
    onChange(items.filter((item) => item.id !== id));
  };

  return (
    <div className="space-y-8">
      {/* Live Coding Profiles & Auto-Sync Panel */}
      <div className="rounded-2xl border border-[#A8C5FF]/20 bg-[#060B19] p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#A8C5FF]/15 pb-4">
          <div>
            <h2 className="font-serif text-3xl text-[#F5F5F0]">
              Live Coding Profiles &amp; Auto-Sync
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#A8C5FF]/75">
              Auto-refreshes hourly via <code>/api/coding-stats</code> and updates Hero, Arch Metrics, and CodeMedic.
            </p>
          </div>
          <span className="font-mono text-[11px] text-[#A8C5FF]/70">
            Last synced:{" "}
            {new Date(
              codingStats.lastSyncedAt ?? codingStats.last_synced_at
            ).toLocaleString()}
          </span>
        </div>

        {/* Live Snapshot Readout */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-[#A8C5FF]/15 bg-[#0C1429] p-3">
            <span className="font-mono text-[10px] uppercase text-[#A8C5FF]/70">
              LeetCode ({codingStats.sync_status?.leetcode ?? "cached"})
            </span>
            <p className="mt-1 font-serif text-2xl text-[#F5F5F0]">
              {codingStats.leetcode_solved}
            </p>
            <p className="font-mono text-[10px] text-[#A8C5FF]">
              {codingStats.leetcode_rating} Rating · {codingStats.leetcode_streak}d
            </p>
          </div>
          <div className="rounded-xl border border-[#A8C5FF]/15 bg-[#0C1429] p-3">
            <span className="font-mono text-[10px] uppercase text-[#A8C5FF]/70">
              Codeforces ({codingStats.sync_status?.codeforces ?? "cached"})
            </span>
            <p className="mt-1 font-serif text-2xl text-[#F5F5F0]">
              {codingStats.codeforces_solved}
            </p>
            <p className="font-mono text-[10px] text-[#A8C5FF]">
              {codingStats.codeforces_rating} · {codingStats.codeforces_rank}
            </p>
          </div>
          <div className="rounded-xl border border-[#A8C5FF]/15 bg-[#0C1429] p-3">
            <span className="font-mono text-[10px] uppercase text-[#A8C5FF]/70">
              CodeChef ({codingStats.sync_status?.codechef ?? "cached"})
            </span>
            <p className="mt-1 font-serif text-2xl text-[#F5F5F0]">
              {codingStats.codechef_solved}
            </p>
            <p className="font-mono text-[10px] text-[#A8C5FF]">
              {codingStats.codechef_rating} · {codingStats.codechef_stars}
            </p>
          </div>
          <div className="rounded-xl border border-[#A8C5FF]/15 bg-[#0C1429] p-3">
            <span className="font-mono text-[10px] uppercase text-[#A8C5FF]/70">
              GFG ({codingStats.sync_status?.gfg ?? "cached"})
            </span>
            <p className="mt-1 font-serif text-2xl text-[#F5F5F0]">
              {codingStats.gfg_solved}
            </p>
            <p className="font-mono text-[10px] text-[#A8C5FF]">
              Score {codingStats.gfg_score} · Total {codingStats.total_dsa_solved}
            </p>
          </div>
        </div>

        <form onSubmit={handleSyncLive} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-[#A8C5FF]">
                LeetCode Handle
              </label>
              <input
                type="text"
                value={leetcodeHandle}
                onChange={(e) => setLeetcodeHandle(e.target.value)}
                className="w-full rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-2 text-xs text-[#F5F5F0]"
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-[#A8C5FF]">
                Codeforces Handle
              </label>
              <input
                type="text"
                value={codeforcesHandle}
                onChange={(e) => setCodeforcesHandle(e.target.value)}
                className="w-full rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-2 text-xs text-[#F5F5F0]"
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-[#A8C5FF]">
                CodeChef Handle
              </label>
              <input
                type="text"
                value={codechefHandle}
                onChange={(e) => setCodechefHandle(e.target.value)}
                className="w-full rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-2 text-xs text-[#F5F5F0]"
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-[#A8C5FF]">
                GFG Handle
              </label>
              <input
                type="text"
                value={gfgHandle}
                onChange={(e) => setGfgHandle(e.target.value)}
                className="w-full rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-2 text-xs text-[#F5F5F0]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            {syncFeedback ? (
              <span className="font-mono text-xs text-emerald-300">
                {syncFeedback}
              </span>
            ) : (
              <span className="font-mono text-xs text-[#F5F5F0]/50">
                Uses Promise.allSettled() with Supabase cache fallback.
              </span>
            )}

            <button
              type="submit"
              disabled={syncing}
              className="inline-flex items-center gap-2 rounded-full bg-[#1D5BFF] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#3770FF] disabled:opacity-50"
            >
              {syncing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <RefreshCw className="h-3.5 w-3.5" />
              )}
              <span>{syncing ? "Syncing..." : "Sync Live Stats Now"}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Custom Arch Metric Cards */}
      <div className="space-y-4">
        <div className="border-b border-[#A8C5FF]/15 pb-3">
          <h3 className="font-serif text-2xl text-[#F5F5F0]">
            Arch Portal Metric Cards
          </h3>
          <p className="mt-1 text-xs text-[#A8C5FF]/75">
            Top 3 metrics flank the Scroll-Expanding Arch Portal. LeetCode &amp; Total DSA cards bind automatically to live synced counts.
          </p>
        </div>

        {feedback && (
          <div className="rounded-xl border border-[#A8C5FF]/25 bg-[#060B19] px-4 py-2.5 text-xs font-mono text-[#A8C5FF]">
            {feedback}
          </div>
        )}

        <div className="space-y-3">
          {items.map((item, idx) => (
            <div
              key={item.id}
              className="grid grid-cols-1 gap-3 rounded-2xl border border-[#A8C5FF]/15 bg-[#060B19] p-4 sm:grid-cols-12 items-center"
            >
              <input
                type="text"
                value={item.value}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = { ...item, value: e.target.value };
                  onChange(next);
                }}
                className="sm:col-span-2 rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-2 text-sm text-[#F5F5F0]"
                placeholder="600+"
              />
              <input
                type="text"
                value={item.label}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = { ...item, label: e.target.value };
                  onChange(next);
                }}
                className="sm:col-span-4 rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-2 text-sm text-[#F5F5F0]"
                placeholder="Label"
              />
              <input
                type="text"
                value={item.sublabel}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = { ...item, sublabel: e.target.value };
                  onChange(next);
                }}
                className="sm:col-span-4 rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-2 text-sm text-[#F5F5F0]"
                placeholder="Sublabel"
              />
              <div className="sm:col-span-2 flex justify-end gap-2">
                <button
                  type="button"
                  disabled={busyId === item.id}
                  onClick={() => handleUpdate(item)}
                  className="rounded-xl bg-[#1D5BFF] p-2 text-white hover:bg-[#3770FF]"
                  title="Save metric"
                >
                  <Save className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  disabled={busyId === item.id}
                  onClick={() => handleDelete(item.id)}
                  className="rounded-xl border border-rose-400/30 p-2 text-rose-300 hover:bg-rose-500/20"
                  title="Delete metric"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={handleAdd}
          className="grid grid-cols-1 gap-3 rounded-2xl border border-dashed border-[#A8C5FF]/30 bg-[#060B19]/60 p-4 sm:grid-cols-12 items-center"
        >
          <input
            type="text"
            required
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Value (e.g. 600+)"
            className="sm:col-span-2 rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-2 text-sm text-[#F5F5F0]"
          />
          <input
            type="text"
            required
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Metric Label"
            className="sm:col-span-4 rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-2 text-sm text-[#F5F5F0]"
          />
          <input
            type="text"
            value={sublabel}
            onChange={(e) => setSublabel(e.target.value)}
            placeholder="Sublabel"
            className="sm:col-span-4 rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-2 text-sm text-[#F5F5F0]"
          />
          <button
            type="submit"
            className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#1D5BFF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3770FF]"
          >
            <Plus className="h-4 w-4" />
            <span>Add</span>
          </button>
        </form>
      </div>
    </div>
  );
}
