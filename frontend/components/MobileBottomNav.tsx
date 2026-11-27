"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Briefcase, MessageSquare, FileText, User } from "lucide-react";
import { ProfileModal } from "./ProfileModal";
import { useAuth } from "./AuthProvider";

const TABS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/cases", label: "Cases", icon: Briefcase },
  { href: "/chat", label: "Ask", icon: MessageSquare },
  { href: "/upload", label: "Documents", icon: FileText },
];

export function MobileBottomNav() {
  const pathname = usePathname() ?? "/";
  const [profileOpen, setProfileOpen] = useState(false);
  const { authEnabled, user } = useAuth();

  if (pathname.startsWith("/analyze/")) return null;

  const item = "flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] transition-colors";

  return (
    <>
      <nav
        aria-label="Mobile"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-canvas/90 backdrop-blur-xl md:hidden pb-[env(safe-area-inset-bottom)]"
      >
        <div className="mx-auto flex max-w-md">
          {TABS.map(({ href, label, icon: Icon }) => {
            const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`${item} ${active ? "text-fg" : "text-fg-subtle"}`}
              >
                <Icon className="h-5 w-5" strokeWidth={active ? 2.2 : 1.8} />
                {label}
              </Link>
            );
          })}
          {authEnabled && !user ? (
            <Link href="/login" className={`${item} ${pathname === "/login" ? "text-fg" : "text-fg-subtle"}`}>
              <User className="h-5 w-5" strokeWidth={1.8} />
              Sign in
            </Link>
          ) : (
            <button onClick={() => setProfileOpen(true)} className={`${item} text-fg-subtle`}>
              <User className="h-5 w-5" strokeWidth={1.8} />
              Profile
            </button>
          )}
        </div>
      </nav>
      <ProfileModal isOpen={profileOpen} onClose={() => setProfileOpen(false)} />
    </>
  );
}
