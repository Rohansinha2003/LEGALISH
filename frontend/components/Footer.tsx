"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./Logo";

const COLUMNS = [
  {
    title: "Product",
    links: [
      { href: "/cases", label: "Case workspace" },
      { href: "/upload", label: "Document analysis" },
      { href: "/chat", label: "Ask a question" },
      { href: "/create", label: "Drafting" },
      { href: "/translate", label: "Translation" },
    ],
  },
  {
    title: "Resources",
    links: [
      { href: "/caselaw", label: "Bare Acts & case law" },
      { href: "/procedures", label: "Legal procedures" },
      { href: "/legal-aid", label: "Free legal aid" },
      { href: "/easy-help", label: "Easy help" },
      { href: "/lawyers", label: "Find an advocate" },
    ],
  },
  {
    title: "Trust",
    links: [
      { href: "/privacy", label: "Privacy & DPDP" },
      { href: "/privacy#terms", label: "Terms" },
      { href: "/privacy#disclaimer", label: "Disclaimer" },
      { href: "/pricing", label: "Pricing" },
    ],
  },
];

export function Footer() {
  const pathname = usePathname();
  if (pathname?.startsWith("/analyze/")) return null;

  return (
    <footer className="border-t border-line pb-20 md:pb-0">
      <div className="container-page py-14">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-5">
          <div className="col-span-2 space-y-3">
            <Logo />
            <p className="max-w-xs text-sm leading-relaxed text-fg-muted">
              A digital legal companion for India. Understand your situation, organise your evidence and know what to do
              next — in your own language.
            </p>
          </div>
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h4 className="mb-3 text-sm font-medium text-fg">{col.title}</h4>
              <ul className="space-y-2 text-sm">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-fg-muted transition-colors hover:text-fg">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-line pt-6 text-xs text-fg-subtle sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} LegalSaathi</p>
          <p className="max-w-xl sm:text-right">
            LegalSaathi provides legal information, not legal advice, and is not a law firm. For urgent or high-stakes
            matters, consult a licensed advocate.
          </p>
        </div>
      </div>
    </footer>
  );
}
