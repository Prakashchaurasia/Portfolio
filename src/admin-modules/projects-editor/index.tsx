"use client";

import { Plus, Save, Trash2, Upload } from "lucide-react";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { uploadPortfolioMedia } from "@/lib/supabase/storage";
import type {
  FeaturedProjectItem,
  ProjectDeepDive,
  ProjectPreviewType,
} from "@/lib/supabase/types";

interface ProjectsEditorProps {
  items: FeaturedProjectItem[];
  onChange: (next: FeaturedProjectItem[]) => void;
}

export function ProjectsEditor({ items, onChange }: ProjectsEditorProps) {
  const [title, setTitle] = useState("");
  const [tagline, setTagline] = useState("");
  const [problemSummary, setProblemSummary] = useState("");
  const [techStackRaw, setTechStackRaw] = useState("REACT.JS, VITE, SUPABASE");
  const [githubUrl, setGithubUrl] = useState("https://github.com/Prakashchaurasia");
  const [liveUrl, setLiveUrl] = useState("");
  const [previewType, setPreviewType] = useState<ProjectPreviewType>("pipeline");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [deepBadge, setDeepBadge] = useState("");
  const [deepArch, setDeepArch] = useState("");
  const [deepFeatures, setDeepFeatures] = useState("");
  const [deepRole, setDeepRole] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const url = await uploadPortfolioMedia(file, "projects");
      setPreviewUrl(url);
      setPreviewType("image");
      setFeedback("Project preview uploaded.");
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Upload failed.");
    }
  };

  const handleCreate = async (event: FormEvent) => {
    event.preventDefault();
    setFeedback(null);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    const techStack = techStackRaw
      .split(",")
      .map((s) => s.trim().toUpperCase())
      .filter(Boolean);

    const deepDive: ProjectDeepDive | null =
      deepArch.trim() || deepFeatures.trim()
        ? {
            badge: deepBadge.trim() || tagline.trim(),
            problem_vision: problemSummary.trim(),
            architecture_summary: deepArch.trim() || problemSummary.trim(),
            tech_stack: techStack,
            features: deepFeatures
              .split("\n")
              .map((s) => s.trim())
              .filter(Boolean),
            my_role_takeaways: deepRole
              .split("\n")
              .map((s) => s.trim())
              .filter(Boolean),
            github_url: githubUrl.trim(),
            live_url: liveUrl.trim(),
          }
        : null;

    const { data, error } = await supabase
      .from("featured_projects")
      .insert({
        title: title.trim(),
        tagline: tagline.trim(),
        problem_summary: problemSummary.trim(),
        tech_stack: techStack,
        github_url: githubUrl.trim(),
        live_url: liveUrl.trim(),
        preview_type: previewType,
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

    onChange([...items, data as FeaturedProjectItem]);
    setTitle("");
    setTagline("");
    setProblemSummary("");
    setLiveUrl("");
    setDeepBadge("");
    setDeepArch("");
    setDeepFeatures("");
    setDeepRole("");
    setPreviewUrl(null);
    setFeedback("Project added.");
  };

  const handleSaveProject = async (proj: FeaturedProjectItem) => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    const { error } = await supabase
      .from("featured_projects")
      .update({
        title: proj.title,
        tagline: proj.tagline,
        problem_summary: proj.problem_summary,
        github_url: proj.github_url,
        live_url: proj.live_url,
        deep_dive: proj.deep_dive ?? null,
      })
      .eq("id", proj.id);

    setFeedback(error ? error.message : `Saved "${proj.title}" modal details.`);
    if (!error) setEditingId(null);
  };

  const handleDelete = async (id: string) => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const { error } = await supabase
      .from("featured_projects")
      .delete()
      .eq("id", id);
    if (error) {
      setFeedback(error.message);
      return;
    }
    onChange(items.filter((p) => p.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#A8C5FF]/15 pb-4">
        <h2 className="font-serif text-3xl text-[#F5F5F0]">
          Featured Code Projects &amp; 3D Modals
        </h2>
        <p className="mt-1 text-sm text-[#A8C5FF]/75">
          Configure interactive preview panels and full 3D showcase modal details.
        </p>
      </div>

      {feedback && (
        <div className="rounded-xl border border-[#A8C5FF]/25 bg-[#060B19] px-4 py-2.5 text-xs font-mono text-[#A8C5FF]">
          {feedback}
        </div>
      )}

      <div className="space-y-3">
        {items.map((proj, idx) => {
          const isEditing = editingId === proj.id;
          const dive = proj.deep_dive ?? {
            badge: proj.tagline,
            problem_vision: proj.problem_summary,
            architecture_summary: "",
            tech_stack: proj.tech_stack,
            features: [],
            my_role_takeaways: [],
            github_url: proj.github_url,
            live_url: proj.live_url,
          };

          return (
            <div
              key={proj.id}
              className="rounded-2xl border border-[#A8C5FF]/15 bg-[#060B19] p-4 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#1D5BFF]">
                    Preview: {proj.preview_type}
                  </span>
                  <h3 className="font-serif text-2xl text-[#F5F5F0]">
                    {proj.title}
                  </h3>
                  <p className="text-xs text-[#F5F5F0]/65">{proj.tagline}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingId(isEditing ? null : proj.id)}
                    className="rounded-xl border border-[#A8C5FF]/25 px-3 py-1.5 font-mono text-[11px] text-[#A8C5FF] hover:border-[#1D5BFF]"
                  >
                    {isEditing ? "Close" : "Edit 3D Modal"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(proj.id)}
                    className="rounded-xl border border-rose-400/30 p-2 text-rose-300 hover:bg-rose-500/20"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {isEditing && (
                <div className="space-y-3 border-t border-[#A8C5FF]/15 pt-4">
                  <input
                    type="text"
                    value={dive.badge}
                    onChange={(e) => {
                      const next = [...items];
                      next[idx] = {
                        ...proj,
                        deep_dive: { ...dive, badge: e.target.value },
                      };
                      onChange(next);
                    }}
                    placeholder="Achievement / Status Badge"
                    className="w-full rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-2 text-xs text-[#F5F5F0]"
                  />
                  <textarea
                    rows={2}
                    value={dive.problem_vision}
                    onChange={(e) => {
                      const next = [...items];
                      next[idx] = {
                        ...proj,
                        deep_dive: { ...dive, problem_vision: e.target.value },
                      };
                      onChange(next);
                    }}
                    placeholder="Problem & Vision"
                    className="w-full rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-2 text-xs text-[#F5F5F0]"
                  />
                  <textarea
                    rows={2}
                    value={dive.architecture_summary}
                    onChange={(e) => {
                      const next = [...items];
                      next[idx] = {
                        ...proj,
                        deep_dive: {
                          ...dive,
                          architecture_summary: e.target.value,
                        },
                      };
                      onChange(next);
                    }}
                    placeholder="System Architecture Summary"
                    className="w-full rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-2 text-xs text-[#F5F5F0]"
                  />
                  <textarea
                    rows={3}
                    value={(dive.features ?? []).join("\n")}
                    onChange={(e) => {
                      const next = [...items];
                      next[idx] = {
                        ...proj,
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
                  <textarea
                    rows={2}
                    value={(dive.my_role_takeaways ?? []).join("\n")}
                    onChange={(e) => {
                      const next = [...items];
                      next[idx] = {
                        ...proj,
                        deep_dive: {
                          ...dive,
                          my_role_takeaways: e.target.value
                            .split("\n")
                            .map((s) => s.trim())
                            .filter(Boolean),
                        },
                      };
                      onChange(next);
                    }}
                    placeholder="My Role & Takeaways (one per line)"
                    className="w-full rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-2 text-xs text-[#F5F5F0]"
                  />
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleSaveProject(items[idx])}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#1D5BFF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3770FF]"
                    >
                      <Save className="h-3.5 w-3.5" />
                      <span>Save Modal Details</span>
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
          Add Code Project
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
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            placeholder="Tagline"
            className="rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-2 text-sm text-[#F5F5F0]"
          />
          <input
            type="text"
            value={techStackRaw}
            onChange={(e) => setTechStackRaw(e.target.value)}
            placeholder="Tech Stack (comma separated)"
            className="rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-2 text-sm text-[#F5F5F0]"
          />
          <select
            value={previewType}
            onChange={(e) =>
              setPreviewType(e.target.value as ProjectPreviewType)
            }
            className="rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-2 text-sm text-[#F5F5F0]"
          >
            <option value="pipeline">DSA Diagnostic Dashboard</option>
            <option value="telemetry">Hospital / Telemetry Grid</option>
            <option value="heatmap">Release Risk Heatmap</option>
            <option value="image">Custom Uploaded Image</option>
          </select>
          <input
            type="url"
            value={githubUrl}
            onChange={(e) => setGithubUrl(e.target.value)}
            placeholder="GitHub URL"
            className="rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-2 text-sm text-[#F5F5F0]"
          />
          <input
            type="url"
            value={liveUrl}
            onChange={(e) => setLiveUrl(e.target.value)}
            placeholder="Live URL"
            className="rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-2 text-sm text-[#F5F5F0]"
          />
        </div>
        <textarea
          rows={2}
          required
          value={problemSummary}
          onChange={(e) => setProblemSummary(e.target.value)}
          placeholder="Engineering problem & architecture summary..."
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
            value={deepArch}
            onChange={(e) => setDeepArch(e.target.value)}
            placeholder="System Architecture Summary..."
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
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#A8C5FF]/25 px-3.5 py-1.5 text-xs text-[#A8C5FF]">
            <Upload className="h-3.5 w-3.5" />
            <span>{previewUrl ? "Custom Image Attached" : "Upload Screenshot"}</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleUpload}
              className="hidden"
            />
          </label>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-full bg-[#1D5BFF] px-5 py-2 text-xs font-semibold text-white hover:bg-[#3770FF]"
          >
            <Plus className="h-4 w-4" />
            <span>Add Project</span>
          </button>
        </div>
      </form>
    </div>
  );
}
