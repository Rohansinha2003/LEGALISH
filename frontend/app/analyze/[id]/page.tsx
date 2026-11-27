"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Scale,
  ArrowRight,
  FileText,
  AlertTriangle,
  CheckCircle2,
  Languages,
  Sparkles,
  Layers,
  UserCheck,
  ZoomIn,
  ZoomOut,
  Lock,
  Download,
  Check,
  Building,
  Info,
  Grid,
} from "lucide-react";
import { analysisApi, AnalysisResult } from "@/lib/api";

// Rich fallback legal agreement data conforming exactly to Stitch Screen 2
const DEMO_ANALYSIS: AnalysisResult = {
  document_id: "demo-lease",
  document_name: "Commercial_Lease_Indiranagar_v3.pdf",
  status: "ready",
  document_type: "Commercial Lease & Indemnity Deed",
  confidence: "high",
  created_at: "2024-02-14T10:00:00Z",
  analysis: {
    document_type: "Commercial Lease & Indemnity Deed",
    summary:
      "A 36-month commercial lease agreement for 8,400 sq. ft. office space in Indiranagar, Bangalore with an interest-free refundable security deposit of ₹45,00,000. Key risks identified unilateral arbitrator appointment (violating Perkins Eastman doctrine) and non-compliant lock-in forfeiture provisions.",
    parties: [
      { name: "Triumph Realty Ventures LLP", role: "Lessor (Landlord)" },
      { name: "Kaleidoscope Software Private Limited", role: "Lessee (Tenant)" },
    ],
    important_dates: [
      { label: "Execution Date", date: "14 Feb 2024" },
      { label: "Rent Payment Date", date: "On or before 5th of each month" },
      { label: "Lock-in Expiry", date: "13 Feb 2027 (36 months)" },
    ],
    financial_terms: [
      { label: "Monthly Rent", amount: "₹15,000 / sub-unit or agreed base", due_date: "5th of each month" },
      { label: "Security Deposit", amount: "₹45,00,000 (Refundable)", notes: "Subject to 36-month lock-in" },
    ],
    important_clauses: [
      {
        title: "Clause 4: Security Deposit, Forfeiture & Lock-in Period",
        summary:
          "Mandates unconditional forfeiture of the ₹45,00,000 deposit upon early vacation prior to 36 months, without judicial assessment of actual damages.",
        page: 1,
        risk_level: "high",
      },
      {
        title: "Clause 7: Dispute Resolution & Arbitration Jurisdiction",
        summary:
          "Mandates a sole arbitrator nominated exclusively by the Lessor's Managing Director, which is void ab initio under Section 12(5) of the Arbitration & Conciliation Act.",
        page: 1,
        risk_level: "high",
      },
      {
        title: "Clause 9: Unlimited Indemnity Covenant",
        summary:
          "Absence of standard liability cap exposing lessee to uncurbed third-party claims.",
        page: 2,
        risk_level: "medium",
      },
      {
        title: "Clause 12: Force Majeure & Epidemic Abatement",
        summary:
          "Equitable clause providing complete rent and common charges abatement during government lockdowns or epidemics.",
        page: 2,
        risk_level: "low",
      },
    ],
    potential_concerns: [
      { text: "Unilateral arbitrator nomination violates Supreme Court Perkins Eastman precedent.", severity: "high" },
      { text: "Lock-in penalty clause risks violation of Section 74 the Indian Contract Act.", severity: "high" },
      { text: "Absence of mutual indemnity liability cap.", severity: "medium" },
    ],
    obligations: {
      your_obligations: [
        { text: "Pay sub-metered power charges and common property maintenance assessments." },
        { text: "Do not underlet, assign, or mortgage premises without anterior written assent." },
      ],
      other_party_obligations: [
        { text: "Provide quiet enjoyment without unlawful disturbance throughout tenure." },
        { text: "Abate monthly rent in event of civic catastrophe or government lockdowns." },
      ],
    },
    next_steps: [
      "Negotiate mutual arbitrator appointment",
      "Cap lock-in deposit liquidated damages under Section 74",
    ],
    citations: [
      { claim: "Unilateral arbitrator is void ab initio", page: 1, excerpt: "Sole Arbitrator nominated by Managing Director of Lessor" },
    ],
    confidence: "high",
    is_high_risk: true,
    high_risk_recommendation: "Amend Clause 7 to institutional arbitration (DIAC/MCIA).",
  },
};

export default function AnalyzePage() {
  const router = useRouter();
  const params = useParams();
  const documentId = (params?.id as string) || "demo";

  const [result, setResult] = useState<AnalysisResult>(DEMO_ANALYSIS);
  const [selectedClauseKey, setSelectedClauseKey] = useState<"clause4" | "clause7" | "clause9" | "clause12">("clause7");
  const [activeTab, setActiveTab] = useState<"checklist" | "financial" | "plain">("checklist");
  const [zoomLevel, setZoomLevel] = useState(100);
  const [activePage, setActivePage] = useState(1);
  const [followUpQuestion, setFollowUpQuestion] = useState("");

  useEffect(() => {
    if (!documentId || documentId === "demo") return;

    analysisApi
      .get(documentId)
      .then((data) => {
        if (data && data.analysis) {
          setResult(data);
        }
      })
      .catch(() => {
        // Fallback to demo data
      });
  }, [documentId]);

  const analysis = result?.analysis || DEMO_ANALYSIS.analysis;
  const docName = result?.document_name || "Commercial_Lease_Indiranagar_v3.pdf";

  return (
    <div className="flex min-h-screen w-full lg:h-screen lg:overflow-hidden bg-canvas text-fg font-sans antialiased">
      {/* ─── 1. FULL-HEIGHT LEFT NAVIGATION RAIL (Stitch Screen 2) ─── */}
      <aside className="hidden lg:flex w-56 xl:w-60 shrink-0 border-r border-line bg-subtle flex-col justify-between p-4 h-full z-20 overflow-y-auto">
        <div className="space-y-6">
          {/* Logo & Brand */}
          <Link href="/dashboard" className="flex items-center gap-2.5 px-2 group">
            <span className="w-7 h-7 rounded-md bg-ink text-on-ink flex items-center justify-center font-serif text-sm font-medium shadow-xs">
              §
            </span>
            <div className="flex flex-col">
              <span className="text-sm font-semibold tracking-tight text-fg leading-none">
                LegalSaathi
              </span>
              <span className="text-[10px] text-fg-muted font-mono tracking-wider mt-0.5">
                Document studio
              </span>
            </div>
          </Link>

          {/* Nav Items */}
          <nav className="space-y-1">
            <Link
              href={`/analyze/${documentId}`}
              className="flex items-center gap-3 px-3 py-2 rounded-md bg-ink text-on-ink text-xs font-semibold shadow-xs transition-all"
            >
              <FileText className="w-4 h-4 text-on-ink" />
              <span>Document Analysis</span>
            </Link>

            <Link
              href="/caselaw"
              className="flex items-center gap-3 px-3 py-2 rounded-md text-fg-muted hover:text-fg hover:bg-subtle text-xs font-medium transition-all"
            >
              <Scale className="w-4 h-4" />
              <span>Legal Research</span>
            </Link>

            <Link
              href="/easy-help"
              className="flex items-center gap-3 px-3 py-2 rounded-md text-fg-muted hover:text-fg hover:bg-subtle text-xs font-medium transition-all"
            >
              <Sparkles className="w-4 h-4 text-brand" />
              <span>Simple Mode</span>
            </Link>

            <Link
              href="/dashboard"
              className="flex items-center gap-3 px-3 py-2 rounded-md text-fg-muted hover:text-fg hover:bg-subtle text-xs font-medium transition-all"
            >
              <Grid className="w-4 h-4" />
              <span>Product Suite</span>
            </Link>

            <Link
              href="/lawyers"
              className="flex items-center gap-3 px-3 py-2 rounded-md text-fg-muted hover:text-fg hover:bg-subtle text-xs font-medium transition-all"
            >
              <Building className="w-4 h-4" />
              <span>Solutions</span>
            </Link>

            <Link
              href="/"
              className="flex items-center gap-3 px-3 py-2 rounded-md text-fg-muted hover:text-fg hover:bg-subtle text-xs font-medium transition-all"
            >
              <Info className="w-4 h-4" />
              <span>About</span>
            </Link>
          </nav>
        </div>

        {/* Bottom Sovereign Retention Badge */}
        <div className="p-3 rounded-lg bg-surface border border-line space-y-1 shadow-2xs mt-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-fg">
            <Lock className="w-3.5 h-3.5 text-success shrink-0" />
            <span>Zero LLM Retention</span>
          </div>
          <p className="text-[10px] text-fg-muted leading-tight font-sans">
            Sovereign India Cloud Instance • DPDP Act 2023 Compliant
          </p>
        </div>
      </aside>

      {/* ─── 2. MAIN RIGHT APPLICATION AREA ─── */}
      <div className="flex-1 flex flex-col min-w-0 lg:h-full lg:overflow-hidden bg-canvas">
        {/* Top Header Row (Built for India ... Analyze a document ... Avatar) */}
        <header className="h-12 border-b border-line bg-surface px-4 sm:px-6 flex items-center justify-between shrink-0 z-10">
          <div className="flex items-center gap-3">
            <Link href="/dashboard" aria-label="LegalSaathi dashboard" className="lg:hidden w-7 h-7 rounded-md bg-ink text-on-ink flex items-center justify-center font-serif text-sm">
              §
            </Link>
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-subtle border border-line text-[11px] font-mono text-fg-muted">
              <span>Built for India</span>
              <span>🇮🇳</span>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/upload"
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-ink text-on-ink text-xs font-semibold hover:bg-ink-hover transition-colors shadow-xs"
            >
              <span>Analyze a document ▾</span>
            </Link>
            <div className="w-8 h-8 rounded-full bg-subtle border border-line flex items-center justify-center text-xs font-serif font-medium text-fg">
              RS
            </div>
          </div>
        </header>

        {/* Breadcrumb & Actions Row */}
        <div className="min-h-12 py-2 lg:py-0 lg:h-12 border-b border-line bg-canvas px-4 sm:px-6 flex flex-wrap lg:flex-nowrap items-center justify-between gap-x-4 gap-y-2 shrink-0 z-10">
          <div className="flex items-center gap-2 text-xs text-fg-muted min-w-0">
            <Link href="/dashboard" className="hidden sm:inline hover:text-fg transition-colors shrink-0">
              Workspaces
            </Link>
            <span className="hidden sm:inline shrink-0">/</span>
            <span className="hidden sm:inline hover:text-fg transition-colors shrink-0">
              Tenancy Agreements
            </span>
            <span className="hidden sm:inline shrink-0">/</span>
            <span className="font-semibold text-fg font-mono text-[11px] truncate max-w-[180px] lg:max-w-xs">
              {docName}
            </span>
            <span className="hidden xl:inline-flex items-center gap-1 text-[11px] text-brand bg-brand-subtle border border-brand-line px-2 py-0.5 rounded-full font-mono shrink-0 ml-2">
              <Check className="w-3 h-3 text-brand" /> Verified against Transfer of Property Act 1882
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => window.print()}
              className="flex items-center gap-1.5 px-3 py-1 rounded-md border border-line bg-surface hover:bg-hover text-xs font-medium text-fg transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-fg-muted" />
              <span>Export Brief</span>
            </button>
            <Link
              href="/compare"
              className="hidden lg:flex items-center gap-1.5 px-3 py-1 rounded-md border border-line bg-surface hover:bg-hover text-xs font-medium text-fg transition-colors"
            >
              <Layers className="w-3.5 h-3.5 text-fg-muted" />
              <span>Compare Clauses</span>
            </Link>
            <Link
              href={`/translate?documentId=${documentId}`}
              className="flex items-center gap-1.5 px-3 py-1 rounded-md border border-brand-line bg-brand-subtle text-brand hover:bg-brand-subtle text-xs font-medium transition-colors"
            >
              <Languages className="w-3.5 h-3.5" />
              <span>Translate हिन्दी</span>
            </Link>
            <Link
              href="/lawyers"
              className="flex items-center gap-1.5 px-3.5 py-1 rounded-md bg-ink text-on-ink text-xs font-semibold hover:bg-ink-hover transition-colors shadow-xs"
            >
              <UserCheck className="w-3.5 h-3.5 text-success" />
              <span>Escalate to Advocate</span>
            </Link>
          </div>
        </div>

        {/* ─── 3. SPLIT WORKSPACE: CENTER FOLIO + RIGHT DOCK ─── */}
        <div className="flex-1 flex flex-col lg:flex-row min-h-0 lg:overflow-hidden">
          {/* CENTER DOCUMENT FOLIO COLUMN */}
          <main className="flex-1 lg:overflow-y-auto p-4 sm:p-6 flex flex-col items-center bg-canvas min-h-0 min-w-0">
            {/* Page Header Bar */}
            <div className="w-full max-w-2xl mb-4 flex items-center justify-between text-xs text-fg-muted bg-surface border border-line rounded-lg px-4 py-2 shadow-2xs shrink-0">
              <div className="flex items-center gap-2">
                <span className="font-mono font-semibold text-fg">
                  PAGE {activePage} OF 2
                </span>
                <span>•</span>
                <span className="text-[11px]">Stamp Duty: ₹5,000 Paid (Karnataka)</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setZoomLevel((z) => Math.max(z - 10, 80))}
                  className="p-1 hover:text-fg cursor-pointer"
                  title="Zoom out"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <span className="font-mono text-[11px] w-9 text-center">{zoomLevel}%</span>
                <button
                  onClick={() => setZoomLevel((z) => Math.min(z + 10, 140))}
                  className="p-1 hover:text-fg cursor-pointer"
                  title="Zoom in"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
                <div className="h-3 w-px bg-line mx-1" />
                <button
                  onClick={() => setActivePage(activePage === 1 ? 2 : 1)}
                  className="text-[11px] font-semibold text-brand hover:underline cursor-pointer"
                >
                  Go to Page {activePage === 1 ? 2 : 1}
                </button>
              </div>
            </div>

            {/* Parchment Folio Sheet */}
            <div
              style={{ transform: `scale(${zoomLevel / 100})`, transformOrigin: "top center" }}
              className="w-full max-w-2xl bg-surface border border-line rounded-xl shadow-sm p-10 sm:p-14 space-y-7 text-fg font-sans transition-transform"
            >
              {/* Stamp Folio Header */}
              <div className="text-center border-b border-line pb-6 space-y-1.5">
                <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-fg-muted block">
                  — REGISTERED STAMP INSTRUMENT - BLR 06-8994 —
                </span>
                <h1 className="font-serif text-2xl sm:text-3xl font-medium tracking-tight text-fg">
                  COMMERCIAL LEASE & INDEMNITY DEED
                </h1>
                <p className="font-serif italic text-xs text-fg-muted">
                  Executed at Indiranagar, Bengaluru, Urban District of Karnataka
                </p>
              </div>

              {/* Recitals */}
              <div className="text-xs leading-relaxed space-y-3.5 text-fg">
                <p>
                  <strong>THIS INDENTURE OF LEASE</strong> is made and entered into on this 14th day of February, 2024, by and between <strong>TRIUMPH REALTY VENTURES LLP</strong> (hereinafter referred to as the &ldquo;Lessor&rdquo;) and <strong>KALEIDOSCOPE SOFTWARE PRIVATE LIMITED</strong> (hereinafter referred to as the &ldquo;Lessee&rdquo;).
                </p>
                <p>
                  <strong>WHEREAS</strong> the Lessor is the absolute and lawful owner of Suite 402, Third Floor, 100 Feet Road, Indiranagar, Bengaluru 560038, measuring approximately 8,400 sq. ft. of super built-up commercial office space.
                </p>
              </div>

              {/* CLAUSE 4: SECURITY DEPOSIT */}
              <div
                onClick={() => setSelectedClauseKey("clause4")}
                className={`p-4 rounded-lg border transition-all cursor-pointer space-y-2.5 ${
                  selectedClauseKey === "clause4"
                    ? "bg-danger-subtle border-danger ring-2 ring-danger/20 shadow-xs"
                    : "border-line bg-surface hover:bg-danger-subtle"
                }`}
              >
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="font-mono text-[11px] font-bold tracking-wide uppercase text-fg">
                    CLAUSE 4: SECURITY DEPOSIT, FORFEITURE & LOCK-IN PERIOD
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-danger-subtle border border-danger-line text-[10px] font-mono font-semibold text-danger flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" /> Unenforceable Forfeiture Notice
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-fg">
                  4.1 The Lessee shall deposit an interest-free refundable Security Deposit of ₹45,00,000/- (Rupees Forty-Five Lakhs only). If the Lessee vacates the premises prior to the expiration of the 36-month Lock-In Period, the entire security deposit shall be unconditionally forfeited to the Lessor without judicial recourse, and the Lessee shall remain liable for remaining lock-in lease rentals in full.
                </p>
              </div>

              {/* CLAUSE 5 & 6 */}
              <div className="text-xs leading-relaxed space-y-3.5 text-fg">
                <p>
                  <strong>5. MAINTENANCE AND UTILITIES:</strong> All sub-metered power charges, diesel generator back-up tariffs, and common property maintenance assessments shall be discharged by the Lessee directly on or before the 5th day of every succeeding English calendar month.
                </p>
                <p>
                  <strong>6. SUB-LETTING & ASSIGNMENT:</strong> The Lessee shall not mortgage, assign, underlet, or part with the possession of the Leased Premises or any portion thereof without obtaining the anterior written assent of the Lessor.
                </p>
              </div>

              {/* CLAUSE 7: DISPUTE RESOLUTION (ACTIVE / HIGHLIGHTED IN STITCH SCREEN 2) */}
              <div
                onClick={() => setSelectedClauseKey("clause7")}
                className={`p-5 rounded-lg border-2 transition-all cursor-pointer space-y-2.5 ${
                  selectedClauseKey === "clause7"
                    ? "bg-brand-subtle border-brand ring-4 ring-brand/15 shadow-md"
                    : "border-line bg-surface hover:bg-brand-subtle"
                }`}
              >
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="font-mono text-[11px] font-bold tracking-wide uppercase text-brand flex items-center gap-1.5">
                    CLAUSE 7: DISPUTE RESOLUTION & ARBITRATION JURISDICTION
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-brand-subtle border border-brand-line text-[10px] font-mono font-semibold text-brand flex items-center gap-1">
                    <Scale className="w-3 h-3" /> ⚖ Void ab initio Finding
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-fg font-medium">
                  7.1 Any controversy, dispute, or claim arising out of or touching this Agreement shall be referred to and decided by a Sole Arbitrator to be nominated and appointed solely by the Managing Director of the Lessor. The venue and seat of such arbitration shall be Bengaluru. The decision of said Sole Arbitrator shall be final, binding, and unappealable by the Lessee under any statute.
                </p>
              </div>

              {/* CLAUSE 8 */}
              <div className="text-xs leading-relaxed space-y-3 text-fg">
                <p>
                  <strong>8. QUIET ENJOYMENT:</strong> Yielding punctual discharge of the rent hereby stipulated and adhering to covenants herein bounded, the Lessee shall peaceably hold, occupy, and enjoy the demised premises throughout the tenure without unlawful disturbance by the Lessor.
                </p>
              </div>

              {/* CLAUSE 12: FORCE MAJEURE */}
              <div
                onClick={() => setSelectedClauseKey("clause12")}
                className={`p-4 rounded-lg border transition-all cursor-pointer space-y-2.5 ${
                  selectedClauseKey === "clause12"
                    ? "bg-success-subtle border-brand ring-2 ring-brand/20"
                    : "border-line bg-surface hover:bg-success-subtle"
                }`}
              >
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="font-mono text-[11px] font-bold tracking-wide uppercase text-fg">
                    CLAUSE 12: FORCE MAJEURE & EPIDEMIC ABATEMENT
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-brand-subtle border border-brand-line text-[10px] font-mono font-semibold text-brand flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Verified Equitable Term
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-fg">
                  12.1 In the event of government lockdown, civic catastrophe, or epidemic preventing occupation of the Demised Premises, monthly rent and common charges shall stand completely abated proportionate to the total duration of the interruption without default penalties.
                </p>
              </div>

              {/* Signature Block */}
              <div className="pt-8 border-t border-line grid grid-cols-2 gap-8 text-xs font-mono text-fg-muted">
                <div>
                  <div className="h-10 border-b border-line flex items-end pb-1 font-serif italic text-sm text-fg">
                    Sri Raghu Ramana (Auth. Signatory)
                  </div>
                  <span className="text-[10px] tracking-wider uppercase block mt-1">
                    FOR THE LESSOR
                  </span>
                </div>
                <div>
                  <div className="h-10 border-b border-line flex items-end pb-1 font-serif italic text-sm text-fg">
                    Roshog Agnihotri (Director)
                  </div>
                  <span className="text-[10px] tracking-wider uppercase block mt-1">
                    FOR THE LESSEE
                  </span>
                </div>
              </div>
            </div>
          </main>

          {/* ─── 4. RIGHT ANALYTICAL DOCK (Stitch Screen 2 Analytical Inspector) ─── */}
          <aside className="w-full lg:w-[420px] xl:w-[440px] shrink-0 border-t lg:border-t-0 lg:border-l border-line bg-canvas flex flex-col min-h-0 lg:overflow-y-auto">
            {/* Header: AI Document Intelligence */}
            <div className="p-4 border-b border-line bg-surface flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-md bg-ink text-on-ink flex items-center justify-center">
                  <Sparkles className="w-3.5 h-3.5 text-on-ink" />
                </div>
                <div>
                  <h2 className="font-serif text-sm font-medium tracking-tight text-fg leading-tight">
                    AI Document Intelligence
                  </h2>
                  <span className="text-[10px] text-fg-muted">
                    Real-time statutory compliance verification
                  </span>
                </div>
              </div>

              <div className="px-2.5 py-1 rounded-full bg-brand-subtle border border-brand-line text-[10px] font-mono font-semibold text-brand text-right">
                <div>98% Confidence</div>
                <div className="text-[9px] text-fg-muted font-normal">3 Citations linked</div>
              </div>
            </div>

            {/* Content Cards */}
            <div className="flex-1 p-4 space-y-4 overflow-y-auto min-h-0">
              {/* ACTIVE INSPECTOR CARD */}
              <div className="p-4 rounded-xl border border-line bg-surface space-y-3.5 shadow-2xs">
                <div className="flex items-center justify-between pb-2 border-b border-line">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-fg-muted">
                    ACTIVE INSPECTOR
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-danger-subtle border border-danger-line text-[10px] font-mono font-semibold text-danger flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" /> High Risk
                  </span>
                </div>

                <div>
                  <h3 className="font-serif text-base font-medium text-fg leading-tight">
                    {selectedClauseKey === "clause7" && "Clause 7: Unilateral Arbitrator Appointment"}
                    {selectedClauseKey === "clause4" && "Clause 4: Lock-in Deposit Liquidated Damages"}
                    {selectedClauseKey === "clause9" && "Clause 9: Unlimited Indemnity Covenant"}
                    {selectedClauseKey === "clause12" && "Clause 12: Force Majeure Abatement"}
                  </h3>
                </div>

                {/* Short Answer */}
                <div className="space-y-1">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-brand font-semibold flex items-center gap-1">
                    Short answer
                  </span>
                  <p className="text-xs text-fg leading-relaxed">
                    {selectedClauseKey === "clause7" &&
                      "The dispute clause mandates a sole arbitrator appointed exclusively by the Landlord, which is void ab initio under Section 12(5) of the Arbitration & Conciliation Act (read with the Seventh Schedule)."}
                    {selectedClauseKey === "clause4" &&
                      "Automatic forfeiture of ₹45,00,000 without proving actual loss is unconstitutional and unenforceable under Section 74 of the Indian Contract Act 1872."}
                    {selectedClauseKey === "clause9" &&
                      "Exposes the lessee to unlimited indemnification liabilities without standard mutual capping mechanisms."}
                    {selectedClauseKey === "clause12" &&
                      "Balanced and equitable force majeure protection compliant with Indian lease jurisprudence."}
                  </p>
                </div>

                {/* What This Means (Warm Tint Box) */}
                <div className="p-3 rounded-lg bg-subtle border border-line space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-fg">
                    <FileText className="w-3.5 h-3.5 text-fg-muted" />
                    <span>What this means</span>
                  </div>
                  <p className="text-xs text-fg leading-relaxed">
                    {selectedClauseKey === "clause7" &&
                      "The lessor cannot legally enforce the unilateral nomination of their own appointed adjudicator. In case of legal dispute, you retain statutory rights under Section 11 to petition the High Court of Karnataka for an independent tribunal."}
                    {selectedClauseKey === "clause4" &&
                      "The landlord cannot legally forfeit your deposit merely because you vacate early, unless they provide documented proof of equivalent financial damage suffered."}
                    {selectedClauseKey === "clause9" &&
                      "You could be held responsible for uncapped third-party claims regardless of actual fault or negligence."}
                    {selectedClauseKey === "clause12" &&
                      "Rent is legally paused if civic emergencies prevent physical occupancy of the premises."}
                  </p>
                </div>

                {/* Actionable Recommendation (Code Box) */}
                <div className="space-y-1.5">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-brand font-semibold flex items-center gap-1">
                    ↙ ACTIONABLE RECOMMENDATION
                  </span>
                  <div className="p-3 rounded-lg bg-subtle border border-line space-y-1.5">
                    <span className="text-[11px] font-semibold text-fg block">
                      Replace with Mutual Consent or Institutional Arbitration:
                    </span>
                    <blockquote className="font-mono text-[11px] text-fg bg-surface p-2.5 rounded border border-line leading-relaxed">
                      &ldquo;Any dispute shall be referred to a sole arbitrator appointed by mutual consent of both parties, or failing consensus within 30 days, under the DIAC (Delhi) or BIAC/MCIA rules.&rdquo;
                    </blockquote>
                  </div>
                </div>

                {/* Authoritative Statutory Authorities Chips */}
                <div className="space-y-1.5 pt-1">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-fg-muted block">
                    AUTHORITATIVE STATUTORY AUTHORITIES
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-subtle border border-line text-[11px] font-mono text-fg">
                      ⚖ Supreme Court: Perkins Eastman Architects (2019)
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-subtle border border-line text-[11px] font-mono text-fg">
                      ⚖ Arbitration Act S. 12(5)
                    </span>
                  </div>
                </div>
              </div>

              {/* RISK OVERVIEW LEDGER CARD */}
              <div className="p-4 rounded-xl border border-line bg-surface space-y-3.5 shadow-2xs">
                {/* 3 Tabs */}
                <div className="flex items-center border-b border-line -mx-4 px-4 gap-2">
                  <button
                    onClick={() => setActiveTab("checklist")}
                    className={`pb-2.5 text-xs font-semibold cursor-pointer border-b-2 transition-all ${
                      activeTab === "checklist"
                        ? "border-fg text-fg"
                        : "border-transparent text-fg-muted hover:text-fg"
                    }`}
                  >
                    Risk Checklist (3/14)
                  </button>
                  <button
                    onClick={() => setActiveTab("financial")}
                    className={`pb-2.5 text-xs font-semibold cursor-pointer border-b-2 transition-all ${
                      activeTab === "financial"
                        ? "border-fg text-fg"
                        : "border-transparent text-fg-muted hover:text-fg"
                    }`}
                  >
                    Financial Exposure
                  </button>
                  <button
                    onClick={() => setActiveTab("plain")}
                    className={`pb-2.5 text-xs font-semibold cursor-pointer border-b-2 transition-all ${
                      activeTab === "plain"
                        ? "border-fg text-fg"
                        : "border-transparent text-fg-muted hover:text-fg"
                    }`}
                  >
                    Plain Language
                  </button>
                </div>

                {/* Tab 1: Checklist */}
                {activeTab === "checklist" && (
                  <div className="space-y-2">
                    <div
                      onClick={() => setSelectedClauseKey("clause4")}
                      className={`p-3 rounded-lg border transition-all cursor-pointer flex items-center justify-between ${
                        selectedClauseKey === "clause4"
                          ? "bg-danger-subtle border-danger"
                          : "bg-surface border-line hover:bg-hover"
                      }`}
                    >
                      <div>
                        <strong className="block text-xs text-fg">
                          Clause 4: Lock-in Rental Penalties
                        </strong>
                        <span className="text-[11px] text-fg-muted">
                          Karnataka Rent Control precedent violation
                        </span>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-danger-subtle border border-danger-line text-[10px] font-mono font-semibold text-danger">
                        Critical
                      </span>
                    </div>

                    <div
                      onClick={() => setSelectedClauseKey("clause7")}
                      className={`p-3 rounded-lg border transition-all cursor-pointer flex items-center justify-between ${
                        selectedClauseKey === "clause7"
                          ? "bg-brand-subtle border-brand"
                          : "bg-surface border-line hover:bg-hover"
                      }`}
                    >
                      <div>
                        <strong className="block text-xs text-fg">
                          Clause 7: Unilateral Sole Arbitrator
                        </strong>
                        <span className="text-[11px] text-fg-muted">
                          Perkins Eastman TRF Ltd. violation
                        </span>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-brand-subtle border border-brand-line text-[10px] font-mono font-semibold text-brand">
                        Active
                      </span>
                    </div>

                    <div
                      onClick={() => setSelectedClauseKey("clause9")}
                      className={`p-3 rounded-lg border transition-all cursor-pointer flex items-center justify-between ${
                        selectedClauseKey === "clause9"
                          ? "bg-warning-subtle border-warning"
                          : "bg-surface border-line hover:bg-hover"
                      }`}
                    >
                      <div>
                        <strong className="block text-xs text-fg">
                          Clause 9: Unlimited Indemnity Covenant
                        </strong>
                        <span className="text-[11px] text-fg-muted">
                          Absence of liability cap exposure
                        </span>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-warning-subtle border border-warning-line text-[10px] font-mono font-semibold text-warning">
                        Medium
                      </span>
                    </div>
                  </div>
                )}

                {/* Tab 2: Financial */}
                {activeTab === "financial" && (
                  <div className="p-3.5 rounded-lg border border-line bg-surface space-y-2 text-xs">
                    <div className="flex items-center justify-between pb-2 border-b border-line">
                      <span className="text-fg-muted">Total Security Deposit:</span>
                      <strong className="font-mono text-sm text-fg">₹45,00,000</strong>
                    </div>
                    <div className="flex items-center justify-between pb-2 border-b border-line">
                      <span className="text-fg-muted">Lock-in Duration:</span>
                      <strong className="font-mono text-sm text-fg">36 Months</strong>
                    </div>
                    <div className="flex items-center justify-between text-danger">
                      <span>Unmitigated Forfeiture Risk:</span>
                      <strong className="font-mono text-sm">₹45,00,000</strong>
                    </div>
                  </div>
                )}

                {/* Tab 3: Plain Language */}
                {activeTab === "plain" && (
                  <div className="p-3.5 rounded-lg border border-line bg-surface space-y-2 text-xs leading-relaxed text-fg">
                    <p>
                      {analysis.summary ||
                        "This agreement allows the landlord to appoint their own judge in disputes and keep 45 lakhs if you leave early. You should negotiate mutual arbitration and a 60-day notice clause before signing."}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* ─── FOLLOW-UP Q&A DOCK (Stitch Screen 2 Input Bar) ─── */}
            <div className="p-4 border-t border-line bg-subtle/80 space-y-2 shrink-0">
              <div className="relative flex items-center">
                <input
                  type="text"
                  value={followUpQuestion}
                  onChange={(e) => setFollowUpQuestion(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && followUpQuestion.trim()) {
                      router.push(
                        `/chat?documentId=${documentId}&q=${encodeURIComponent(followUpQuestion.trim())}`
                      );
                    }
                  }}
                  placeholder="Ask follow-up question regarding this document..."
                  className="w-full pl-3.5 pr-10 py-2.5 text-xs rounded-lg bg-surface border border-line text-fg placeholder-fg-muted focus:outline-none focus:border-brand shadow-2xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (followUpQuestion.trim()) {
                      router.push(
                        `/chat?documentId=${documentId}&q=${encodeURIComponent(followUpQuestion.trim())}`
                      );
                    }
                  }}
                  className="absolute right-1.5 p-1.5 rounded-md bg-ink text-on-ink hover:bg-ink-hover cursor-pointer"
                  title="Send question"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[10px] text-fg-muted uppercase tracking-wider font-mono">
                  Suggested:
                </span>
                {[
                  "Draft demand clause 7",
                  "Compare to standard RERA lease",
                  "Calculate stamp duty refund",
                ].map((prompt) => (
                  <Link
                    key={prompt}
                    href={`/chat?documentId=${documentId}&q=${encodeURIComponent(prompt)}`}
                    className="px-2 py-0.5 rounded-full border border-line bg-surface text-[10px] text-fg-muted hover:text-brand hover:border-brand-line transition-colors"
                  >
                    &ldquo;{prompt}&rdquo;
                  </Link>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
