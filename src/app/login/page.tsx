"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { RetroWindow } from "@/components/retro/RetroWindow";
import { RetroButton } from "@/components/retro/RetroButton";
import { createClient } from "@/lib/supabase/client";

type Mode = "signin" | "signup";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const configured = Boolean(createClient());

  function validate(): string | null {
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return "Enter a valid email address.";
    if (password.length < 8) return "Password must be at least 8 characters.";
    return null;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);

    const problem = validate();
    if (problem) {
      setError(problem);
      return;
    }

    const supabase = createClient();
    if (!supabase) {
      setError(
        "Auth isn't configured yet. Add your Supabase keys to .env.local (see .env.example).",
      );
      return;
    }

    setBusy(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });
        if (error) {
          setError(error.message);
        } else {
          setNotice(
            "Account created. Check your email to confirm, then sign in.",
          );
          setMode("signin");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) {
          setError(error.message);
        } else {
          router.push("/");
          router.refresh();
        }
      }
    } finally {
      setBusy(false);
    }
  }

  const tab = (m: Mode, label: string) => (
    <button
      type="button"
      onClick={() => {
        setMode(m);
        setError(null);
        setNotice(null);
      }}
      aria-pressed={mode === m}
      className={`flex-1 border-2 border-bean px-3 py-2 font-body text-sm font-bold uppercase tracking-wide transition-colors ${
        mode === m
          ? "bg-bloodred text-vanilla shadow-pressed"
          : "bg-vanilla text-bean shadow-bevel hover:bg-vanilla-soft"
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <RetroWindow
        title={mode === "signin" ? "Sign in" : "Create account"}
        code="AUTH //"
      >
        <div className="mb-4 flex gap-2">
          {tab("signin", "Sign In")}
          {tab("signup", "Sign Up")}
        </div>

        {!configured && (
          <p className="mb-4 border border-dashed border-darkgreen bg-vanilla-soft px-3 py-2 font-mono text-[11px] text-darkgreen">
            MOCK MODE // Supabase keys not set. Sign-in is disabled until you
            add them to <span className="text-bloodred">.env.local</span>.
          </p>
        )}

        {error && (
          <div
            role="alert"
            className="mb-4 border-2 border-bloodred bg-vanilla px-3 py-2 shadow-window"
          >
            <span className="font-pixel text-[9px] uppercase text-bloodred">
              ⚠ error //
            </span>
            <p className="mt-1 font-body text-sm text-bean">{error}</p>
          </div>
        )}

        {notice && (
          <div className="mb-4 border-2 border-darkgreen bg-vanilla-soft px-3 py-2">
            <p className="font-body text-sm text-darkgreen">{notice}</p>
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <label className="block">
            <span className="mb-1 block font-mono text-xs uppercase text-darkgreen">
              Email
            </span>
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border-2 border-bean bg-vanilla px-3 py-2 font-body text-sm text-bean shadow-pressed focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="mb-1 block font-mono text-xs uppercase text-darkgreen">
              Password
            </span>
            <input
              type="password"
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border-2 border-bean bg-vanilla px-3 py-2 font-body text-sm text-bean shadow-pressed focus:outline-none"
            />
            {mode === "signup" && (
              <span className="mt-1 block font-mono text-[10px] text-darkgreen-soft">
                8+ characters.
              </span>
            )}
          </label>

          <RetroButton
            type="submit"
            variant="primary"
            className="w-full"
            disabled={busy}
          >
            {busy
              ? "Working…"
              : mode === "signin"
                ? "Sign in ▸"
                : "Create account ▸"}
          </RetroButton>
        </form>

        {/* GitHub OAuth — flip on as a provider in the Supabase dashboard,
            then this button just needs wiring to signInWithOAuth. */}
        <div className="mt-5 border-t border-darkgreen/40 pt-4">
          <RetroButton type="button" className="w-full" disabled title="Coming soon">
            Continue with GitHub (coming soon)
          </RetroButton>
          <p className="mt-2 text-center font-mono text-[10px] text-darkgreen-soft">
            OAuth activates once GitHub is enabled in Supabase — no redeploy
            needed.
          </p>
        </div>
      </RetroWindow>

      <p className="mt-4 text-center font-mono text-xs text-darkgreen">
        <Link href="/" className="text-bloodred underline">
          ← back to respawned.
        </Link>
      </p>
    </div>
  );
}
