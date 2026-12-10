"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Check,
  Code2,
  Compass,
  Copy,
  FileText,
  Search,
  Settings,
  Terminal,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import type { CodingStatsSnapshot, ProfileSettings } from "@/lib/supabase/types";

interface CommandPaletteProps {
  profile: ProfileSettings;
  codingStats: CodingStatsSnapshot;
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
  onOpenResume?: () => void;
}

interface CommandItem {
  id: string;
  group: "Navigate" | "Profiles" | "Actions";
  label: string;
  hint: string;
  icon: ReactNode;
  run: () => void;
}

export function CommandPalette({
  profile,
  codingStats,
  isOpen,
  onOpen,
  onClose,
  onOpenResume,
}: CommandPaletteProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (isOpen) onClose();
        else onOpen();
      } else if (event.key === "Escape" && isOpen) {
        onClose();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onOpen, onClose]);

  const commands = useMemo<CommandItem[]>(() => {
    const scrollToSection = (selector: string) => {
      onClose();
      setTimeout(() => {
        const el = document.querySelector(selector);
        el?.scrollIntoView({ behavior: "smooth" });
      }, 60);
    };

    const openExternal = (url: string) => {
      onClose();
      window.open(url, "_blank", "noopener,noreferrer");
    };

    const contactEmail =
      profile.contact_email?.trim() || "prakash953449@gmail.com";

    const copyEmail = async () => {
      try {
        await navigator.clipboard.writeText(contactEmail);
        setToast(`Copied ${contactEmail}`);
        setTimeout(() => setToast(null), 2400);
      } catch {
        setToast(contactEmail);
      }
      onClose();
    };

    const githubUrl =
      profile.social_links?.github || "https://github.com/Prakashchaurasia";
    const leetcodeUrl =
      profile.social_links?.leetcode ||
      `https://leetcode.com/u/${codingStats.leetcode_handle}/`;
    const codeforcesUrl =
      profile.social_links?.codeforces ||
      `https://codeforces.com/profile/${codingStats.codeforces_handle}`;
    const codechefUrl =
      profile.social_links?.codechef ||
      `https://www.codechef.com/users/${codingStats.codechef_handle}`;

    return [
      {
        id: "nav-about",
        group: "Navigate",
        label: "About",
        hint: "Philosophy & Education",
        icon: <Compass className="h-4 w-4 text-[#A8C5FF]" />,
        run: () => scrollToSection("#about"),
      },
      {
        id: "nav-work",
        group: "Navigate",
        label: "Work",
        hint: "3D Case Study Carousel",
        icon: <Compass className="h-4 w-4 text-[#A8C5FF]" />,
        run: () => scrollToSection("#work"),
      },
      {
        id: "nav-projects",
        group: "Navigate",
        label: "Projects",
        hint: "CodeMedic & HealthOS Sandboxes",
        icon: <Terminal className="h-4 w-4 text-[#A8C5FF]" />,
        run: () => scrollToSection("#projects"),
      },
      {
        id: "nav-skills",
        group: "Navigate",
        label: "Skills",
        hint: "Interactive Matter.js Physics Pit",
        icon: <Code2 className="h-4 w-4 text-[#A8C5FF]" />,
        run: () => scrollToSection("#skills"),
      },
      {
        id: "nav-journey",
        group: "Navigate",
        label: "Journey",
        hint: "Dial & SRCAS Event Gallery",
        icon: <Compass className="h-4 w-4 text-[#A8C5FF]" />,
        run: () => scrollToSection("#journey"),
      },
      {
        id: "nav-certificates",
        group: "Navigate",
        label: "Certificates",
        hint: "Verified Credentials & Milestones",
        icon: <Compass className="h-4 w-4 text-[#A8C5FF]" />,
        run: () => scrollToSection("#certifications"),
      },
      {
        id: "nav-contact",
        group: "Navigate",
        label: "Contact",
        hint: "Send a message or copy email",
        icon: <Compass className="h-4 w-4 text-[#A8C5FF]" />,
        run: () => scrollToSection("#contact"),
      },
      {
        id: "prof-github",
        group: "Profiles",
        label: "Open GitHub",
        hint: "@Prakashchaurasia",
        icon: <ArrowUpRight className="h-4 w-4 text-[#1D5BFF]" />,
        run: () => openExternal(githubUrl),
      },
      {
        id: "prof-leetcode",
        group: "Profiles",
        label: "Open LeetCode",
        hint: `${codingStats.leetcode_solved}+ Solved · ${codingStats.leetcode_rating}+ Peak`,
        icon: <ArrowUpRight className="h-4 w-4 text-[#38BDF8]" />,
        run: () => openExternal(leetcodeUrl),
      },
      {
        id: "prof-codeforces",
        group: "Profiles",
        label: "Open Codeforces",
        hint: `@${codingStats.codeforces_handle} · ${codingStats.codeforces_rating}`,
        icon: <ArrowUpRight className="h-4 w-4 text-[#1D5BFF]" />,
        run: () => openExternal(codeforcesUrl),
      },
      {
        id: "prof-codechef",
        group: "Profiles",
        label: "Open CodeChef",
        hint: `@${codingStats.codechef_handle} · ${codingStats.codechef_stars}`,
        icon: <ArrowUpRight className="h-4 w-4 text-[#38BDF8]" />,
        run: () => openExternal(codechefUrl),
      },
      {
        id: "act-resume",
        group: "Actions",
        label: "View / Download Resume",
        hint: "Structured summary & PDF preview",
        icon: <FileText className="h-4 w-4 text-[#38BDF8]" />,
        run: () => {
          onClose();
          onOpenResume?.();
        },
      },
      {
        id: "act-email",
        group: "Actions",
        label: "Copy Email",
        hint: contactEmail,
        icon: <Copy className="h-4 w-4 text-emerald-400" />,
        run: () => void copyEmail(),
      },
      {
        id: "act-admin",
        group: "Actions",
        label: "Open /admin CMS",
        hint: "Edit portfolio content & sync stats",
        icon: <Settings className="h-4 w-4 text-[#A8C5FF]" />,
        run: () => {
          onClose();
          router.push("/admin");
        },
      },
    ];
  }, [codingStats, onClose, onOpenResume, profile, router]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (cmd) =>
        cmd.label.toLowerCase().includes(q) ||
        cmd.hint.toLowerCase().includes(q) ||
        cmd.group.toLowerCase().includes(q)
    );
  }, [commands, query]);

  const safeIndex =
    filtered.length > 0 ? Math.min(selectedIdx, filtered.length - 1) : 0;

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <div
            className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-20 sm:pt-28"
            role="dialog"
            aria-modal="true"
            aria-label="Developer Command Palette"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              className="fixed inset-0 bg-[#060B19]/80 backdrop-blur-md"
            />

            <motion.div
              initial={{ opacity: 0, y: -16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.97 }}
              transition={{ type: "spring", stiffness: 360, damping: 30 }}
              className="relative z-10 w-full max-w-xl overflow-hidden rounded-3xl border border-[#A8C5FF]/25 bg-[#0C1429] text-[#F5F5F0] shadow-[0_32px_90px_rgba(0,0,0,0.6)]"
            >
              {/* Search Bar */}
              <div className="flex items-center gap-3 border-b border-[#A8C5FF]/15 px-5 py-4">
                <Search className="h-4 w-4 text-[#A8C5FF]" />
                <input
                  type="text"
                  autoFocus
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setSelectedIdx(0);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowDown" && filtered.length > 0) {
                      e.preventDefault();
                      setSelectedIdx((i) => (i + 1) % filtered.length);
                    } else if (e.key === "ArrowUp" && filtered.length > 0) {
                      e.preventDefault();
                      setSelectedIdx(
                        (i) => (i - 1 + filtered.length) % filtered.length
                      );
                    } else if (e.key === "Enter" && filtered[safeIndex]) {
                      e.preventDefault();
                      filtered[safeIndex].run();
                    }
                  }}
                  placeholder="Jump to section, open LeetCode / GitHub, or copy email..."
                  className="w-full bg-transparent text-sm text-[#F5F5F0] placeholder:text-[#A8C5FF]/45 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close command palette"
                  className="rounded-lg border border-[#A8C5FF]/20 p-1 text-[#A8C5FF]/70 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Command List */}
              <div className="max-h-80 overflow-y-auto p-2.5 space-y-1">
                {filtered.length === 0 ? (
                  <p className="py-8 text-center font-mono text-xs text-[#A8C5FF]/60">
                    No matching commands for &quot;{query}&quot;
                  </p>
                ) : (
                  filtered.map((cmd, idx) => {
                    const active = idx === safeIndex;
                    return (
                      <button
                        key={cmd.id}
                        type="button"
                        onMouseEnter={() => setSelectedIdx(idx)}
                        onClick={() => cmd.run()}
                        className={`flex w-full items-center justify-between gap-3 rounded-2xl px-4 py-2.5 text-left transition ${
                          active
                            ? "bg-[#1D5BFF]/25 border border-[#1D5BFF]/50"
                            : "border border-transparent hover:bg-[#060B19]/60"
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {cmd.icon}
                          <div className="truncate">
                            <p className="text-sm font-medium text-[#F5F5F0]">
                              {cmd.label}
                            </p>
                            <p className="font-mono text-[10px] text-[#A8C5FF]/70 truncate">
                              {cmd.hint}
                            </p>
                          </div>
                        </div>
                        <span className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-[#A8C5FF]/55">
                          {cmd.group}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>

              {/* Footer Shortcuts */}
              <div className="flex items-center justify-between border-t border-[#A8C5FF]/15 bg-[#060B19]/60 px-5 py-2.5 font-mono text-[10px] text-[#A8C5FF]/65">
                <span>↑↓ Navigate · ↵ Run</span>
                <span>ESC Close</span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Email Copied Toast Confirmation */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed bottom-6 right-6 z-50 inline-flex items-center gap-2 rounded-full border border-emerald-400/35 bg-[#0C1429] px-4 py-2.5 font-mono text-xs text-emerald-300 shadow-2xl"
          >
            <Check className="h-3.5 w-3.5" />
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
