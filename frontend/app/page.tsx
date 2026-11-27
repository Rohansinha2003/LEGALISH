"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowRight,
  ArrowUp,
  Paperclip,
  Mic,
  FolderOpen,
  FileSearch,
  MessageSquareText,
  CalendarClock,
  PenLine,
  Languages,
  Check,
  ShieldCheck,
} from "lucide-react";
import { VoiceFirstModal } from "@/components/VoiceFirstModal";

const PROMPTS = [
  "My landlord won't return my deposit",
  "I received a cheque bounce notice",
  "Fired without notice pay",
];

const FEATURES = [
  {
    icon: FolderOpen,
    title: "Case workspace",
    desc: "Documents, people, evidence, timeline and drafts for one matter — together in one place.",
    href: "/cases",
  },
  {
    icon: FileSearch,
    title: "Document analysis",
    desc: "Upload an agreement or notice. See key clauses, dates, obligations and risks in plain words.",
    href: "/upload",
  },
  {
    icon: MessageSquareText,
    title: "Answers with sources",
    desc: "Ask in your own words. Every answer links back to the Indian statute or judgment it relies on.",
    href: "/chat",
  },
  {
    icon: CalendarClock,
    title: "Timeline & deadlines",
    desc: "Dates are pulled from your documents automatically, so limitation periods aren't missed.",
    href: "/dashboard",
  },
  {
    icon: PenLine,
    title: "Drafting",
    desc: "Legal notices, rental agreements, affidavits and complaints from a guided, step-by-step form.",
    href: "/create",
  },
  {
    icon: Languages,
    title: "Your language",
    desc: "Read and listen in 11 Indian languages, in Legal, Simple or Very Simple mode.",
    href: "/translate",
  },
];

const STEPS = [
  {
    title: "Tell us what happened",
    desc: "Describe your issue by typing or speaking, or upload the documents you have.",
  },
  {
    title: "Understand where you stand",
    desc: "See the relevant law, what supports you, what's missing and how urgent it is.",
  },
  {
    title: "Take the next step",
    desc: "Get a checklist, a ready draft, or a case brief to hand to an advocate.",
  },
];

const LANGUAGES = [
  { code: "hi", name: "Hindi", script: "हिन्दी", sample: "आपकी सुरक्षा जमा राशि 15 दिनों के भीतर वापस की जानी चाहिए।" },
  { code: "bn", name: "Bengali", script: "বাংলা", sample: "আপনার জামানত ১৫ দিনের মধ্যে ফেরত দেওয়া উচিত।" },
  { code: "ta", name: "Tamil", script: "தமிழ்", sample: "உங்கள் முன்பணம் 15 நாட்களுக்குள் திரும்ப வழங்கப்பட வேண்டும்." },
  { code: "te", name: "Telugu", script: "తెలుగు", sample: "మీ సెక్యూరిటీ డిపాజిట్ 15 రోజుల్లో తిరిగి ఇవ్వాలి." },
  { code: "mr", name: "Marathi", script: "मराठी", sample: "तुमची सुरक्षा ठेव १५ दिवसांत परत केली पाहिजे." },
  { code: "gu", name: "Gujarati", script: "ગુજરાતી", sample: "તમારી સિક્યોરિટી ડિપોઝિટ 15 દિવસમાં પરત થવી જોઈએ." },
  { code: "kn", name: "Kannada", script: "ಕನ್ನಡ", sample: "ನಿಮ್ಮ ಭದ್ರತಾ ಠೇವಣಿಯನ್ನು 15 ದಿನಗಳಲ್ಲಿ ಮರುಪಾವತಿಸಬೇಕು." },
  { code: "ml", name: "Malayalam", script: "മലയാളം", sample: "നിങ്ങളുടെ സെക്യൂരിറ്റി ഡെപ്പോസിറ്റ് 15 ദിവസത്തിനകം തിരികെ നൽകണം." },
];

const PRINCIPLES = [
  "Grounded in official Bare Acts and court judgments",
  "Personal details like Aadhaar and PAN are redacted",
  "Your documents are never used to train models",
  "Clear about what is law, what is AI, and what needs an advocate",
];

function SectionHeader({ eyebrow, title, desc }: { eyebrow: string; title: string; desc?: string }) {
  return (
    <div className="max-w-2xl">
      <p className="eyebrow mb-3">{eyebrow}</p>
      <h2 className="font-serif text-3xl font-normal leading-tight tracking-tight text-fg sm:text-4xl">{title}</h2>
      {desc && <p className="mt-3 text-base leading-relaxed text-fg-muted">{desc}</p>}
    </div>
  );
}

export default function LandingPage() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [lang, setLang] = useState("hi");

  const submit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const q = query.trim();
    if (q) router.push(`/chat?q=${encodeURIComponent(q)}`);
  };

  const sample = LANGUAGES.find((l) => l.code === lang)!;

  return (
    <div className="bg-canvas text-fg">
      {/* ── Hero ───────────────────────────────────────── */}
      <section className="relative overflow-hidden">
        <div aria-hidden className="subtle-grid-pattern pointer-events-none absolute inset-0 opacity-60" />
        <div className="container-page relative pb-20 pt-20 sm:pt-28 md:pb-28">
          <div className="mx-auto max-w-3xl text-center">
            <Link
              href="/translate"
              className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-xs text-fg-muted transition-colors hover:border-line-strong hover:text-fg"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-success" />
              Now in 11 Indian languages
              <ArrowRight className="h-3 w-3" />
            </Link>

            <h1 className="mt-7 font-serif text-[2.75rem] font-normal leading-[1.05] tracking-[-0.025em] text-fg sm:text-6xl md:text-7xl">
              Understand the law.
              <br />
              <span className="text-fg-subtle">Know what to do next.</span>
            </h1>

            <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-fg-muted sm:text-lg">
              LegalSaathi explains your legal situation in plain language, organises your evidence and helps you take
              the next step — with sources you can check.
            </p>
          </div>

          {/* Composer */}
          <form onSubmit={submit} className="mx-auto mt-10 max-w-2xl">
            <div className="rounded-2xl border border-line bg-surface shadow-md transition-shadow focus-within:border-line-strong focus-within:shadow-lg">
              <label htmlFor="hero-query" className="sr-only">
                Describe your legal issue
              </label>
              <textarea
                id="hero-query"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    submit();
                  }
                }}
                placeholder="Describe what happened, or paste a clause from your document…"
                rows={3}
                className="block w-full resize-none bg-transparent px-5 pt-4 text-[15px] leading-relaxed text-fg placeholder:text-fg-subtle focus:outline-none"
              />
              <div className="flex items-center justify-between px-3 pb-3 pt-1">
                <div className="flex items-center gap-0.5">
                  <Link href="/upload" className="icon-btn" aria-label="Upload a document" title="Upload a document">
                    <Paperclip className="h-4 w-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setVoiceOpen(true)}
                    className="icon-btn"
                    aria-label="Speak instead"
                    title="Speak instead"
                  >
                    <Mic className="h-4 w-4" />
                  </button>
                </div>
                <button
                  type="submit"
                  disabled={!query.trim()}
                  aria-label="Ask"
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-ink text-on-ink transition-opacity hover:bg-ink-hover disabled:opacity-25"
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {PROMPTS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setQuery(p)}
                  className="rounded-full border border-line bg-surface px-3 py-1.5 text-xs text-fg-muted transition-colors hover:border-line-strong hover:text-fg"
                >
                  {p}
                </button>
              ))}
            </div>
          </form>
        </div>
      </section>

      {/* ── Demo ───────────────────────────────────────── */}
      <section className="border-t border-line">
        <div className="container-page py-24">
          <SectionHeader
            eyebrow="How it reads your documents"
            title="From legalese to plain language."
            desc="LegalSaathi points out the clauses that matter, explains them simply and shows the law behind it."
          />

          <div className="mt-12 grid overflow-hidden rounded-2xl border border-line bg-surface md:grid-cols-2">
            {/* Document */}
            <div className="border-b border-line p-6 sm:p-8 md:border-b-0 md:border-r">
              <div className="mb-6 flex items-center justify-between text-xs text-fg-subtle">
                <span>Residential tenancy agreement</span>
                <span className="font-mono">p. 4 / 8</span>
              </div>
              <div className="space-y-5 font-serif text-[15px] leading-relaxed text-fg-subtle">
                <p>
                  13. The Lessee shall maintain the premises in tenantable repair, reasonable wear and tear excepted…
                </p>
                <p className="-mx-3 rounded-lg border-l-2 border-warning bg-warning-subtle px-3 py-2 text-fg">
                  14.2 The Lessor reserves the unconditional right to forfeit the entire security deposit of ₹50,000/-
                  in the event of early determination of lease prior to lock-in, notwithstanding 30 days written
                  notice.
                </p>
                <p>15. Courts in New Delhi shall have exclusive jurisdiction over any dispute arising hereunder…</p>
              </div>
            </div>

            {/* Explanation */}
            <div className="p-6 sm:p-8">
              <div className="mb-6 flex items-center justify-between text-xs">
                <span className="text-fg-subtle">Clause 14.2, explained</span>
                <span className="inline-flex items-center gap-1 text-warning">
                  <span className="h-1.5 w-1.5 rounded-full bg-warning" />
                  Needs attention
                </span>
              </div>
              <dl className="space-y-5 text-sm leading-relaxed">
                <div>
                  <dt className="font-medium text-fg">What it means</dt>
                  <dd className="mt-1 text-fg-muted">
                    If you leave before the lock-in ends, your landlord can keep the full ₹50,000 deposit — even if you
                    give 30 days&apos; notice.
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-fg">What the law says</dt>
                  <dd className="mt-1 text-fg-muted">
                    Under Section 74 of the Indian Contract Act, 1872, a landlord generally can&apos;t keep more than
                    reasonable compensation for actual loss. Full forfeiture may be challenged as a penalty.
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-fg">What you can do</dt>
                  <dd className="mt-1 text-fg-muted">
                    Ask to change it so only actual rent loss is deducted, capped at one month.
                  </dd>
                </div>
              </dl>
              <div className="mt-8 flex items-center justify-between border-t border-line pt-4 text-xs">
                <span className="inline-flex items-center gap-1.5 text-fg-subtle">
                  <ShieldCheck className="h-3.5 w-3.5 text-success" />
                  Indian Contract Act, 1872 · s. 74
                </span>
                <Link href="/upload" className="inline-flex items-center gap-1 font-medium text-fg hover:underline underline-offset-4">
                  Try with your document <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Features ───────────────────────────────────── */}
      <section className="border-t border-line">
        <div className="container-page py-24">
          <SectionHeader
            eyebrow="What's inside"
            title="Everything for your matter, in one calm place."
          />
          <div className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, desc, href }) => (
              <Link key={title} href={href} className="group bg-surface p-6 transition-colors hover:bg-subtle sm:p-7">
                <Icon className="h-5 w-5 text-fg-muted" strokeWidth={1.6} />
                <h3 className="mt-5 flex items-center gap-1.5 text-[15px] font-medium text-fg">
                  {title}
                  <ArrowRight className="h-3.5 w-3.5 -translate-x-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-fg-muted">{desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works ───────────────────────────────── */}
      <section id="how-it-works" className="border-t border-line scroll-mt-14">
        <div className="container-page py-24">
          <SectionHeader eyebrow="How it works" title="Three steps to clarity." />
          <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
            {STEPS.map((s, i) => (
              <li key={s.title} className="border-t border-fg pt-5">
                <span className="font-mono text-xs text-fg-subtle">0{i + 1}</span>
                <h3 className="mt-3 text-[15px] font-medium text-fg">{s.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-fg-muted">{s.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── Languages ──────────────────────────────────── */}
      <section className="border-t border-line">
        <div className="container-page grid gap-12 py-24 lg:grid-cols-2 lg:items-center">
          <div>
            <SectionHeader
              eyebrow="Multilingual"
              title="The law, in the language you think in."
              desc="Switch languages without losing dates, amounts or legal meaning. Listen aloud if reading is hard."
            />
            <div className="mt-8 flex flex-wrap gap-1.5">
              {LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  onClick={() => setLang(l.code)}
                  aria-pressed={lang === l.code}
                  className={`rounded-full px-3 py-1.5 text-sm transition-colors ${
                    lang === l.code
                      ? "bg-ink text-on-ink"
                      : "border border-line bg-surface text-fg-muted hover:border-line-strong hover:text-fg"
                  }`}
                >
                  {l.script}
                </button>
              ))}
            </div>
          </div>

          <figure className="rounded-2xl border border-line bg-surface p-8 sm:p-10">
            <p className="text-xs text-fg-subtle">English</p>
            <p className="mt-1 text-fg-muted">Your security deposit must be returned within 15 days.</p>
            <div className="my-6 h-px bg-line" />
            <p className="text-xs text-fg-subtle">{sample.name}</p>
            <blockquote key={sample.code} className="mt-1 text-xl leading-relaxed text-fg animate-in fade-in-0 duration-300 sm:text-2xl">
              {sample.sample}
            </blockquote>
          </figure>
        </div>
      </section>

      {/* ── Trust ──────────────────────────────────────── */}
      <section className="border-t border-line">
        <div className="container-page grid gap-12 py-24 lg:grid-cols-2">
          <SectionHeader
            eyebrow="Trust"
            title="Information you can verify. Privacy you can rely on."
            desc="LegalSaathi is not a lawyer and doesn't pretend to be. When your matter needs one, it helps you hand over a clear case brief."
          />
          <ul className="divide-y divide-line self-end border-y border-line">
            {PRINCIPLES.map((p) => (
              <li key={p} className="flex items-start gap-3 py-4 text-[15px] text-fg">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                {p}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── CTA ────────────────────────────────────────── */}
      <section className="border-t border-line">
        <div className="container-page py-28 text-center">
          <h2 className="font-serif text-4xl font-normal tracking-tight text-fg sm:text-5xl">
            The law is complicated.
            <br />
            <span className="text-fg-subtle">Understanding it shouldn&apos;t be.</span>
          </h2>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <Link href="/cases/new" className="btn-primary h-10 px-5">
              Start a case <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/legal-aid" className="btn-secondary h-10 px-5">
              Check free legal aid
            </Link>
          </div>
        </div>
      </section>

      <VoiceFirstModal open={voiceOpen} onClose={() => setVoiceOpen(false)} />
    </div>
  );
}
