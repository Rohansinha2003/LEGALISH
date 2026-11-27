"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search, Bell, Mic, Sun, Moon, ChevronDown, LogOut, Settings } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { VoiceFirstModal } from "./VoiceFirstModal";
import { ProfileModal } from "./ProfileModal";
import { privacyV3Api, NotificationItem } from "@/lib/api";
import { Logo } from "./Logo";
import { useAuth } from "./AuthProvider";

const PRIMARY_LINKS = [
  { href: "/cases", label: "Cases" },
  { href: "/upload", label: "Documents" },
  { href: "/chat", label: "Ask" },
  { href: "/caselaw", label: "Research" },
  { href: "/create", label: "Drafts" },
];

const MORE_LINKS = [
  { href: "/translate", label: "Translate", desc: "Legal text in 11 Indian languages" },
  { href: "/procedures", label: "Procedures", desc: "Step-by-step legal processes" },
  { href: "/compare", label: "Compare", desc: "Spot differences between versions" },
  { href: "/legal-aid", label: "Free legal aid", desc: "DLSA / NALSA eligibility" },
  { href: "/lawyers", label: "Find an advocate", desc: "Bar Council verified" },
  { href: "/easy-help", label: "Easy help", desc: "Simple, guided mode" },
];

function initials(name?: string, email?: string | null) {
  const source = (name || email || "?").trim();
  const parts = source.split(/[\s@._-]+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "?") + (name && parts[1] ? parts[1][0] : "")).toUpperCase();
}

function useClickOutside<T extends HTMLElement>(open: boolean, onClose: () => void) {
  const ref = useRef<T>(null);
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("mousedown", handler);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", handler);
      document.removeEventListener("keydown", esc);
    };
  }, [open, onClose]);
  return ref;
}

export function Navbar() {
  const pathname = usePathname() ?? "/";

  const [voiceOpen, setVoiceOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifsOpen, setNotifsOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [isDark, setIsDark] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const { authEnabled, user, signOut } = useAuth();
  // With auth on, personal features (notifications, account) need a signed-in user.
  const signedIn = !authEnabled || Boolean(user);

  const notifsRef = useClickOutside<HTMLDivElement>(notifsOpen, () => setNotifsOpen(false));
  const moreRef = useClickOutside<HTMLDivElement>(moreOpen, () => setMoreOpen(false));
  const accountRef = useClickOutside<HTMLDivElement>(accountOpen, () => setAccountOpen(false));

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sync with pre-hydration theme script
    setIsDark(document.documentElement.classList.contains("dark"));
  }, []);

  useEffect(() => {
    if (!signedIn) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- clear on sign-out
      setNotifications([]);
      return;
    }
    privacyV3Api
      .notifications()
      .then((n) => setNotifications(n ?? []))
      .catch(() => setNotifications([]));
  }, [signedIn, user?.id]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- close menus on navigation
    setMoreOpen(false);
    setNotifsOpen(false);
    setAccountOpen(false);
  }, [pathname]);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {}
  };

  // Full-screen Document Analysis Studio has its own chrome
  if (pathname.startsWith("/analyze/")) return null;

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");
  const moreActive = MORE_LINKS.some((l) => isActive(l.href));

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line bg-canvas/80 backdrop-blur-xl supports-[backdrop-filter]:bg-canvas/70">
        <div className="container-page flex h-14 items-center gap-4 lg:gap-6">
          <Link href="/" aria-label="LegalSaathi home" className="shrink-0">
            <Logo />
          </Link>

          <nav aria-label="Primary" className="hidden lg:flex items-center gap-0.5 text-sm">
            {PRIMARY_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={`rounded-md px-2.5 py-1.5 transition-colors ${
                  isActive(link.href) ? "text-fg font-medium" : "text-fg-muted hover:text-fg"
                }`}
              >
                {link.label}
              </Link>
            ))}

            <div ref={moreRef} className="relative">
              <button
                onClick={() => setMoreOpen((v) => !v)}
                aria-expanded={moreOpen}
                aria-haspopup="menu"
                className={`flex items-center gap-1 rounded-md px-2.5 py-1.5 transition-colors ${
                  moreActive || moreOpen ? "text-fg" : "text-fg-muted hover:text-fg"
                }`}
              >
                More
                <ChevronDown className={`h-3.5 w-3.5 transition-transform ${moreOpen ? "rotate-180" : ""}`} />
              </button>
              {moreOpen && (
                <div
                  role="menu"
                  className="absolute left-0 top-full mt-2 w-72 rounded-xl border border-line bg-surface p-1.5 shadow-lg animate-in fade-in-0 zoom-in-95 duration-150"
                >
                  {MORE_LINKS.map((l) => (
                    <Link
                      key={l.href}
                      href={l.href}
                      role="menuitem"
                      className="block rounded-lg px-3 py-2 hover:bg-subtle transition-colors"
                    >
                      <div className="text-sm text-fg">{l.label}</div>
                      <div className="text-xs text-fg-subtle">{l.desc}</div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </nav>

          <div className="ml-auto flex items-center gap-1">
            <button
              onClick={() => window.dispatchEvent(new CustomEvent("open-command-palette"))}
              className="hidden md:flex lg:hidden xl:flex h-8 w-52 items-center gap-2 rounded-lg border border-line bg-surface px-2.5 text-sm text-fg-subtle transition-colors hover:border-line-strong"
              aria-label="Search (Command K)"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="flex-1 text-left">Search…</span>
              <kbd className="kbd">⌘K</kbd>
            </button>
            <button
              onClick={() => window.dispatchEvent(new CustomEvent("open-command-palette"))}
              className="icon-btn md:hidden lg:inline-flex xl:hidden"
              aria-label="Search"
            >
              <Search className="h-4 w-4" />
            </button>

            <button
              onClick={() => setVoiceOpen(true)}
              className="icon-btn hidden sm:inline-flex"
              aria-label="Speak your question"
            >
              <Mic className="h-4 w-4" />
            </button>

            <button
              onClick={toggleTheme}
              className="icon-btn"
              aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {signedIn && (
            <div ref={notifsRef} className="relative">
              <button
                onClick={() => setNotifsOpen((v) => !v)}
                className="icon-btn relative"
                aria-label={`Notifications (${notifications.length})`}
                aria-expanded={notifsOpen}
              >
                <Bell className="h-4 w-4" />
                {notifications.length > 0 && (
                  <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-danger ring-2 ring-canvas" />
                )}
              </button>

              {notifsOpen && (
                <div className="absolute right-0 top-full mt-2 w-80 rounded-xl border border-line bg-surface shadow-lg animate-in fade-in-0 zoom-in-95 duration-150">
                  <div className="flex items-center justify-between border-b border-line px-4 py-3">
                    <span className="text-sm font-medium">Notifications</span>
                    <span className="text-xs text-fg-subtle">{notifications.length} new</span>
                  </div>
                  <ul className="max-h-72 overflow-y-auto p-1.5">
                    {notifications.length === 0 && (
                      <li className="px-2.5 py-6 text-center text-sm text-fg-subtle">You&apos;re all caught up.</li>
                    )}
                    {notifications.map((n) => (
                      <li key={n.id} className="flex gap-3 rounded-lg px-2.5 py-2.5 hover:bg-subtle">
                        <span
                          className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
                            n.severity === "high" || n.severity === "critical" ? "bg-danger" : "bg-warning"
                          }`}
                        />
                        <div className="min-w-0">
                          <p className="text-sm text-fg">{n.title}</p>
                          <p className="text-xs leading-relaxed text-fg-muted">{n.message}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                  <div className="flex items-center justify-between border-t border-line px-4 py-2.5 text-xs">
                    <Link href="/dashboard" className="font-medium text-fg hover:underline underline-offset-4">
                      View all deadlines
                    </Link>
                    <Link href="/privacy" className="text-fg-subtle hover:text-fg">
                      Settings
                    </Link>
                  </div>
                </div>
              )}
            </div>
            )}

            <div className="mx-1.5 hidden h-5 w-px bg-line sm:block" />

            {authEnabled && user ? (
              <div ref={accountRef} className="relative">
                <button
                  onClick={() => setAccountOpen((v) => !v)}
                  aria-label="Account menu"
                  aria-haspopup="menu"
                  aria-expanded={accountOpen}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-subtle text-xs font-semibold text-fg ring-1 ring-line transition-colors hover:ring-line-strong"
                >
                  {initials(user.user_metadata?.full_name, user.email)}
                </button>
                {accountOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 top-full mt-2 w-64 rounded-xl border border-line bg-surface p-1.5 shadow-lg animate-in fade-in-0 zoom-in-95 duration-150"
                  >
                    <div className="border-b border-line px-3 py-2.5">
                      <p className="truncate text-sm font-medium text-fg">{user.user_metadata?.full_name || "Your account"}</p>
                      <p className="truncate text-xs text-fg-subtle">{user.email}</p>
                    </div>
                    <button
                      role="menuitem"
                      onClick={() => {
                        setAccountOpen(false);
                        setProfileOpen(true);
                      }}
                      className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-fg hover:bg-subtle"
                    >
                      <Settings className="h-4 w-4 text-fg-muted" /> Profile &amp; settings
                    </button>
                    <button
                      role="menuitem"
                      onClick={() => signOut()}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-fg hover:bg-subtle"
                    >
                      <LogOut className="h-4 w-4 text-fg-muted" /> Sign out
                    </button>
                  </div>
                )}
              </div>
            ) : authEnabled ? (
              <Link
                href="/login"
                className="hidden sm:block rounded-md px-2.5 py-1.5 text-sm text-fg-muted transition-colors hover:text-fg"
              >
                Sign in
              </Link>
            ) : (
              <button onClick={() => setProfileOpen(true)} className="icon-btn" aria-label="Profile & settings">
                <Settings className="h-4 w-4" />
              </button>
            )}
            <Link
              href="/dashboard"
              className={`btn-primary h-8 px-3 text-[13px] ${authEnabled && user ? "hidden" : "hidden sm:inline-flex"}`}
            >
              Get started
            </Link>
          </div>
        </div>
      </header>

      <VoiceFirstModal open={voiceOpen} onClose={() => setVoiceOpen(false)} />
      <ProfileModal isOpen={profileOpen} onClose={() => setProfileOpen(false)} />
    </>
  );
}
