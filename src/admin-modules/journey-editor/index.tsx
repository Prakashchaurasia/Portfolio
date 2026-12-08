"use client";

import { Plus, Trash2, Upload } from "lucide-react";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { uploadPortfolioMedia } from "@/lib/supabase/storage";
import type {
  JourneyGalleryItem,
  JourneyItem,
  JourneyKind,
} from "@/lib/supabase/types";

interface JourneyEditorProps {
  items: JourneyItem[];
  onChange: (next: JourneyItem[]) => void;
}

export function JourneyEditor({ items, onChange }: JourneyEditorProps) {
  const [year, setYear] = useState("2026");
  const [title, setTitle] = useState("");
  const [organization, setOrganization] = useState("");
  const [location, setLocation] = useState("");
  const [kind, setKind] = useState<JourneyKind>("experience");
  const [description, setDescription] = useState("");
  const [highlightsRaw, setHighlightsRaw] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [galleryRaw, setGalleryRaw] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleUploadImage = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const publicUrl = await uploadPortfolioMedia(file, "journey");
      setImageUrl(publicUrl);
      setFeedback("Event image uploaded to portfolio-media bucket.");
    } catch (err) {
      setFeedback(
        err instanceof Error ? err.message : "Failed to upload event image."
      );
    }
  };

  const handleAdd = async (event: FormEvent) => {
    event.preventDefault();
    setFeedback(null);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    const highlights = highlightsRaw
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

    const gallery: JourneyGalleryItem[] = galleryRaw
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [src, caption] = line.split("|").map((p) => p.trim());
        return {
          src,
          caption: caption || title.trim(),
        };
      });

    const { data, error } = await supabase
      .from("journey_items")
      .insert({
        year: year.trim(),
        title: title.trim(),
        organization: organization.trim(),
        location: location.trim(),
        kind,
        description: description.trim(),
        highlights,
        image_url: imageUrl.trim() || null,
        gallery,
        display_order: items.length + 1,
      })
      .select()
      .single();

    if (error) {
      setFeedback(error.message);
      return;
    }

    onChange([...items, data as JourneyItem]);
    setTitle("");
    setOrganization("");
    setLocation("");
    setDescription("");
    setHighlightsRaw("");
    setImageUrl("");
    setGalleryRaw("");
    setFeedback("Journey milestone added.");
  };

  const handleUpdateImageUrl = async (item: JourneyItem, nextUrl: string) => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    const { error } = await supabase
      .from("journey_items")
      .update({ image_url: nextUrl.trim() || null })
      .eq("id", item.id);

    if (error) {
      setFeedback(error.message);
      return;
    }

    onChange(
      items.map((j) =>
        j.id === item.id ? { ...j, image_url: nextUrl.trim() || null } : j
      )
    );
    setFeedback(`Updated image for ${item.year}.`);
  };

  const handleDelete = async (id: string) => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const { error } = await supabase.from("journey_items").delete().eq("id", id);
    if (error) {
      setFeedback(error.message);
      return;
    }
    onChange(items.filter((j) => j.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#A8C5FF]/15 pb-4">
        <h2 className="font-serif text-3xl text-[#F5F5F0]">
          Journey Dial &amp; Event Galleries
        </h2>
        <p className="mt-1 text-sm text-[#A8C5FF]/75">
          Manage chronological entries, primary event images, and hackathon photo galleries plotted on the radial dial.
        </p>
      </div>

      {feedback && (
        <div className="rounded-xl border border-[#A8C5FF]/25 bg-[#060B19] px-4 py-2.5 text-xs font-mono text-[#A8C5FF]">
          {feedback}
        </div>
      )}

      <div className="space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="space-y-3 rounded-2xl border border-[#A8C5FF]/15 bg-[#060B19] p-4"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="font-mono text-xs text-[#1D5BFF]">
                  {item.year} · {item.kind.toUpperCase()}
                </span>
                <h3 className="font-serif text-2xl text-[#F5F5F0]">
                  {item.title}
                </h3>
                <p className="text-xs text-[#A8C5FF]/80">
                  {item.organization} {item.location ? `· ${item.location}` : ""}
                </p>
                <p className="mt-1.5 text-xs text-[#F5F5F0]/65">
                  {item.description}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(item.id)}
                className="rounded-xl border border-rose-400/30 p-2 text-rose-300 hover:bg-rose-500/20"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 border-t border-[#A8C5FF]/10 pt-3">
              <input
                type="text"
                defaultValue={item.image_url ?? ""}
                onBlur={(e) => {
                  if (e.target.value !== (item.image_url ?? "")) {
                    handleUpdateImageUrl(item, e.target.value);
                  }
                }}
                placeholder="Primary event image URL (e.g. /images/event-team-coding.jpeg)"
                className="flex-1 rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-1.5 text-xs text-[#F5F5F0]"
              />
              {item.gallery && item.gallery.length > 0 && (
                <span className="rounded-full bg-[#1D5BFF]/20 px-2.5 py-1 font-mono text-[10px] text-[#A8C5FF]">
                  {item.gallery.length} gallery photos
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      <form
        onSubmit={handleAdd}
        className="space-y-3 rounded-2xl border border-dashed border-[#A8C5FF]/30 bg-[#060B19]/60 p-5"
      >
        <h3 className="font-mono text-xs uppercase tracking-wider text-[#A8C5FF]">
          Add Milestone
        </h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <input
            type="text"
            required
            value={year}
            onChange={(e) => setYear(e.target.value)}
            placeholder="Year (e.g. 2026)"
            className="rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-2 text-sm text-[#F5F5F0]"
          />
          <select
            value={kind}
            onChange={(e) => setKind(e.target.value as JourneyKind)}
            className="rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-2 text-sm text-[#F5F5F0]"
          >
            <option value="experience">Experience</option>
            <option value="education">Education</option>
          </select>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Location"
            className="rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-2 text-sm text-[#F5F5F0]"
          />
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Role or Degree Title"
            className="rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-2 text-sm text-[#F5F5F0]"
          />
          <input
            type="text"
            required
            value={organization}
            onChange={(e) => setOrganization(e.target.value)}
            placeholder="Company or University"
            className="rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-2 text-sm text-[#F5F5F0]"
          />
        </div>
        <textarea
          rows={2}
          required
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Summary..."
          className="w-full rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-2 text-sm text-[#F5F5F0]"
        />
        <textarea
          rows={2}
          value={highlightsRaw}
          onChange={(e) => setHighlightsRaw(e.target.value)}
          placeholder="Key highlights (one per line)"
          className="w-full rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-2 text-sm text-[#F5F5F0]"
        />
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="Primary Event Image URL (optional)"
            className="flex-1 rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-2 text-xs text-[#F5F5F0]"
          />
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#A8C5FF]/25 px-3.5 py-2 text-xs text-[#A8C5FF] hover:border-[#1D5BFF]">
            <Upload className="h-3.5 w-3.5" />
            <span>Upload Photo</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleUploadImage}
              className="hidden"
            />
          </label>
        </div>
        <textarea
          rows={2}
          value={galleryRaw}
          onChange={(e) => setGalleryRaw(e.target.value)}
          placeholder="Optional gallery items (one per line: /images/photo.jpeg | Caption)"
          className="w-full rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-2 text-xs text-[#F5F5F0]"
        />
        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-full bg-[#1D5BFF] px-5 py-2 text-xs font-semibold text-white hover:bg-[#3770FF]"
          >
            <Plus className="h-4 w-4" />
            <span>Add Milestone</span>
          </button>
        </div>
      </form>
    </div>
  );
}
