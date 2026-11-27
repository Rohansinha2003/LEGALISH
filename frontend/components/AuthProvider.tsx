"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import type { Session, User } from "@supabase/supabase-js";
import { authEnabled, getSupabase, isPublicPath } from "@/lib/supabase";

type AuthState = {
  authEnabled: boolean;
  loading: boolean;
  session: Session | null;
  user: User | null;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthState>({
  authEnabled: false,
  loading: false,
  session: null,
  user: null,
  signOut: async () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname() ?? "/";
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(authEnabled);
  // A deliberate sign-out navigates home itself; don't also trigger the "please sign in" redirect.
  const signingOut = useRef(false);

  useEffect(() => {
    const sb = getSupabase();
    if (!sb) return;
    let active = true;
    sb.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session);
      setLoading(false);
    });
    const { data: sub } = sb.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      setLoading(false);
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const mustSignIn = authEnabled && !loading && !session && !isPublicPath(pathname);

  useEffect(() => {
    if (!mustSignIn || signingOut.current) return;
    const next = window.location.pathname + window.location.search;
    router.replace(`/login?next=${encodeURIComponent(next)}`);
  }, [mustSignIn, router]);

  const signOut = useCallback(async () => {
    signingOut.current = true;
    const sb = getSupabase();
    if (sb) {
      // Revoke the session server-side; if Supabase is unreachable, still sign out locally.
      const { error } = await sb.auth.signOut();
      if (error) await sb.auth.signOut({ scope: "local" });
    }
    setSession(null);
    router.replace("/");
  }, [router]);

  // Sign-out finished once we're on a public page again.
  useEffect(() => {
    if (signingOut.current && isPublicPath(pathname)) signingOut.current = false;
  }, [pathname]);

  return (
    <AuthContext.Provider value={{ authEnabled, loading, session, user: session?.user ?? null, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

/** Wraps page content: private pages render (and fire API calls) only once signed in. */
export function AuthGate({ children }: { children: React.ReactNode }) {
  const { loading, session } = useAuth();
  const pathname = usePathname() ?? "/";
  const blocked = authEnabled && !isPublicPath(pathname) && (loading || !session);
  if (!blocked) return <>{children}</>;
  return (
    <div className="flex flex-1 items-center justify-center py-32" role="status" aria-live="polite">
      <span className="text-sm text-fg-subtle">{loading ? "Loading…" : "Redirecting to sign in…"}</span>
    </div>
  );
}
