import { createClient, type SupabaseClient } from "@supabase/supabase-js";

function isUsableSupabaseConfig(url: string | undefined, key: string | undefined): boolean {
  if (!url || !key) return false;
  // Vercel "Secret" env pull writes this placeholder; treating it as configured
  // makes auth fetch fail with an opaque Safari "Load failed".
  if (url.includes("[SENSITIVE]") || key.includes("[SENSITIVE]")) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const hasSupabaseBrowserClient = isUsableSupabaseConfig(
  supabaseUrl,
  supabaseAnonKey
);

export const supabaseBrowserClient: SupabaseClient | null =
  hasSupabaseBrowserClient && supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey, {
        auth: {
          autoRefreshToken: true,
          persistSession: true,
          detectSessionInUrl: true,
        },
      })
    : null;


