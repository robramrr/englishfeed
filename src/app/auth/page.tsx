"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ComicButton, ComicCard, ComicText, ComicTitle } from "@/components/comic";
import { BOI_LOGO_URL, ENGLISHFEED_LOGO_URL } from "@/lib/brand";
import { supabaseBrowserClient } from "@/lib/supabaseClient";

type Mode = "sign_in" | "sign_up";

export default function AuthPage() {
  const [mode, setMode] = useState<Mode>("sign_in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  function formatAuthError(message: string): string {
    const normalized = message.toLowerCase();
    if (
      normalized === "load failed" ||
      normalized === "failed to fetch" ||
      normalized.includes("networkerror") ||
      normalized.includes("network request failed")
    ) {
      return "Could not reach the auth server. Check your connection and that NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY are set (then restart the dev server).";
    }
    return message;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (!supabaseBrowserClient) {
        setError(
          "Authentication is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local from the Vercel project settings, then restart the dev server."
        );
        return;
      }
      if (mode === "sign_up") {
        const { error: signUpError } = await supabaseBrowserClient.auth.signUp({
          email,
          password,
        });
        if (signUpError) {
          setError(formatAuthError(signUpError.message));
          return;
        }
      } else {
        const { error: signInError } =
          await supabaseBrowserClient.auth.signInWithPassword({
            email,
            password,
          });
        if (signInError) {
          setError(formatAuthError(signInError.message));
          return;
        }
      }

      router.replace("/");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Something went wrong.";
      setError(formatAuthError(message));
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="relative flex min-h-screen items-center justify-center overflow-hidden comic-bg-purple comic-pattern-zigzag px-4 py-12">
      <div className="relative z-10 w-full max-w-md">
        <ComicCard className="flex min-h-[32rem] flex-col px-6 pb-8 pt-10">
          <img
            src={ENGLISHFEED_LOGO_URL}
            alt="EnglishFeed"
            className="mx-auto mb-8 h-16 w-auto"
          />
          <ComicTitle level={3} className="comic-title mb-6 text-center">
            {mode === "sign_in" ? "Sign in to EnglishFeed" : "Create your account"}
          </ComicTitle>

          <div className="mb-6 flex gap-2">
            <ComicButton
              type="button"
              variant={mode === "sign_in" ? "primary" : "ghost"}
              size="sm"
              className="flex-1"
              onClick={() => setMode("sign_in")}
            >
              Sign in
            </ComicButton>
            <ComicButton
              type="button"
              variant={mode === "sign_up" ? "primary" : "ghost"}
              size="sm"
              className="flex-1"
              onClick={() => setMode("sign_up")}
            >
              Sign up
            </ComicButton>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <ComicText as="label" bold className="mb-2 block text-sm text-brand-navy">
                Email
              </ComicText>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="comic-input"
                placeholder="you@example.com"
              />
            </div>
            <div>
              <ComicText as="label" bold className="mb-2 block text-sm text-brand-navy">
                Password
              </ComicText>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="comic-input"
                placeholder="••••••••"
              />
            </div>
            {error && (
              <p
                className="comic-panel-compact px-3 py-2 text-sm font-bold text-brand-red"
                role="alert"
              >
                {error}
              </p>
            )}
            <ComicButton
              type="submit"
              variant="secondary"
              size="md"
              className="mt-2 w-full"
              disabled={loading}
            >
              {loading
                ? "Please wait…"
                : mode === "sign_in"
                  ? "Sign in"
                  : "Create account"}
            </ComicButton>
          </form>
        </ComicCard>
        <img
          src={BOI_LOGO_URL}
          alt="Thailand Board of Investment"
          width={640}
          height={250}
          decoding="async"
          className="mx-auto mt-6 h-auto w-[7.5rem] rounded-md bg-white object-contain p-1"
        />
      </div>
    </section>
  );
}
