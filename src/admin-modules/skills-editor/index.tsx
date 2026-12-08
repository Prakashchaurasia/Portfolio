"use client";

import { Plus, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { SkillItem, SkillVariant } from "@/lib/supabase/types";

interface SkillsEditorProps {
  items: SkillItem[];
  onChange: (next: SkillItem[]) => void;
}

export function SkillsEditor({ items, onChange }: SkillsEditorProps) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Engineering");
  const [variant, setVariant] = useState<SkillVariant>("blue");
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleAdd = async (event: FormEvent) => {
    event.preventDefault();
    setFeedback(null);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    const { data, error } = await supabase
      .from("skills")
      .insert({
        name: name.trim(),
        category: category.trim(),
        variant,
        display_order: items.length + 1,
      })
      .select()
      .single();

    if (error) {
      setFeedback(error.message);
      return;
    }

    onChange([...items, data as SkillItem]);
    setName("");
    setFeedback("Skill badge added to physics pit.");
  };

  const handleDelete = async (id: string) => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const { error } = await supabase.from("skills").delete().eq("id", id);
    if (error) {
      setFeedback(error.message);
      return;
    }
    onChange(items.filter((s) => s.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#A8C5FF]/15 pb-4">
        <h2 className="font-serif text-3xl text-[#F5F5F0]">
          Skills Physics Pit
        </h2>
        <p className="mt-1 text-sm text-[#A8C5FF]/75">
          Add or remove circular badges dropped inside the Matter.js physics arena.
        </p>
      </div>

      {feedback && (
        <div className="rounded-xl border border-[#A8C5FF]/25 bg-[#060B19] px-4 py-2.5 text-xs font-mono text-[#A8C5FF]">
          {feedback}
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        {items.map((skill) => (
          <div
            key={skill.id}
            className="inline-flex items-center gap-2 rounded-full border border-[#A8C5FF]/20 bg-[#060B19] px-4 py-2 text-xs text-[#F5F5F0]"
          >
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                skill.variant === "blue"
                  ? "bg-[#1D5BFF]"
                  : skill.variant === "light"
                  ? "bg-[#F5F5F0]"
                  : "bg-[#334155]"
              }`}
            />
            <span className="font-semibold">{skill.name}</span>
            <span className="font-mono text-[10px] text-[#A8C5FF]/65">
              {skill.category}
            </span>
            <button
              type="button"
              onClick={() => handleDelete(skill.id)}
              className="ml-1 text-rose-300 hover:text-rose-200"
              title="Delete skill"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>

      <form
        onSubmit={handleAdd}
        className="grid grid-cols-1 gap-3 rounded-2xl border border-dashed border-[#A8C5FF]/30 bg-[#060B19]/60 p-4 sm:grid-cols-12 items-center"
      >
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Skill Name (e.g. Rust)"
          className="sm:col-span-4 rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-2 text-sm text-[#F5F5F0]"
        />
        <input
          type="text"
          required
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          placeholder="Category"
          className="sm:col-span-4 rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-2 text-sm text-[#F5F5F0]"
        />
        <select
          value={variant}
          onChange={(e) => setVariant(e.target.value as SkillVariant)}
          className="sm:col-span-2 rounded-xl border border-[#A8C5FF]/20 bg-[#0C1429] px-3 py-2 text-sm text-[#F5F5F0]"
        >
          <option value="blue">Royal Blue</option>
          <option value="dark">Midnight Dark</option>
          <option value="light">Editorial Light</option>
        </select>
        <button
          type="submit"
          className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#1D5BFF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3770FF]"
        >
          <Plus className="h-4 w-4" />
          <span>Add</span>
        </button>
      </form>
    </div>
  );
}
