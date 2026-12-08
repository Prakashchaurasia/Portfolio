"use client";

import { Plus, Trash2, Upload } from "lucide-react";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { uploadPortfolioMedia } from "@/lib/supabase/storage";
import type { SelectedWorkItem } from "@/lib/supabase/types";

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
    setPreviewUrl(null);
    setFeedback("Case study added.");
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
          Selected Work (3D Carousel)
        </h2>
        <p className="mt-1 text-sm text-[#A8C5FF]/75">
          Manage case studies rendered in the 3D perspective carousel.
        </p>
      </div>

      {feedback && (
        <div className="rounded-xl border border-[#A8C5FF]/25 bg-[#060B19] px-4 py-2.5 text-xs font-mono text-[#A8C5FF]">
          {feedback}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex flex-col justify-between rounded-2xl border border-[#A8C5FF]/15 bg-[#060B19] p-5"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#A8C5FF]">
                  {item.category} · {item.year}
                </span>
                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  className="rounded-lg p-1.5 text-rose-300 hover:bg-rose-500/20"
                  title="Delete case study"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <h3 className="mt-2 font-serif text-2xl text-[#F5F5F0]">
                {item.title}
              </h3>
              <p className="mt-2 text-xs text-[#F5F5F0]/70 line-clamp-3">
                {item.description}
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between text-[11px] font-mono text-[#A8C5FF]/75">
              <span>{item.client_name}</span>
              <span>{item.impact_metric}</span>
            </div>
          </div>
        ))}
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
            placeholder="Category (e.g. FinTech Infrastructure)"
            className="rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-2 text-sm text-[#F5F5F0]"
          />
          <input
            type="text"
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            placeholder="Client / Studio"
            className="rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-2 text-sm text-[#F5F5F0]"
          />
          <input
            type="text"
            value={impactMetric}
            onChange={(e) => setImpactMetric(e.target.value)}
            placeholder="Impact Metric (e.g. 64% faster)"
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
            placeholder="Live Case Study URL"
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
