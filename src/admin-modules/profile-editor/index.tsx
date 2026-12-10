"use client";

import { Loader2, Save, Upload } from "lucide-react";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { uploadPortfolioMedia } from "@/lib/supabase/storage";
import type { AboutMetaItem, ProfileSettings } from "@/lib/supabase/types";

interface ProfileEditorProps {
  initialProfile: ProfileSettings;
  onUpdated: (next: ProfileSettings) => void;
}

export function ProfileEditor({
  initialProfile,
  onUpdated,
}: ProfileEditorProps) {
  const [form, setForm] = useState<ProfileSettings>(initialProfile);
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<
    "hero_portrait_url" | "about_portrait_url" | "resume_url" | null
  >(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleUpload = async (
    event: ChangeEvent<HTMLInputElement>,
    field: "hero_portrait_url" | "about_portrait_url" | "resume_url"
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadingField(field);
    setFeedback(null);
    try {
      const folder = field === "resume_url" ? "resume" : "portraits";
      const publicUrl = await uploadPortfolioMedia(file, folder);
      setForm((prev) => ({ ...prev, [field]: publicUrl }));
      setFeedback(
        field === "resume_url"
          ? "Resume PDF uploaded to portfolio-media bucket. Save Profile to publish."
          : "Portrait uploaded to portfolio-media bucket. Save changes to persist."
      );
    } catch (err) {
      setFeedback(
        err instanceof Error ? err.message : "Failed to upload file."
      );
    } finally {
      setUploadingField(null);
    }
  };

  const updateMeta = (idx: number, key: keyof AboutMetaItem, value: string) => {
    setForm((prev) => {
      const nextMeta = [...(prev.about_meta ?? [])];
      while (nextMeta.length < 3) {
        nextMeta.push({ label: "", value: "" });
      }
      nextMeta[idx] = { ...nextMeta[idx], [key]: value };
      return { ...prev, about_meta: nextMeta };
    });
  };

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setFeedback(null);

    try {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) {
        throw new Error("Supabase is not configured.");
      }

      const payload = {
        ...form,
        id: 1,
        updated_at: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from("profile_settings")
        .upsert(payload, { onConflict: "id" })
        .select()
        .single();

      if (error) throw error;
      onUpdated(data as ProfileSettings);
      setFeedback("Profile settings saved to Supabase.");
    } catch (err) {
      setFeedback(
        err instanceof Error ? err.message : "Error saving profile settings."
      );
    } finally {
      setSaving(false);
    }
  };

  const metaItems = [0, 1, 2].map(
    (idx) => form.about_meta?.[idx] ?? { label: "", value: "" }
  );

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#A8C5FF]/15 pb-5">
        <div>
          <h2 className="font-serif text-3xl text-[#F5F5F0]">
            Profile, Hero &amp; About
          </h2>
          <p className="mt-1 text-sm text-[#A8C5FF]/75">
            Controls Hero typography, portrait cutouts, Arch portal copy, About bio, and Contact footer.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-full bg-[#1D5BFF] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#3770FF] disabled:opacity-50"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          <span>{saving ? "Saving..." : "Save Profile"}</span>
        </button>
      </div>

      {feedback && (
        <div className="rounded-2xl border border-[#A8C5FF]/25 bg-[#060B19] px-4 py-3 text-xs font-mono text-[#A8C5FF]">
          {feedback}
        </div>
      )}

      {/* Identity & Hero */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#A8C5FF]">
            Full Name
          </label>
          <input
            type="text"
            value={form.full_name}
            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
            className="w-full rounded-xl border border-[#A8C5FF]/20 bg-[#060B19] px-4 py-2.5 text-sm text-[#F5F5F0]"
          />
        </div>
        <div>
          <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#A8C5FF]">
            Monogram
          </label>
          <input
            type="text"
            maxLength={4}
            value={form.monogram}
            onChange={(e) => setForm({ ...form, monogram: e.target.value })}
            className="w-full rounded-xl border border-[#A8C5FF]/20 bg-[#060B19] px-4 py-2.5 text-sm text-[#F5F5F0]"
          />
        </div>
        <div>
          <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#A8C5FF]">
            Hero Eyebrow Label
          </label>
          <input
            type="text"
            value={form.eyebrow_label}
            onChange={(e) => setForm({ ...form, eyebrow_label: e.target.value })}
            className="w-full rounded-xl border border-[#A8C5FF]/20 bg-[#060B19] px-4 py-2.5 text-sm text-[#F5F5F0]"
          />
        </div>
        <div>
          <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#A8C5FF]">
            Hero CTA Label
          </label>
          <input
            type="text"
            value={form.hero_cta_label}
            onChange={(e) =>
              setForm({ ...form, hero_cta_label: e.target.value })
            }
            className="w-full rounded-xl border border-[#A8C5FF]/20 bg-[#060B19] px-4 py-2.5 text-sm text-[#F5F5F0]"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#A8C5FF]">
          Hero Headline
        </label>
        <input
          type="text"
          value={form.hero_headline}
          onChange={(e) => setForm({ ...form, hero_headline: e.target.value })}
          className="w-full rounded-xl border border-[#A8C5FF]/20 bg-[#060B19] px-4 py-2.5 text-sm text-[#F5F5F0]"
        />
      </div>

      {/* Portraits */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {(
          [
            { field: "hero_portrait_url", label: "Hero Cutout Portrait URL" },
            { field: "about_portrait_url", label: "About Circular Portrait URL" },
          ] as const
        ).map(({ field, label }) => (
          <div
            key={field}
            className="rounded-2xl border border-[#A8C5FF]/15 bg-[#060B19] p-4 space-y-3"
          >
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#A8C5FF]">
              {label}
            </label>
            <input
              type="text"
              value={form[field] ?? ""}
              onChange={(e) =>
                setForm({ ...form, [field]: e.target.value || null })
              }
              placeholder="/images/prakash-hero.png"
              className="w-full rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-2 text-xs text-[#F5F5F0]"
            />
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#A8C5FF]/25 px-3.5 py-1.5 text-xs text-[#A8C5FF] hover:border-[#1D5BFF]">
              {uploadingField === field ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Upload className="h-3.5 w-3.5" />
              )}
              <span>Upload to portfolio-media</span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleUpload(e, field)}
                className="hidden"
              />
            </label>
          </div>
        ))}
      </div>

      {/* Arch & About */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#A8C5FF]">
            Arch Portal Headline
          </label>
          <input
            type="text"
            value={form.arch_headline}
            onChange={(e) => setForm({ ...form, arch_headline: e.target.value })}
            className="w-full rounded-xl border border-[#A8C5FF]/20 bg-[#060B19] px-4 py-2.5 text-sm text-[#F5F5F0]"
          />
        </div>
        <div>
          <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#A8C5FF]">
            Cursive Signature Text
          </label>
          <input
            type="text"
            value={form.signature_text}
            onChange={(e) =>
              setForm({ ...form, signature_text: e.target.value })
            }
            className="w-full rounded-xl border border-[#A8C5FF]/20 bg-[#060B19] px-4 py-2.5 text-sm text-[#F5F5F0]"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#A8C5FF]">
          About Statement
        </label>
        <input
          type="text"
          value={form.about_headline}
          onChange={(e) => setForm({ ...form, about_headline: e.target.value })}
          className="w-full rounded-xl border border-[#A8C5FF]/20 bg-[#060B19] px-4 py-2.5 text-sm text-[#F5F5F0]"
        />
      </div>

      <div>
        <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#A8C5FF]">
          About Bio
        </label>
        <textarea
          rows={3}
          value={form.about_bio}
          onChange={(e) => setForm({ ...form, about_bio: e.target.value })}
          className="w-full rounded-xl border border-[#A8C5FF]/20 bg-[#060B19] px-4 py-2.5 text-sm text-[#F5F5F0]"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {metaItems.map((meta, idx) => (
          <div
            key={idx}
            className="space-y-2 rounded-2xl border border-[#A8C5FF]/15 bg-[#060B19] p-4"
          >
            <input
              type="text"
              value={meta.label}
              onChange={(e) => updateMeta(idx, "label", e.target.value)}
              placeholder={`Meta Label ${idx + 1}`}
              className="w-full rounded-lg border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-1.5 font-mono text-xs text-[#A8C5FF]"
            />
            <input
              type="text"
              value={meta.value}
              onChange={(e) => updateMeta(idx, "value", e.target.value)}
              placeholder={`Meta Value ${idx + 1}`}
              className="w-full rounded-lg border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-1.5 text-xs text-[#F5F5F0]"
            />
          </div>
        ))}
      </div>

      {/* Contact & Socials */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#A8C5FF]">
            Contact Headline
          </label>
          <input
            type="text"
            value={form.contact_headline}
            onChange={(e) =>
              setForm({ ...form, contact_headline: e.target.value })
            }
            className="w-full rounded-xl border border-[#A8C5FF]/20 bg-[#060B19] px-4 py-2.5 text-sm text-[#F5F5F0]"
          />
        </div>
        <div>
          <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#A8C5FF]">
            Contact Email
          </label>
          <input
            type="email"
            value={form.contact_email}
            onChange={(e) =>
              setForm({ ...form, contact_email: e.target.value })
            }
            className="w-full rounded-xl border border-[#A8C5FF]/20 bg-[#060B19] px-4 py-2.5 text-sm text-[#F5F5F0]"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#A8C5FF]">
          Contact Subtext
        </label>
        <input
          type="text"
          value={form.contact_subtext}
          onChange={(e) =>
            setForm({ ...form, contact_subtext: e.target.value })
          }
          className="w-full rounded-xl border border-[#A8C5FF]/20 bg-[#060B19] px-4 py-2.5 text-sm text-[#F5F5F0]"
        />
      </div>

      {/* Resume PDF URL & Upload */}
      <div className="rounded-2xl border border-[#A8C5FF]/15 bg-[#060B19] p-4 space-y-3">
        <label className="block font-mono text-[11px] uppercase tracking-wider text-[#A8C5FF]">
          Resume PDF URL
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            value={form.resume_url ?? ""}
            onChange={(e) =>
              setForm({ ...form, resume_url: e.target.value || null })
            }
            placeholder="/resume/Prakash_Kumar_Resume.pdf"
            className="flex-1 rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-2 text-xs text-[#F5F5F0]"
          />
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#A8C5FF]/25 px-3.5 py-2 text-xs text-[#A8C5FF] hover:border-[#1D5BFF]">
            {uploadingField === "resume_url" ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Upload className="h-3.5 w-3.5" />
            )}
            <span>Upload PDF</span>
            <input
              type="file"
              accept="application/pdf"
              onChange={(e) => handleUpload(e, "resume_url")}
              className="hidden"
            />
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#A8C5FF]">
            GitHub URL
          </label>
          <input
            type="url"
            value={form.social_links?.github ?? ""}
            onChange={(e) =>
              setForm({
                ...form,
                social_links: { ...form.social_links, github: e.target.value },
              })
            }
            className="w-full rounded-xl border border-[#A8C5FF]/20 bg-[#060B19] px-3 py-2 text-xs text-[#F5F5F0]"
          />
        </div>
        <div>
          <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#A8C5FF]">
            LeetCode URL
          </label>
          <input
            type="url"
            value={form.social_links?.leetcode ?? ""}
            onChange={(e) =>
              setForm({
                ...form,
                social_links: {
                  ...form.social_links,
                  leetcode: e.target.value,
                },
              })
            }
            className="w-full rounded-xl border border-[#A8C5FF]/20 bg-[#060B19] px-3 py-2 text-xs text-[#F5F5F0]"
          />
        </div>
        <div>
          <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#A8C5FF]">
            Codeforces URL
          </label>
          <input
            type="url"
            value={form.social_links?.codeforces ?? ""}
            onChange={(e) =>
              setForm({
                ...form,
                social_links: {
                  ...form.social_links,
                  codeforces: e.target.value,
                },
              })
            }
            className="w-full rounded-xl border border-[#A8C5FF]/20 bg-[#060B19] px-3 py-2 text-xs text-[#F5F5F0]"
          />
        </div>
        <div>
          <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#A8C5FF]">
            CodeChef URL
          </label>
          <input
            type="url"
            value={form.social_links?.codechef ?? ""}
            onChange={(e) =>
              setForm({
                ...form,
                social_links: {
                  ...form.social_links,
                  codechef: e.target.value,
                },
              })
            }
            className="w-full rounded-xl border border-[#A8C5FF]/20 bg-[#060B19] px-3 py-2 text-xs text-[#F5F5F0]"
          />
        </div>
        <div>
          <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#A8C5FF]">
            LinkedIn URL
          </label>
          <input
            type="url"
            value={form.social_links?.linkedin ?? ""}
            onChange={(e) =>
              setForm({
                ...form,
                social_links: {
                  ...form.social_links,
                  linkedin: e.target.value,
                },
              })
            }
            placeholder="https://linkedin.com/in/..."
            className="w-full rounded-xl border border-[#A8C5FF]/20 bg-[#060B19] px-3 py-2 text-xs text-[#F5F5F0]"
          />
        </div>
        <div>
          <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#A8C5FF]">
            X / Twitter URL
          </label>
          <input
            type="url"
            value={form.social_links?.x ?? ""}
            onChange={(e) =>
              setForm({
                ...form,
                social_links: { ...form.social_links, x: e.target.value },
              })
            }
            placeholder="https://x.com/..."
            className="w-full rounded-xl border border-[#A8C5FF]/20 bg-[#060B19] px-3 py-2 text-xs text-[#F5F5F0]"
          />
        </div>
      </div>
    </form>
  );
}
