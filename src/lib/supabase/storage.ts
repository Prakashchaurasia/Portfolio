import { createSupabaseBrowserClient } from "./client";

export async function uploadPortfolioMedia(
  file: File,
  folder: string
): Promise<string> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) {
    throw new Error("Supabase is not configured. Add keys to .env.local.");
  }

  const ext = file.name.split(".").pop()?.toLowerCase() || "png";
  const safeName = file.name
    .replace(/\.[^/.]+$/, "")
    .replace(/[^a-zA-Z0-9-_]/g, "-")
    .slice(0, 40);
  const path = `${folder}/${Date.now()}-${safeName}.${ext}`;

  const { error } = await supabase.storage
    .from("portfolio-media")
    .upload(path, file, { upsert: true });

  if (error) {
    throw new Error(error.message);
  }

  const { data } = supabase.storage.from("portfolio-media").getPublicUrl(path);
  return data.publicUrl;
}
