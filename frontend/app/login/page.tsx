"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { authEnabled, getSupabase, safeNextPath } from "@/lib/supabase";
import { useAuth } from "@/components/AuthProvider";

type Mode = "signin" | "signup" | "link" | "reset";

const TITLES: Record<Mode, { title: string; cta: string }> = {
  signin: { title: "Sign in to LegalSaathi", cta: "Sign in" },
  signup: { title: "Create your account", cta: "Create account" },
  link: { title: "Email me a sign-in link", cta: "Send link" },
  reset: { title: "Reset your password", cta: "Send reset link" },
};

function friendlyError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials")) return "That email and password don't match. Please try again.";
  if (m.includes("email not confirmed")) return "Please confirm your email first — check your inbox for the link.";
  if (m.includes("already registered")) return "An account with this email already exists. Try signing in instead.";
  if (m.includes("password should be")) return "Your password must be at least 8 characters.";
  if (m.includes("rate limit")) return "Too many attempts. Please wait a minute and try again.";
  if (m.includes("failed to fetch") || m.includes("network")) return "We couldn't reach the sign-in service. Check your connection and try again.";
  return message;
}

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNextPath(params.get("next"));
  const { session, loading } = useAuth();

  const [mode, setMode] = useState<Mode>("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Already signed in (or just completed an email-link sign-in): continue.
  useEffect(() => {
    if (!loading && session) router.replace(next);
  }, [loading, session, next, router]);

  const switchMode = (m: Mode) => {
    setMode(m);
    setError(null);
    setNotice(null);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const sb = getSupabase();
    if (!sb) return;
    setError(null);
    setNotice(null);

    const cleanEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) return setError("Please enter a valid email address.");
    if ((mode === "signin" || mode === "signup") && password.length < 8)
      return setError("Your password must be at least 8 characters.");
    if (mode === "signup" && !name.trim()) return setError("Please enter your name.");

    const redirectTo = `${window.location.origin}/login?next=${encodeURIComponent(next)}`;
    setBusy(true);
    try {
      if (mode === "signin") {
        const { error } = await sb.auth.signInWithPassword({ email: cleanEmail, password });
        if (error) throw error;
        router.replace(next);
      } else if (mode === "signup") {
        const { data, error } = await sb.auth.signUp({
          email: cleanEmail,
          password,
          options: { data: { full_name: name.trim() }, emailRedirectTo: redirectTo },
        });
        if (error) throw error;
        if (data.session) router.replace(next);
        else setNotice(`We've sent a confirmation link to ${cleanEmail}. Open it to finish creating your account.`);
      } else if (mode === "link") {
        const { error } = await sb.auth.signInWithOtp({ email: cleanEmail, options: { emailRedirectTo: redirectTo } });
        if (error) throw error;
        setNotice(`Check ${cleanEmail} for a sign-in link.`);
      } else {
        const { error } = await sb.auth.resetPasswordForEmail(cleanEmail, { redirectTo });
        if (error) throw error;
        setNotice(`If an account exists for ${cleanEmail}, a password reset link is on its way.`);
      }
    } catch (err) {
      setError(friendlyError(err instanceof Error ? err.message : "Something went wrong. Please try again."));
    } finally {
      setBusy(false);
    }
  };

  if (!authEnabled) {
    return (
      <div className="space-y-4 text-center">
        <h1 className="font-serif text-3xl font-normal tracking-tight">Sign-in isn&apos;t configured</h1>
        <p className="text-sm text-fg-muted">
          This environment runs without accounts. Set <code className="font-mono text-xs">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
          <code className="font-mono text-xs">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to enable sign-in.
        </p>
        <Link href="/dashboard" className="btn-primary">
          Continue to the app
        </Link>
      </div>
    );
  }

  const { title, cta } = TITLES[mode];
  const needsPassword = mode === "signin" || mode === "signup";

  return (
    <div>
      <h1 className="text-center font-serif text-3xl font-normal tracking-tight">{title}</h1>
      <p className="mt-2 text-center text-sm text-fg-muted">
        {mode === "signup"
          ? "Keep your cases, documents and drafts in one private place."
          : mode === "signin"
            ? "Welcome back."
            : "We'll email you a secure link."}
      </p>

      <form onSubmit={submit} noValidate className="mt-8 space-y-4">
        {mode === "signup" && (
          <div>
            <label htmlFor="name" className="mb-1.5 block text-sm font-medium">
              Full name
            </label>
            <input id="name" className="input" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
        )}
        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-medium">
            Email
          </label>
          <input
            id="email"
            type="email"
            className="input"
            autoComplete="email"
            inputMode="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        {needsPassword && (
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="password" className="block text-sm font-medium">
                Password
              </label>
              {mode === "signin" && (
                <button type="button" onClick={() => switchMode("reset")} className="text-xs text-fg-muted hover:text-fg">
                  Forgot password?
                </button>
              )}
            </div>
            <input
              id="password"
              type="password"
              className="input"
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {mode === "signup" && <p className="mt-1.5 text-xs text-fg-subtle">At least 8 characters.</p>}
          </div>
        )}

        {error && (
          <p role="alert" className="rounded-lg border border-danger-line bg-danger-subtle px-3 py-2 text-sm text-danger">
            {error}
          </p>
        )}
        {notice && (
          <p role="status" className="rounded-lg border border-success-line bg-success-subtle px-3 py-2 text-sm text-success">
            {notice}
          </p>
        )}

        <button type="submit" disabled={busy} className="btn-primary h-10 w-full">
          {busy ? "Please wait…" : cta}
        </button>
      </form>

      <div className="mt-6 space-y-2 text-center text-sm text-fg-muted">
        {mode === "signin" && (
          <>
            <p>
              New here?{" "}
              <button onClick={() => switchMode("signup")} className="font-medium text-fg hover:underline underline-offset-4">
                Create an account
              </button>
            </p>
            <p>
              <button onClick={() => switchMode("link")} className="hover:text-fg">
                Email me a sign-in link instead
              </button>
            </p>
          </>
        )}
        {mode !== "signin" && (
          <p>
            <button onClick={() => switchMode("signin")} className="font-medium text-fg hover:underline underline-offset-4">
              Back to sign in
            </button>
          </p>
        )}
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="container-page flex flex-1 items-start justify-center py-16 sm:py-24">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex justify-center">
          <span aria-hidden className="flex h-10 w-10 items-center justify-center rounded-lg bg-ink font-serif text-xl text-on-ink">
            §
          </span>
        </div>
        <Suspense fallback={<p className="text-center text-sm text-fg-subtle">Loading…</p>}>
          <LoginForm />
        </Suspense>
        <p className="mt-10 text-center text-xs leading-relaxed text-fg-subtle">
          LegalSaathi provides legal information, not legal advice. By continuing you agree to our{" "}
          <Link href="/privacy" className="underline underline-offset-2 hover:text-fg">
            privacy terms
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
