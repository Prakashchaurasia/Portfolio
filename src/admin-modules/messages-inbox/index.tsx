"use client";

import { CheckCircle2, Mail, Trash2 } from "lucide-react";
import { useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { ContactMessage } from "@/lib/supabase/types";

interface MessagesInboxProps {
  messages: ContactMessage[];
  onChange: (next: ContactMessage[]) => void;
}

export function MessagesInbox({ messages, onChange }: MessagesInboxProps) {
  const [feedback, setFeedback] = useState<string | null>(null);

  const toggleRead = async (msg: ContactMessage) => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    const { error } = await supabase
      .from("contact_messages")
      .update({ is_read: !msg.is_read })
      .eq("id", msg.id);

    if (error) {
      setFeedback(error.message);
      return;
    }

    onChange(
      messages.map((m) =>
        m.id === msg.id ? { ...m, is_read: !msg.is_read } : m
      )
    );
  };

  const handleDelete = async (id: string) => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const { error } = await supabase
      .from("contact_messages")
      .delete()
      .eq("id", id);

    if (error) {
      setFeedback(error.message);
      return;
    }
    onChange(messages.filter((m) => m.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#A8C5FF]/15 pb-4">
        <h2 className="font-serif text-3xl text-[#F5F5F0]">Messages Inbox</h2>
        <p className="mt-1 text-sm text-[#A8C5FF]/75">
          Inquiries submitted from your portfolio Contact modal.
        </p>
      </div>

      {feedback && (
        <div className="rounded-xl border border-[#A8C5FF]/25 bg-[#060B19] px-4 py-2.5 text-xs font-mono text-[#A8C5FF]">
          {feedback}
        </div>
      )}

      {messages.length === 0 ? (
        <div className="rounded-2xl border border-[#A8C5FF]/15 bg-[#060B19] p-10 text-center text-sm text-[#A8C5FF]/65">
          No contact inquiries yet.
        </div>
      ) : (
        <div className="space-y-3">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`rounded-2xl border p-5 transition ${
                msg.is_read
                  ? "border-[#A8C5FF]/10 bg-[#060B19]/60"
                  : "border-[#1D5BFF]/50 bg-[#060B19]"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <Mail className="h-3.5 w-3.5 text-[#1D5BFF]" />
                    <span className="font-semibold text-[#F5F5F0]">
                      {msg.sender_name}
                    </span>
                    <span className="font-mono text-xs text-[#A8C5FF]/70">
                      ({msg.sender_email})
                    </span>
                    {!msg.is_read && (
                      <span className="rounded-full bg-[#1D5BFF] px-2 py-0.5 font-mono text-[10px] uppercase text-white">
                        New
                      </span>
                    )}
                  </div>
                  <p className="mt-1 font-mono text-xs text-[#A8C5FF]">
                    {msg.subject}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleRead(msg)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#A8C5FF]/20 px-3 py-1 text-xs text-[#A8C5FF] hover:border-[#1D5BFF]"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>{msg.is_read ? "Mark Unread" : "Mark Read"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(msg.id)}
                    className="rounded-full border border-rose-400/30 p-1.5 text-rose-300 hover:bg-rose-500/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-[#F5F5F0]/80 whitespace-pre-wrap">
                {msg.message}
              </p>
              <p className="mt-3 font-mono text-[10px] text-[#F5F5F0]/45">
                {new Date(msg.created_at).toLocaleString()}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
