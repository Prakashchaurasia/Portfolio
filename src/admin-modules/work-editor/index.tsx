"use client";

import { Plus, Save, Trash2, Upload } from "lucide-react";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { uploadPortfolioMedia } from "@/lib/supabase/storage";
import type { ProjectDeepDive, SelectedWorkItem } from "@/lib/supabase/types";

interface WorkEditorProps {
  items: SelectedWorkItem[];
  onChange: (next: SelectedWorkItem[]) => void;
}

export function WorkEditor({ items, onChange }: WorkEditorProps) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [clientName, setClientName] = useState("");
  const [year, setYear] = useState("2026");
  const [impactMetric, setImpactMetric] = useState("");
  const [caseStudyUrl, setCaseStudyUrl] = useState("#projects");
  const [accentColor, setAccentColor] = useState("#1D5BFF");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const [deepBadge, setDeepBadge] = useState("");
  const [deepProblem, setDeepProblem] = useState("");
  const [deepArch, setDeepArch] = useState("");
  const [deepFeatures, setDeepFeatures] = useState("");
  const [deepRole, setDeepRole] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const url = await uploadPortfolioMedia(file, "work");
      setPreviewUrl(url);
      setFeedback("Case study cover uploaded.");
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Upload failed.");
    }
  };

  const handleCreate = async (event: FormEvent) => {
    event.preventDefault();
    setFeedback(null);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    const deepDive: ProjectDeepDive | null =
      deepProblem.trim() || deepFeatures.trim()
        ? {
            badge: deepBadge.trim() || impactMetric.trim() || category.trim(),
            problem_vision: deepProblem.trim() || description.trim(),
            architecture_summary: deepArch.trim() || description.trim(),
            tech_stack: [category.trim().toUpperCase()],
            features: deepFeatures
              .split("\n")
              .map((s) => s.trim())
              .filter(Boolean),
            my_role_takeaways: deepRole
              .split("\n")
              .map((s) => s.trim())
              .filter(Boolean),
            github_url: caseStudyUrl.trim(),
          }
        : null;

    const { data, error } = await supabase
      .from("selected_work")
      .insert({
        title: title.trim(),
        category: category.trim(),
        description: description.trim(),
        client_name: clientName.trim(),
        year: year.trim(),
        impact_metric: impactMetric.trim(),
        case_study_url: caseStudyUrl.trim() || "#projects",
        accent_color: accentColor,
        preview_image_url: previewUrl,
        deep_dive: deepDive,
        display_order: items.length + 1,
      })
      .select()
      .single();

    if (error) {
      setFeedback(error.message);
      return;
    }

    onChange([...items, data as SelectedWorkItem]);
    setTitle("");
    setCategory("");
    setDescription("");
    setClientName("");
    setImpactMetric("");
    setDeepBadge("");
    setDeepProblem("");
    setDeepArch("");
    setDeepFeatures("");
    setDeepRole("");
    setPreviewUrl(null);
    setFeedback("Case study added.");
  };

  const handleSaveItem = async (item: SelectedWorkItem) => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    const { error } = await supabase
      .from("selected_work")
      .update({
        title: item.title,
        category: item.category,
        description: item.description,
        case_study_url: item.case_study_url,
        impact_metric: item.impact_metric,
        deep_dive: item.deep_dive ?? null,
      })
      .eq("id", item.id);

    setFeedback(error ? error.message : `Saved "${item.title}" modal & card.`);
    if (!error) setEditingId(null);
  };

  const handleDelete = async (id: string) => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const { error } = await supabase.from("selected_work").delete().eq("id", id);
    if (error) {
      setFeedback(error.message);
      return;
    }
    onChange(items.filter((i) => i.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#A8C5FF]/15 pb-4">
        <h2 className="font-serif text-3xl text-[#F5F5F0]">
          Selected Work (3D Carousel &amp; Modal)
        </h2>
        <p className="mt-1 text-sm text-[#A8C5FF]/75">
          Manage case studies and their 3D Showcase Modal problem, architecture, and feature lists.
        </p>
      </div>

      {feedback && (
        <div className="rounded-xl border border-[#A8C5FF]/25 bg-[#060B19] px-4 py-2.5 text-xs font-mono text-[#A8C5FF]">
          {feedback}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4">
        {items.map((item, idx) => {
          const isEditing = editingId === item.id;
          const dive = item.deep_dive ?? {
            badge: item.impact_metric || item.category,
            problem_vision: item.description,
            architecture_summary: "",
            tech_stack: [],
            features: [],
            my_role_takeaways: [],
            github_url: item.case_study_url,
          };

          return (
            <div
              key={item.id}
              className="rounded-2xl border border-[#A8C5FF]/15 bg-[#060B19] p-5 space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[#A8C5FF]">
                    {item.category} · {item.year}
                  </span>
                  <h3 className="mt-1 font-serif text-2xl text-[#F5F5F0]">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#F5F5F0]/70">
                    {item.description}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingId(isEditing ? null : item.id)}
                    className="rounded-xl border border-[#A8C5FF]/25 px-3 py-1.5 font-mono text-[11px] text-[#A8C5FF] hover:border-[#1D5BFF]"
                  >
                    {isEditing ? "Close" : "Edit 3D Modal"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="rounded-lg p-1.5 text-rose-300 hover:bg-rose-500/20"
                    title="Delete case study"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {isEditing && (
                <div className="space-y-3 border-t border-[#A8C5FF]/15 pt-4">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      value={dive.badge}
                      onChange={(e) => {
                        const next = [...items];
                        next[idx] = {
                          ...item,
                          deep_dive: { ...dive, badge: e.target.value },
                        };
                        onChange(next);
                      }}
                      placeholder="3D Modal Badge"
                      className="rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-2 text-xs text-[#F5F5F0]"
                    />
                    <input
                      type="text"
                      value={dive.github_url ?? ""}
                      onChange={(e) => {
                        const next = [...items];
                        next[idx] = {
                          ...item,
                          deep_dive: { ...dive, github_url: e.target.value },
                        };
                        onChange(next);
                      }}
                      placeholder="GitHub Repo URL"
                      className="rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-2 text-xs text-[#F5F5F0]"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={dive.problem_vision}
                    onChange={(e) => {
                      const next = [...items];
                      next[idx] = {
                        ...item,
                        deep_dive: { ...dive, problem_vision: e.target.value },
                      };
                      onChange(next);
                    }}
                    placeholder="Problem & Vision..."
                    className="w-full rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-2 text-xs text-[#F5F5F0]"
                  />
                  <textarea
                    rows={2}
                    value={dive.architecture_summary}
                    onChange={(e) => {
                      const next = [...items];
                      next[idx] = {
                        ...item,
                        deep_dive: {
                          ...dive,
                          architecture_summary: e.target.value,
                        },
                      };
                      onChange(next);
                    }}
                    placeholder="System Architecture..."
                    className="w-full rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-2 text-xs text-[#F5F5F0]"
                  />
                  <textarea
                    rows={3}
                    value={(dive.features ?? []).join("\n")}
                    onChange={(e) => {
                      const next = [...items];
                      next[idx] = {
                        ...item,
                        deep_dive: {
                          ...dive,
                          features: e.target.value
                            .split("\n")
                            .map((s) => s.trim())
                            .filter(Boolean),
                        },
                      };
                      onChange(next);
                    }}
                    placeholder="Features (one per line)"
                    className="w-full rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-2 text-xs text-[#F5F5F0]"
                  />
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleSaveItem(items[idx])}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#1D5BFF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3770FF]"
                    >
                      <Save className="h-3.5 w-3.5" />
                      <span>Save Changes</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <form
        onSubmit={handleCreate}
        className="space-y-4 rounded-2xl border border-dashed border-[#A8C5FF]/30 bg-[#060B19]/60 p-5"
      >
        <h3 className="font-mono text-xs uppercase tracking-wider text-[#A8C5FF]">
          Add New Case Study
        </h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Project Title"
            className="rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-2 text-sm text-[#F5F5F0]"
          />
          <input
            type="text"
            required
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Category (e.g. AI & DSA Platform)"
            className="rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-2 text-sm text-[#F5F5F0]"
          />
          <input
            type="text"
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            placeholder="Client / Hackathon"
            className="rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-2 text-sm text-[#F5F5F0]"
          />
          <input
            type="text"
            value={impactMetric}
            onChange={(e) => setImpactMetric(e.target.value)}
            placeholder="Impact Metric (e.g. Top 100 / 1,000+)"
            className="rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-2 text-sm text-[#F5F5F0]"
          />
          <input
            type="text"
            value={year}
            onChange={(e) => setYear(e.target.value)}
            placeholder="Year"
            className="rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-2 text-sm text-[#F5F5F0]"
          />
          <input
            type="text"
            value={caseStudyUrl}
            onChange={(e) => setCaseStudyUrl(e.target.value)}
            placeholder="GitHub / Case Study URL"
            className="rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-2 text-sm text-[#F5F5F0]"
          />
        </div>
        <textarea
          rows={2}
          required
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Concise case study summary..."
          className="w-full rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-2 text-sm text-[#F5F5F0]"
        />

        <div className="space-y-2 border-t border-[#A8C5FF]/15 pt-3">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[#A8C5FF]/70">
            Optional 3D Modal Deep-Dive Details
          </p>
          <input
            type="text"
            value={deepBadge}
            onChange={(e) => setDeepBadge(e.target.value)}
            placeholder="3D Modal Achievement Badge"
            className="w-full rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-2 text-xs text-[#F5F5F0]"
          />
          <textarea
            rows={2}
            value={deepProblem}
            onChange={(e) => setDeepProblem(e.target.value)}
            placeholder="Problem & Vision..."
            className="w-full rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-2 text-xs text-[#F5F5F0]"
          />
          <textarea
            rows={2}
            value={deepArch}
            onChange={(e) => setDeepArch(e.target.value)}
            placeholder="System Architecture..."
            className="w-full rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-2 text-xs text-[#F5F5F0]"
          />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <textarea
              rows={2}
              value={deepFeatures}
              onChange={(e) => setDeepFeatures(e.target.value)}
              placeholder="Features (one per line)"
              className="rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-2 text-xs text-[#F5F5F0]"
            />
            <textarea
              rows={2}
              value={deepRole}
              onChange={(e) => setDeepRole(e.target.value)}
              placeholder="My Role & Takeaways (one per line)"
              className="rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-2 text-xs text-[#F5F5F0]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#A8C5FF]/25 px-3.5 py-1.5 text-xs text-[#A8C5FF]">
              <Upload className="h-3.5 w-3.5" />
              <span>{previewUrl ? "Image Ready" : "Upload Preview Image"}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleUpload}
                className="hidden"
              />
            </label>
            <input
              type="color"
              value={accentColor}
              onChange={(e) => setAccentColor(e.target.value)}
              className="h-8 w-10 rounded cursor-pointer bg-transparent"
              title="Accent color"
            />
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-full bg-[#1D5BFF] px-5 py-2 text-xs font-semibold text-white hover:bg-[#3770FF]"
          >
            <Plus className="h-4 w-4" />
            <span>Add Case Study</span>
          </button>
        </div>
      </form>
    </div>
  );
}
