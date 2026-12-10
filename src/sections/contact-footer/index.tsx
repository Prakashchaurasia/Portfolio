"use client";

import { ArrowUpRight, Check, Copy, Mail, Send } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { Modal } from "@/components/ui/Modal";
import {
  createSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import type { ContactFooterProps } from "./types";

export function ContactFooter({
  profile,
  isModalOpen: controlledOpen,
  onOpenModal,
  onCloseModal,
  onReplayIntro,
}: ContactFooterProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const [senderName, setSenderName] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const isOpen = controlledOpen ?? internalOpen;
  const openModal = () => {
    setStatusMessage(null);
    if (onOpenModal) onOpenModal();
    else setInternalOpen(true);
  };
  const closeModal = () => {
    if (onCloseModal) onCloseModal();
    else setInternalOpen(false);
  };

  const contactEmail =
    profile.contact_email?.trim() || "prakash953449@gmail.com";

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contactEmail);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setStatusMessage(null);

    try {
      if (isSupabaseConfigured()) {
        const supabase = createSupabaseBrowserClient();
        if (supabase) {
          const { error } = await supabase.from("contact_messages").insert({
            sender_name: senderName.trim(),
            sender_email: senderEmail.trim(),
            subject: subject.trim() || "Portfolio Inquiry",
            message: message.trim(),
          });
          if (error) throw error;
        }
      }

      setStatusMessage({
        type: "success",
        text: isSupabaseConfigured()
          ? "Message received. I will respond within 24 hours."
          : "Message captured in preview mode! Connect Supabase in .env.local to persist submissions to your CMS inbox.",
      });
      setSenderName("");
      setSenderEmail("");
      setSubject("");
      setMessage("");
    } catch (err) {
      setStatusMessage({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Unable to send message right now. Please email directly.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer
      id="contact"
      className="relative overflow-hidden bg-[#060B19] pt-24 pb-10 sm:pt-32 text-[#F5F5F0] border-t border-[#A8C5FF]/10"
    >
      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-10 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#A8C5FF]">
              07 — Initiate Collaboration
            </span>
            <h2 className="mt-4 font-serif text-5xl sm:text-7xl leading-[1.02] tracking-tight">
              {profile.contact_headline}
            </h2>
            <p className="mt-5 max-w-xl text-base text-[#F5F5F0]/70">
              {profile.contact_subtext}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <MagneticButton
              onClick={openModal}
              className="inline-flex items-center gap-2.5 rounded-full bg-[#1D5BFF] px-7 py-4 text-sm font-semibold text-[#F5F5F0] shadow-[0_14px_40px_rgba(29,91,255,0.45)] transition hover:bg-[#3770FF]"
            >
              <Mail className="h-4 w-4" />
              <span>Send a Message</span>
            </MagneticButton>

            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex items-center gap-2 rounded-full border border-[#A8C5FF]/25 bg-[#0C1429] px-5 py-4 font-mono text-xs text-[#A8C5FF] transition hover:border-[#A8C5FF] hover:text-white"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Copied Email</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>{contactEmail}</span>
                </>
              )}
            </button>

            <a
              href={`mailto:${contactEmail}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#A8C5FF]/20 px-5 py-4 font-mono text-xs text-[#F5F5F0]/80 transition hover:border-[#1D5BFF] hover:text-white"
            >
              <span>Email Directly</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        {/* Footer Links Bar */}
        <div className="mt-20 flex flex-col gap-6 border-t border-[#A8C5FF]/15 pt-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-6 text-xs font-mono uppercase tracking-wider text-[#A8C5FF]/80">
            {profile.social_links?.github && (
              <a
                href={profile.social_links.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-white"
              >
                GitHub <ArrowUpRight className="h-3 w-3" />
              </a>
            )}
            {profile.social_links?.leetcode && (
              <a
                href={profile.social_links.leetcode}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-white"
              >
                LeetCode <ArrowUpRight className="h-3 w-3" />
              </a>
            )}
            {profile.social_links?.codeforces && (
              <a
                href={profile.social_links.codeforces}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-white"
              >
                Codeforces <ArrowUpRight className="h-3 w-3" />
              </a>
            )}
            {profile.social_links?.codechef && (
              <a
                href={profile.social_links.codechef}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-white"
              >
                CodeChef <ArrowUpRight className="h-3 w-3" />
              </a>
            )}
            {profile.social_links?.linkedin && (
              <a
                href={profile.social_links.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-white"
              >
                LinkedIn <ArrowUpRight className="h-3 w-3" />
              </a>
            )}
            {profile.social_links?.x && (
              <a
                href={profile.social_links.x}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-white"
              >
                X / Twitter <ArrowUpRight className="h-3 w-3" />
              </a>
            )}
            {onReplayIntro && (
              <button
                type="button"
                onClick={onReplayIntro}
                className="text-[#F5F5F0]/55 hover:text-[#A8C5FF] uppercase"
              >
                Replay Intro
              </button>
            )}
            <Link
              href="/admin"
              className="text-[#F5F5F0]/55 hover:text-[#A8C5FF]"
            >
              Admin CMS
            </Link>
          </div>

          <p className="font-mono text-xs text-[#F5F5F0]/50">
            © {new Date().getFullYear()} {profile.full_name}. Crafted with calm precision.
          </p>
        </div>
      </div>

      {/* Giant Faint Cursive Signature Watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none overflow-hidden pt-6 text-center"
      >
        <p className="font-script text-[20vw] sm:text-[13vw] leading-[0.85] text-[#A8C5FF]/[0.055] whitespace-nowrap">
          {profile.signature_text}
        </p>
      </div>

      {/* Interactive Contact Modal */}
      <Modal
        isOpen={isOpen}
        onClose={closeModal}
        title="Start a conversation"
        subtitle={`Direct to ${profile.full_name} · Saved securely to inbox`}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#A8C5FF]">
                Your Name
              </label>
              <input
                type="text"
                required
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-xl border border-[#A8C5FF]/20 bg-[#060B19] px-4 py-2.5 text-sm text-[#F5F5F0] placeholder:text-[#F5F5F0]/35 focus:border-[#1D5BFF] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#A8C5FF]">
                Email Address
              </label>
              <input
                type="email"
                required
                value={senderEmail}
                onChange={(e) => setSenderEmail(e.target.value)}
                placeholder="you@domain.com"
                className="w-full rounded-xl border border-[#A8C5FF]/20 bg-[#060B19] px-4 py-2.5 text-sm text-[#F5F5F0] placeholder:text-[#F5F5F0]/35 focus:border-[#1D5BFF] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#A8C5FF]">
              Subject
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Product Engineering Collaboration"
              className="w-full rounded-xl border border-[#A8C5FF]/20 bg-[#060B19] px-4 py-2.5 text-sm text-[#F5F5F0] placeholder:text-[#F5F5F0]/35 focus:border-[#1D5BFF] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#A8C5FF]">
              Project Brief
            </label>
            <textarea
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell me about what you're building, timeline, and goals..."
              className="w-full rounded-xl border border-[#A8C5FF]/20 bg-[#060B19] px-4 py-2.5 text-sm text-[#F5F5F0] placeholder:text-[#F5F5F0]/35 focus:border-[#1D5BFF] focus:outline-none"
            />
          </div>

          {statusMessage && (
            <div
              className={`rounded-xl border px-4 py-3 text-xs ${
                statusMessage.type === "success"
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                  : "border-rose-500/30 bg-rose-500/10 text-rose-300"
              }`}
            >
              {statusMessage.text}
            </div>
          )}

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-full bg-[#1D5BFF] px-6 py-3 text-sm font-semibold text-[#F5F5F0] transition hover:bg-[#3770FF] disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              <span>{submitting ? "Sending..." : "Send Message"}</span>
            </button>
          </div>
        </form>
      </Modal>
    </footer>
  );
}
