"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { NavbarProps, NavItem } from "./types";

const NAV_ITEMS: NavItem[] = [
  { id: "about", label: "About", href: "#about" },
  { id: "work", label: "Work", href: "#work" },
  { id: "projects", label: "Projects", href: "#projects" },
  { id: "skills", label: "Skills", href: "#skills" },
  { id: "journey", label: "Journey", href: "#journey" },
  { id: "certifications", label: "Certificates", href: "#certifications" },
  { id: "contact", label: "Contact", href: "#contact" },
];

export function Navbar({
  monogram,
  fullName,
  onOpenContact,
  onOpenCommandPalette,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState<string>("about");
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sections = NAV_ITEMS.map((item) =>
      document.getElementById(item.id)
    ).filter(Boolean) as HTMLElement[];

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: "-35% 0px -50% 0px" }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  const handleLinkClick = (href: string) => {
    setMobileOpen(false);
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-40 px-4 sm:px-6 pt-4 pointer-events-none">
      <motion.nav
        initial={{ y: -24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className={`pointer-events-auto mx-auto flex max-w-6xl items-center justify-between rounded-full border px-4 sm:px-6 py-2.5 transition-all duration-300 ${
          scrolled
            ? "border-[#A8C5FF]/20 bg-[#060B19]/80 shadow-[0_12px_40px_rgba(6,11,25,0.45)] backdrop-blur-xl"
            : "border-[#A8C5FF]/15 bg-[#060B19]/55 backdrop-blur-md"
        }`}
      >
        <a
          href="#hero"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className="flex items-center gap-2.5 group"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1D5BFF] font-serif text-sm italic text-[#F5F5F0] transition-transform duration-300 group-hover:scale-105">
            {monogram}
          </span>
          <span className="hidden sm:inline text-xs font-medium tracking-[0.14em] uppercase text-[#F5F5F0]/90">
            {fullName}
          </span>
        </a>

        <ul className="hidden md:flex items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <li key={item.id}>
                <a
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick(item.href);
                  }}
                  className={`relative rounded-full px-3.5 py-1.5 text-xs font-medium tracking-wide transition-colors ${
                    isActive
                      ? "text-[#F5F5F0]"
                      : "text-[#A8C5FF]/75 hover:text-[#F5F5F0]"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={{ type: "spring", stiffness: 360, damping: 30 }}
                      className="absolute inset-0 -z-10 rounded-full bg-[#1D5BFF]/25 border border-[#A8C5FF]/25"
                    />
                  )}
                  {item.label}
                </a>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-2">
          {onOpenCommandPalette && (
            <button
              type="button"
              onClick={onOpenCommandPalette}
              title="Open Command Palette (Ctrl+K)"
              className="inline-flex items-center gap-1 rounded-full border border-[#A8C5FF]/25 bg-[#0C1429]/80 px-2.5 py-1.5 font-mono text-[11px] text-[#A8C5FF] transition hover:border-[#1D5BFF] hover:text-white"
            >
              <span>⌘K</span>
            </button>
          )}
          <Link
            href="/admin"
            className="hidden sm:inline-flex items-center rounded-full border border-[#A8C5FF]/20 px-3 py-1.5 text-[11px] font-mono uppercase tracking-wider text-[#A8C5FF]/80 transition hover:border-[#A8C5FF]/50 hover:text-[#F5F5F0]"
          >
            CMS
          </Link>
          <button
            type="button"
            onClick={() => {
              if (onOpenContact) {
                onOpenContact();
              } else {
                handleLinkClick("#contact");
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F5F0] px-4 py-1.5 text-xs font-semibold text-[#060B19] transition hover:bg-[#A8C5FF]"
          >
            <span>Hire / Talk</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="md:hidden rounded-full border border-[#A8C5FF]/20 p-2 text-[#F5F5F0]"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </motion.nav>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="pointer-events-auto mx-auto mt-2 max-w-6xl rounded-3xl border border-[#A8C5FF]/20 bg-[#060B19]/95 p-4 backdrop-blur-xl md:hidden"
          >
            <div className="grid grid-cols-2 gap-2">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick(item.href);
                  }}
                  className="rounded-xl border border-[#A8C5FF]/10 px-4 py-2.5 text-sm font-medium text-[#F5F5F0] hover:border-[#1D5BFF]"
                >
                  {item.label}
                </a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
