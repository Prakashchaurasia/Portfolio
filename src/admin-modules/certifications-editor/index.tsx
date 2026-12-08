"use client";

import { Plus, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { CertificationItem } from "@/lib/supabase/types";

interface CertificationsEditorProps {
  items: CertificationItem[];
  onChange: (next: CertificationItem[]) => void;
}

export function CertificationsEditor({
  items,
  onChange,
}: CertificationsEditorProps) {
  const [title, setTitle] = useState("");
  const [issuer, setIssuer] = useState("");
  const [issuedYear, setIssuedYear] = useState("2025");
  const [credentialId, setCredentialId] = useState("");
  const [credentialUrl, setCredentialUrl] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleAdd = async (event: FormEvent) => {
    event.preventDefault();
    setFeedback(null);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    const indexLabel = String(items.length + 1).padStart(2, "0");

    const { data, error } = await supabase
      .from("certifications")
      .insert({
        index_label: indexLabel,
        title: title.trim(),
        issuer: issuer.trim(),
        issued_year: issuedYear.trim(),
        credential_id: credentialId.trim(),
        credential_url: credentialUrl.trim() || "#",
        display_order: items.length + 1,
      })
      .select()
      .single();

    if (error) {
      setFeedback(error.message);
      return;
    }

    onChange([...items, data as CertificationItem]);
    setTitle("");
    setIssuer("");
    setCredentialId("");
    setCredentialUrl("");
    setFeedback("Certification added.");
  };

  const handleDelete = async (id: string) => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const { error } = await supabase
      .from("certifications")
      .delete()
      .eq("id", id);
    if (error) {
      setFeedback(error.message);
      return;
    }
    onChange(items.filter((c) => c.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#A8C5FF]/15 pb-4">
        <h2 className="font-serif text-3xl text-[#F5F5F0]">
          Certifications ({items.length})
        </h2>
        <p className="mt-1 text-sm text-[#A8C5FF]/75">
          Updates both the editorial counter and the indexed credential accordion.
        </p>
      </div>

      {feedback && (
        <div className="rounded-xl border border-[#A8C5FF]/25 bg-[#060B19] px-4 py-2.5 text-xs font-mono text-[#A8C5FF]">
          {feedback}
        </div>
      )}

      <div className="space-y-3">
        {items.map((cert, idx) => (
          <div
            key={cert.id}
            className="flex items-center justify-between gap-4 rounded-2xl border border-[#A8C5FF]/15 bg-[#060B19] p-4"
          >
            <div>
              <span className="font-mono text-xs text-[#1D5BFF]">
                {cert.index_label || String(idx + 1).padStart(2, "0")} ·{" "}
                {cert.issued_year}
              </span>
              <h3 className="font-serif text-xl text-[#F5F5F0]">{cert.title}</h3>
              <p className="text-xs text-[#F5F5F0]/65">
                {cert.issuer} · {cert.credential_id}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleDelete(cert.id)}
              className="rounded-xl border border-rose-400/30 p-2 text-rose-300 hover:bg-rose-500/20"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>

      <form
        onSubmit={handleAdd}
        className="space-y-3 rounded-2xl border border-dashed border-[#A8C5FF]/30 bg-[#060B19]/60 p-5"
      >
        <h3 className="font-mono text-xs uppercase tracking-wider text-[#A8C5FF]">
          Add Certification
        </h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Certification Title"
            className="rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-2 text-sm text-[#F5F5F0]"
          />
          <input
            type="text"
            required
            value={issuer}
            onChange={(e) => setIssuer(e.target.value)}
            placeholder="Issuing Organization"
            className="rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-2 text-sm text-[#F5F5F0]"
          />
          <input
            type="text"
            value={issuedYear}
            onChange={(e) => setIssuedYear(e.target.value)}
            placeholder="Year (e.g. 2025)"
            className="rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-2 text-sm text-[#F5F5F0]"
          />
          <input
            type="text"
            value={credentialId}
            onChange={(e) => setCredentialId(e.target.value)}
            placeholder="Credential ID"
            className="rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-2 text-sm text-[#F5F5F0]"
          />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="url"
            value={credentialUrl}
            onChange={(e) => setCredentialUrl(e.target.value)}
            placeholder="Verification URL (https://...)"
            className="flex-1 rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-2 text-sm text-[#F5F5F0]"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-full bg-[#1D5BFF] px-5 py-2 text-xs font-semibold text-white hover:bg-[#3770FF]"
          >
            <Plus className="h-4 w-4" />
            <span>Add Credential</span>
          </button>
        </div>
      </form>
    </div>
  );
}
