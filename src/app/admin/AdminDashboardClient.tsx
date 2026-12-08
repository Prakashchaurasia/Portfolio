"use client";

import {
  Award,
  BarChart3,
  Briefcase,
  Code2,
  Compass,
  ExternalLink,
  Layers,
  LogOut,
  Mail,
  ShieldCheck,
  User,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AccessManager } from "@/admin-modules/access-manager";
import { CertificationsEditor } from "@/admin-modules/certifications-editor";
import { JourneyEditor } from "@/admin-modules/journey-editor";
import { MessagesInbox } from "@/admin-modules/messages-inbox";
import { ProfileEditor } from "@/admin-modules/profile-editor";
import { ProjectsEditor } from "@/admin-modules/projects-editor";
import { SkillsEditor } from "@/admin-modules/skills-editor";
import { StatsEditor } from "@/admin-modules/stats-editor";
import { WorkEditor } from "@/admin-modules/work-editor";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type {
  AdminRole,
  AuthorizedAdmin,
  ContactMessage,
  PortfolioData,
} from "@/lib/supabase/types";

type AdminTab =
  | "profile"
  | "stats"
  | "work"
  | "projects"
  | "skills"
  | "journey"
  | "certifications"
  | "messages"
  | "access";

interface AdminDashboardClientProps {
  initialData: PortfolioData;
  initialMessages: ContactMessage[];
  initialAdmins: AuthorizedAdmin[];
  currentUserEmail: string;
  currentUserRole: AdminRole;
}

const TABS: { id: AdminTab; label: string; icon: typeof User }[] = [
  { id: "profile", label: "Profile & About", icon: User },
  { id: "stats", label: "Arch Metrics", icon: BarChart3 },
  { id: "work", label: "Selected Work", icon: Briefcase },
  { id: "projects", label: "Code Projects", icon: Code2 },
  { id: "skills", label: "Skills Pit", icon: Layers },
  { id: "journey", label: "Journey Dial", icon: Compass },
  { id: "certifications", label: "Certifications", icon: Award },
  { id: "messages", label: "Messages Inbox", icon: Mail },
  { id: "access", label: "Access Manager", icon: ShieldCheck },
];

export function AdminDashboardClient({
  initialData,
  initialMessages,
  initialAdmins,
  currentUserEmail,
  currentUserRole,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>("profile");
  const [data, setData] = useState<PortfolioData>(initialData);
  const [messages, setMessages] = useState<ContactMessage[]>(initialMessages);
  const [admins, setAdmins] = useState<AuthorizedAdmin[]>(initialAdmins);

  const unreadCount = messages.filter((m) => !m.is_read).length;

  const handleSignOut = async () => {
    const supabase = createSupabaseBrowserClient();
    await supabase?.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-[#060B19] text-[#F5F5F0]">
      <header className="border-b border-[#A8C5FF]/15 bg-[#0C1429]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1D5BFF] font-serif text-base italic text-white">
              {data.profile.monogram}
            </span>
            <div>
              <h1 className="font-serif text-2xl leading-none text-[#F5F5F0]">
                Portfolio CMS
              </h1>
              <p className="mt-0.5 font-mono text-[11px] text-[#A8C5FF]/75">
                {currentUserEmail} · role: {currentUserRole}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#A8C5FF]/25 px-4 py-2 font-mono text-xs text-[#A8C5FF] hover:border-[#A8C5FF] hover:text-white"
            >
              <span>View Live Site</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/30 px-4 py-2 font-mono text-xs text-rose-300 hover:bg-rose-500/20"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 sm:px-6 py-8 lg:grid-cols-12">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3">
          <nav className="space-y-1.5 rounded-3xl border border-[#A8C5FF]/15 bg-[#0C1429] p-3">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left text-sm transition ${
                    isActive
                      ? "bg-[#1D5BFF] text-white font-semibold shadow-md"
                      : "text-[#A8C5FF]/80 hover:bg-[#060B19] hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4" />
                    <span>{tab.label}</span>
                  </span>
                  {tab.id === "messages" && unreadCount > 0 && (
                    <span className="rounded-full bg-[#F5F5F0] px-2 py-0.5 font-mono text-[10px] font-bold text-[#060B19]">
                      {unreadCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Active Isolated Admin Module */}
        <main className="lg:col-span-9 rounded-3xl border border-[#A8C5FF]/15 bg-[#0C1429] p-6 sm:p-8">
          {activeTab === "profile" && (
            <ProfileEditor
              initialProfile={data.profile}
              onUpdated={(profile) => setData((prev) => ({ ...prev, profile }))}
            />
          )}
          {activeTab === "stats" && (
            <StatsEditor
              items={data.stats}
              onChange={(stats) => setData((prev) => ({ ...prev, stats }))}
              codingStats={data.codingStats}
              onCodingStatsChange={(codingStats) =>
                setData((prev) => ({ ...prev, codingStats }))
              }
            />
          )}
          {activeTab === "work" && (
            <WorkEditor
              items={data.selectedWork}
              onChange={(selectedWork) =>
                setData((prev) => ({ ...prev, selectedWork }))
              }
            />
          )}
          {activeTab === "projects" && (
            <ProjectsEditor
              items={data.featuredProjects}
              onChange={(featuredProjects) =>
                setData((prev) => ({ ...prev, featuredProjects }))
              }
            />
          )}
          {activeTab === "skills" && (
            <SkillsEditor
              items={data.skills}
              onChange={(skills) => setData((prev) => ({ ...prev, skills }))}
            />
          )}
          {activeTab === "journey" && (
            <JourneyEditor
              items={data.journey}
              onChange={(journey) => setData((prev) => ({ ...prev, journey }))}
            />
          )}
          {activeTab === "certifications" && (
            <CertificationsEditor
              items={data.certifications}
              onChange={(certifications) =>
                setData((prev) => ({ ...prev, certifications }))
              }
            />
          )}
          {activeTab === "messages" && (
            <MessagesInbox messages={messages} onChange={setMessages} />
          )}
          {activeTab === "access" && (
            <AccessManager
              admins={admins}
              currentUserEmail={currentUserEmail}
              currentUserRole={currentUserRole}
              onChange={setAdmins}
            />
          )}
        </main>
      </div>
    </div>
  );
}
