"use client";

import { useState, useEffect } from "react";
import {
  Scale,
  Search,
  BookOpen,
  GitCompare,
  CheckCircle2,
  AlertTriangle,
  History,
  FileCheck,
  ChevronRight,
  ShieldCheck,
  Building2,
  Calendar,
  Layers,
  ArrowRight,
  ExternalLink,
  Sparkles,
  BookmarkCheck,
} from "lucide-react";
import {
  v4Api,
  JudgmentItem,
  JudgmentSummaryItem,
  JudgmentCompareResult,
  CitationVerifyResult,
  TemporalLawResult,
} from "@/lib/api";

export default function CaseLawPage() {
  const [activeTab, setActiveTab] = useState<"search" | "compare" | "citation" | "temporal">("search");

  // Search & Summary State
  const [searchQuery, setSearchQuery] = useState("deposit");
  const [courtFilter, setCourtFilter] = useState("");
  const [searchResults, setSearchResults] = useState<JudgmentItem[]>([]);
  const [selectedJudgment, setSelectedJudgment] = useState<JudgmentItem | null>(null);
  const [summary, setSummary] = useState<JudgmentSummaryItem | null>(null);
  const [loadingSearch, setLoadingSearch] = useState(false);
  const [loadingSummary, setLoadingSummary] = useState(false);

  // Compare State
  const [compareIdA, setCompareIdA] = useState("");
  const [compareIdB, setCompareIdB] = useState("");
  const [compareIssue, setCompareIssue] = useState("Compounding vs Strict Liability under Section 138 NI Act");
  const [compareResult, setCompareResult] = useState<JudgmentCompareResult | null>(null);
  const [loadingCompare, setLoadingCompare] = useState(false);

  // Citation Verification State
  const [citationInput, setCitationInput] = useState("(2001) 4 SCC 321");
  const [citationResult, setCitationResult] = useState<CitationVerifyResult | null>(null);
  const [loadingCitation, setLoadingCitation] = useState(false);

  // Temporal Law State
  const [statuteId, setStatuteId] = useState("ACT_TPA_1882");
  const [targetDate, setTargetDate] = useState("2000-04-15");
  const [temporalResult, setTemporalResult] = useState<TemporalLawResult | null>(null);
  const [loadingTemporal, setLoadingTemporal] = useState(false);

  async function handleSelectJudgment(judgment: JudgmentItem) {
    setSelectedJudgment(judgment);
    setLoadingSummary(true);
    try {
      const sum = await v4Api.getJudgmentSummary(judgment.id);
      setSummary(sum);
    } catch (err) {
      console.error("Failed to fetch summary", err);
    } finally {
      setLoadingSummary(false);
    }
  }

  async function handleSearch() {
    setLoadingSearch(true);
    try {
      const results = await v4Api.searchJudgments(searchQuery, courtFilter || undefined);
      setSearchResults(results || []);
      if (results && results.length > 0 && !selectedJudgment) {
        handleSelectJudgment(results[0]);
      }
    } catch (err) {
      console.error("Failed to search judgments", err);
    } finally {
      setLoadingSearch(false);
    }
  }

  // Load initial search on mount
  useEffect(() => {
    handleSearch();
  }, []);

  async function handleCompare() {
    if (!compareIdA || !compareIdB) {
      if (searchResults.length >= 2) {
        setCompareIdA(searchResults[0].id);
        setCompareIdB(searchResults[1].id);
      } else {
        return;
      }
    }
    setLoadingCompare(true);
    try {
      const res = await v4Api.compareJudgments(
        compareIdA || (searchResults[0]?.id ?? ""),
        compareIdB || (searchResults[1]?.id ?? ""),
        compareIssue
      );
      setCompareResult(res);
    } catch (err) {
      console.error("Failed to compare precedents", err);
    } finally {
      setLoadingCompare(false);
    }
  }

  async function handleVerifyCitation() {
    if (!citationInput.trim()) return;
    setLoadingCitation(true);
    try {
      const res = await v4Api.verifyCitation(citationInput);
      setCitationResult(res);
    } catch (err) {
      console.error("Failed to verify citation", err);
    } finally {
      setLoadingCitation(false);
    }
  }

  async function handleResolveTemporal() {
    setLoadingTemporal(true);
    try {
      const res = await v4Api.resolveTemporalLaw(statuteId, targetDate, "106");
      setTemporalResult(res);
    } catch (err) {
      console.error("Failed to resolve temporal law", err);
    } finally {
      setLoadingTemporal(false);
    }
  }

  return (
    <div className="min-h-screen bg-surface/50 pb-20">
      {/* Premium Header */}
      <section className="bg-canvas text-fg py-12 px-4 sm:px-6 lg:px-8 border-b border-line relative overflow-hidden">

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-brand-subtle text-brand border border-brand-line uppercase tracking-wider">
                  Case law
                </span>
                <span className="text-xs text-fg-muted font-medium">
                  Precedent Research & Citation Engine
                </span>
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl font-medium tracking-tight text-fg">
                Case-Law Intelligence & Precedents
              </h1>
              <p className="mt-2 text-sm text-fg-muted max-w-2xl leading-relaxed">
                Explore authoritative Indian judicial precedents, 10-point structured ratios,
                temporal law evolution, and verified legal citations without hallucinations.
              </p>
            </div>

            {/* Quick stats badge */}
            <div className="flex items-center gap-3 bg-surface backdrop-blur-md rounded-2xl p-4 border border-line">
              <div className="w-11 h-11 rounded-xl bg-brand flex items-center justify-center text-fg shadow-md">
                <Scale className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs text-fg-muted font-medium">Verification Hierarchy</p>
                <p className="text-sm font-bold text-fg-muted">Supreme Court & High Courts</p>
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-2 mt-8 border-b border-line overflow-x-auto pb-px scrollbar-none">
            {[
              { id: "search", label: "Precedents & 10-Point Summarizer", icon: Search, color: "text-brand" },
              { id: "compare", label: "Precedent Comparator", icon: GitCompare, color: "text-brand" },
              { id: "citation", label: "Citation Verifier", icon: FileCheck, color: "text-success" },
              { id: "temporal", label: "Temporal Law Evolution", icon: History, color: "text-warning" },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id as any);
                    if (tab.id === "compare" && !compareResult && searchResults.length >= 2) handleCompare();
                    if (tab.id === "temporal" && !temporalResult) handleResolveTemporal();
                  }}
                  className={`flex items-center gap-2 px-4 py-3 text-xs font-semibold rounded-t-xl transition-all cursor-pointer whitespace-nowrap ${
                    active
                      ? "bg-surface text-brand border-t-2 border-t-brand font-bold shadow-sm"
                      : "text-fg hover:text-fg hover:bg-hover"
                  }`}
                >
                  <Icon className={`w-4 h-4 ${tab.color}`} />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Content Body */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        {/* TAB 1: PRECEDENTS & 10-POINT SUMMARY */}
        {activeTab === "search" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Search Column (4 cols) */}
            <div className="lg:col-span-4 space-y-4">
              <div className="bg-surface rounded-3xl p-5 border border-line shadow-sm space-y-4">
                <h3 className="font-serif font-medium text-fg text-base flex items-center gap-2">
                  <Search className="w-4 h-4 text-brand" />
                  Search Decisions
                </h3>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-fg-subtle uppercase tracking-wider mb-1.5">
                      Keywords or Legal Concept
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="🔎 Search Indian law, cases and legal concepts..."
                        className="w-full px-3.5 py-2.5 text-xs rounded-2xl border border-line bg-surface/50 text-fg focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand transition-all font-medium"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-fg-subtle uppercase tracking-wider mb-1.5">
                      Court Jurisdiction
                    </label>
                    <select
                      value={courtFilter}
                      onChange={(e) => setCourtFilter(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-xs rounded-2xl border border-line bg-surface/50 text-fg focus:outline-none focus:ring-2 focus:ring-brand transition-all font-medium"
                    >
                      <option value="">All Courts (Supreme Court & High Courts)</option>
                      <option value="Supreme Court of India">Supreme Court of India</option>
                      <option value="High Court of Delhi">High Court of Delhi</option>
                      <option value="High Court of Bombay">High Court of Bombay</option>
                    </select>
                  </div>

                  <button
                    onClick={handleSearch}
                    disabled={loadingSearch}
                    className="w-full py-3 rounded-2xl bg-ink text-on-ink text-xs font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {loadingSearch ? "Searching Records..." : "Search Precedents"}
                  </button>
                </div>
              </div>

              {/* Search Results List */}
              <div className="space-y-3">
                <p className="text-xs font-bold text-fg-subtle uppercase tracking-wider px-1">
                  Verified Decisions ({searchResults.length})
                </p>

                {searchResults.map((j) => {
                  const isSelected = selectedJudgment?.id === j.id;
                  return (
                    <div
                      key={j.id}
                      onClick={() => handleSelectJudgment(j)}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer relative group ${
                        isSelected
                          ? "bg-surface border-brand shadow-md ring-2 ring-brand/20"
                          : "bg-surface hover:bg-subtle border-line hover:border-line shadow-xs"
                      }`}
                    >
                      {/* Left accent strip */}
                      <div
                        className={`absolute left-0 top-3 bottom-3 w-1.5 rounded-r-full transition-colors ${
                          isSelected ? "bg-brand" : "bg-transparent group-hover:bg-line"
                        }`}
                      />

                      <div className="pl-2">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-serif font-medium text-fg text-sm leading-tight">
                            {j.case_name}
                          </h4>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-brand-subtle text-brand border border-brand-line shrink-0">
                            {j.neutral_citation}
                          </span>
                        </div>

                        <p className="text-xs text-fg-subtle mt-1.5 flex items-center gap-1.5">
                          <Building2 className="w-3.5 h-3.5 text-fg-subtle" />
                          <span>{j.court_name}</span>
                          <span>•</span>
                          <span>{j.decision_date}</span>
                        </p>

                        <div className="mt-2.5 p-2 rounded-xl bg-surface border border-line">
                          <span className="text-[10px] font-bold text-fg-subtle uppercase tracking-wider block mb-0.5">
                            Why this may be relevant:
                          </span>
                          <p className="text-xs text-fg-muted line-clamp-2 leading-relaxed font-sans">
                            {j.headnote || j.outcome}
                          </p>
                        </div>

                        <div className="flex items-center justify-between mt-3 pt-2 border-t border-line text-[11px]">
                          <span className="inline-flex items-center gap-1 text-brand font-semibold bg-brand-subtle px-2 py-0.5 rounded-md">
                            📚 Section 138 / NI Act
                          </span>
                          <span className="text-brand font-semibold flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                            View analysis →
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 10-Point Structured Summary Column (8 cols) */}
            <div className="lg:col-span-8">
              {loadingSummary ? (
                <div className="bg-surface rounded-3xl p-16 border border-line text-center shadow-sm">
                  <div className="w-10 h-10 border-3 border-brand border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                  <p className="font-serif font-medium text-fg text-lg">Extracting 10-Point Judicial Summary...</p>
                  <p className="text-xs text-fg-subtle mt-1">Grounding questions of law, arguments, ratio decidendi and operative outcome</p>
                </div>
              ) : summary && selectedJudgment ? (
                <div className="bg-surface rounded-3xl border border-line shadow-sm overflow-hidden">
                  {/* Case Banner */}
                  <div className="bg-subtle text-fg p-6 border-b border-line">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <span className="text-xs font-bold text-brand uppercase tracking-wider flex items-center gap-1.5">
                          <ShieldCheck className="w-4 h-4 text-brand" />
                          10-Point Authoritative Judicial Summary
                        </span>
                        <h2 className="font-serif text-2xl font-medium text-fg mt-1.5">
                          {selectedJudgment.case_name}
                        </h2>
                        <p className="text-xs text-fg-muted mt-1 flex items-center gap-2">
                          <span className="font-mono text-fg-subtle">{selectedJudgment.neutral_citation}</span>
                          <span>•</span>
                          <span>{selectedJudgment.court_name}</span>
                          <span>•</span>
                          <span>{selectedJudgment.bench}</span>
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-success-subtle text-success border border-success-line">
                          {selectedJudgment.outcome || "Relief Granted"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* 10 Sections with Semantic Color Highlights */}
                  <div className="p-6 sm:p-8 space-y-6">
                    {/* 1. Overview */}
                    <div className="border-l-4 border-brand pl-4 py-0.5">
                      <h4 className="text-xs font-bold text-brand uppercase tracking-wider mb-1.5 flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-ink text-on-ink flex items-center justify-center text-[10px]">1</span>
                        Case Overview
                      </h4>
                      <p className="text-xs text-fg leading-relaxed bg-brand-subtle p-3.5 rounded-2xl border border-brand-line">
                        {summary.case_overview}
                      </p>
                    </div>

                    {/* 2. Factual Matrix */}
                    <div className="border-l-4 border-line-strong pl-4 py-0.5">
                      <h4 className="text-xs font-bold text-fg-muted uppercase tracking-wider mb-1.5 flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-ink text-on-ink flex items-center justify-center text-[10px]">2</span>
                        Factual Matrix
                      </h4>
                      <p className="text-xs text-fg leading-relaxed bg-surface p-3.5 rounded-2xl border border-line">
                        {summary.factual_matrix}
                      </p>
                    </div>

                    {/* 3. Questions of Law */}
                    <div className="border-l-4 border-brand pl-4 py-0.5">
                      <h4 className="text-xs font-bold text-brand uppercase tracking-wider mb-1.5 flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-ink text-on-ink flex items-center justify-center text-[10px]">3</span>
                        Questions of Law Framed
                      </h4>
                      <div className="space-y-1.5 bg-brand-subtle p-3.5 rounded-2xl border border-brand-line">
                        {summary.questions_of_law.map((q, idx) => (
                          <p key={idx} className="text-xs text-fg flex items-start gap-2">
                            <span className="text-brand font-bold font-mono">Q{idx + 1}.</span>
                            <span>{q}</span>
                          </p>
                        ))}
                      </div>
                    </div>

                    {/* 4 & 5. Arguments */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-warning-subtle p-4 rounded-2xl border border-warning-line border-l-4 border-l-warning">
                        <h4 className="text-xs font-bold text-warning uppercase tracking-wider mb-1.5 flex items-center gap-2">
                          <span className="w-5 h-5 rounded-full bg-warning text-on-ink flex items-center justify-center text-[10px]">4</span>
                          Appellant Arguments
                        </h4>
                        <p className="text-xs text-warning leading-relaxed">{summary.appellant_arguments}</p>
                      </div>

                      <div className="bg-brand-subtle p-4 rounded-2xl border border-brand-line border-l-4 border-l-brand">
                        <h4 className="text-xs font-bold text-brand uppercase tracking-wider mb-1.5 flex items-center gap-2">
                          <span className="w-5 h-5 rounded-full bg-ink text-on-ink flex items-center justify-center text-[10px]">5</span>
                          Respondent Arguments
                        </h4>
                        <p className="text-xs text-brand leading-relaxed">{summary.respondent_arguments}</p>
                      </div>
                    </div>

                    {/* 6. Ratio Decidendi */}
                    <div className="bg-success-subtle p-5 rounded-2xl border border-success-line border-l-4 border-l-success shadow-xs">
                      <h4 className="text-xs font-bold text-success uppercase tracking-wider mb-2 flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-success text-on-ink flex items-center justify-center text-[10px]">6</span>
                        Ratio Decidendi (Binding Legal Rule)
                      </h4>
                      <p className="text-sm font-medium text-success leading-relaxed font-serif italic">
                        &ldquo;{summary.ratio_decidendi}&rdquo;
                      </p>
                    </div>

                    {/* 7. Precedents Applied */}
                    <div className="border-l-4 border-brand pl-4 py-0.5">
                      <h4 className="text-xs font-bold text-brand uppercase tracking-wider mb-2 flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-ink text-on-ink flex items-center justify-center text-[10px]">7</span>
                        Precedents Applied & Distinguished
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {summary.precedents_applied.map((p, idx) => (
                          <div key={idx} className="p-3 rounded-xl border border-brand-line bg-brand-subtle flex items-center justify-between text-xs">
                            <span className="font-serif font-semibold text-brand truncate">{p.precedent}</span>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              p.relationship === "Followed" ? "bg-success-subtle text-success" : "bg-brand-subtle text-brand"
                            }`}>
                              {p.relationship}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* 8, 9, 10. Operative, Principles & Limitations */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                      <div className="p-4 rounded-2xl border border-brand-line bg-brand-subtle border-t-2 border-t-brand">
                        <h4 className="text-[11px] font-bold text-brand uppercase tracking-wider mb-1">
                          8. Operative Decision
                        </h4>
                        <p className="text-xs text-brand leading-relaxed">{summary.operative_decision}</p>
                      </div>

                      <div className="p-4 rounded-2xl border border-brand-line bg-brand-subtle border-t-2 border-t-brand">
                        <h4 className="text-[11px] font-bold text-brand uppercase tracking-wider mb-1">
                          9. Core Principles
                        </h4>
                        <p className="text-xs text-brand leading-relaxed">{summary.legal_principles?.join(", ") || "Strict burden of proof, non-arbitrariness"}</p>
                      </div>

                      <div className="p-4 rounded-2xl border border-line bg-surface border-t-2 border-t-line-strong">
                        <h4 className="text-[11px] font-bold text-fg-muted uppercase tracking-wider mb-1">
                          10. Exceptions / Scope
                        </h4>
                        <p className="text-xs text-fg leading-relaxed">{summary.limitations || "Subject to specific contract stipulations not offending Section 23 ICA"}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        )}

        {/* TAB 2: PRECEDENT COMPARATOR */}
        {activeTab === "compare" && (
          <div className="bg-surface rounded-3xl p-6 sm:p-8 border border-line shadow-sm space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
              <div>
                <span className="text-xs font-bold text-brand uppercase tracking-wider flex items-center gap-1.5 mb-1">
                  <GitCompare className="w-4 h-4 text-brand" />
                  Comparative Judicial Reasoning
                </span>
                <h3 className="font-serif text-2xl font-medium text-fg">Side-by-Side Precedent Comparator</h3>
                <p className="text-xs text-fg-subtle mt-1">
                  Analyze two contrasting judicial authorities on a specific statutory or procedural issue.
                </p>
              </div>

              <button
                onClick={handleCompare}
                disabled={loadingCompare}
                className="px-5 py-2.5 rounded-2xl bg-ink text-on-ink text-xs font-semibold transition-all flex items-center gap-2 cursor-pointer"
              >
                {loadingCompare ? "Analyzing Precedents..." : "Compare Authorities"}
              </button>
            </div>

            {/* Inputs */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-fg-subtle uppercase tracking-wider mb-1.5">Precedent Authority A</label>
                <select
                  value={compareIdA}
                  onChange={(e) => setCompareIdA(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs rounded-2xl border border-line bg-surface/50 text-fg font-medium"
                >
                  {searchResults.map((j) => (
                    <option key={j.id} value={j.id}>
                      {j.case_name} ({j.neutral_citation})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-fg-subtle uppercase tracking-wider mb-1.5">Precedent Authority B</label>
                <select
                  value={compareIdB}
                  onChange={(e) => setCompareIdB(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs rounded-2xl border border-line bg-surface/50 text-fg font-medium"
                >
                  {searchResults.slice().reverse().map((j) => (
                    <option key={j.id} value={j.id}>
                      {j.case_name} ({j.neutral_citation})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-fg-subtle uppercase tracking-wider mb-1.5">Issue Under Analysis</label>
                <input
                  type="text"
                  value={compareIssue}
                  onChange={(e) => setCompareIssue(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs rounded-2xl border border-line bg-surface/50 text-fg font-medium"
                />
              </div>
            </div>

            {/* Comparison Display */}
            {compareResult && (
              <div className="space-y-6 pt-4">
                {/* Controlling Authority Box */}
                <div className="bg-brand text-on-ink p-6 rounded-2xl border border-brand shadow-md">
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-brand-subtle text-brand uppercase tracking-wider border border-brand-line">
                    Controlling Precedent Rule
                  </span>
                  <h4 className="font-serif text-lg font-medium text-on-ink mt-2">
                    {compareResult.controlling_authority_note}
                  </h4>
                  <p className="text-xs text-on-solid mt-1">
                    {compareResult.jurisdictional_distinction}
                  </p>
                </div>

                {/* Side-by-Side Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Case A */}
                  <div className="bg-brand-subtle p-5 rounded-2xl border border-brand-line space-y-3">
                    <span className="text-xs font-bold text-brand uppercase tracking-wider">Authority A</span>
                    <h4 className="font-serif text-lg font-medium text-fg">
                      {compareResult.judgment_a.name}
                    </h4>
                    <p className="text-xs text-brand font-mono">{compareResult.judgment_a.citation}</p>
                    <div className="p-3.5 bg-surface rounded-xl border border-brand-line text-xs text-fg leading-relaxed">
                      <span className="font-bold text-brand block mb-1">Core Legal Holding:</span>
                      {compareResult.judgment_a.ratio}
                    </div>
                  </div>

                  {/* Case B */}
                  <div className="bg-brand-subtle p-5 rounded-2xl border border-brand-line space-y-3">
                    <span className="text-xs font-bold text-brand uppercase tracking-wider">Authority B</span>
                    <h4 className="font-serif text-lg font-medium text-fg">
                      {compareResult.judgment_b.name}
                    </h4>
                    <p className="text-xs text-brand font-mono">{compareResult.judgment_b.citation}</p>
                    <div className="p-3.5 bg-surface rounded-xl border border-brand-line text-xs text-fg leading-relaxed">
                      <span className="font-bold text-brand block mb-1">Core Legal Holding:</span>
                      {compareResult.judgment_b.ratio}
                    </div>
                  </div>
                </div>

                {/* Divergence & Similarities */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="p-5 rounded-2xl border border-success-line bg-success-subtle">
                    <h5 className="text-xs font-bold text-success uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-success" />
                      Harmonious Principles
                    </h5>
                    <ul className="space-y-1.5 text-xs text-success">
                      {compareResult.core_similarities.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-success font-bold">•</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-5 rounded-2xl border border-warning-line bg-warning-subtle">
                    <h5 className="text-xs font-bold text-warning uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-warning" />
                      Points of Distinction & Divergence
                    </h5>
                    <ul className="space-y-1.5 text-xs text-warning">
                      {compareResult.divergence_in_reasoning.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-warning font-bold">•</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: CITATION VERIFIER */}
        {activeTab === "citation" && (
          <div className="bg-surface rounded-3xl p-6 sm:p-8 border border-line shadow-sm space-y-6 max-w-3xl mx-auto">
            <div className="border-b border-line pb-5">
              <span className="text-xs font-bold text-success uppercase tracking-wider flex items-center gap-1.5 mb-1">
                <ShieldCheck className="w-4 h-4 text-success" />
                Zero Hallucination Citation Shield
              </span>
              <h3 className="font-serif text-2xl font-medium text-fg">Independent Citation Verifier</h3>
              <p className="text-xs text-fg-subtle mt-1">
                Verify statutory provisions and judicial citations against authoritative Indian law catalogs before citing in pleadings.
              </p>
            </div>

            <div className="space-y-3">
              <label className="block text-xs font-semibold text-fg-muted uppercase tracking-wider">
                Enter Legal Citation (SCC, AIR, Section & Act)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={citationInput}
                  onChange={(e) => setCitationInput(e.target.value)}
                  placeholder="e.g. (2001) 4 SCC 321 or Section 108 Transfer of Property Act"
                  className="flex-1 px-4 py-3 text-xs rounded-2xl border border-line bg-surface/50 text-fg focus:outline-none focus:ring-2 focus:ring-success font-medium"
                />
                <button
                  onClick={handleVerifyCitation}
                  disabled={loadingCitation}
                  className="px-6 py-3 rounded-2xl bg-success text-on-ink text-xs font-semibold transition-all cursor-pointer shrink-0 shadow-md "
                >
                  {loadingCitation ? "Verifying..." : "Verify Citation"}
                </button>
              </div>

              {/* Sample citations chips */}
              <div className="flex flex-wrap items-center gap-2 pt-2">
                <span className="text-xs text-fg-subtle font-medium">Try samples:</span>
                {[
                  "(2001) 4 SCC 321",
                  "Section 138 Negotiable Instruments Act, 1881",
                  "(2010) 5 SCC 663",
                  "(2099) 999 SCC 99999",
                ].map((c) => (
                  <button
                    key={c}
                    onClick={() => setCitationInput(c)}
                    className="text-xs px-2.5 py-1 rounded-xl border border-line bg-surface hover:bg-success-subtle hover:text-success hover:border-success-line text-fg-muted transition-colors cursor-pointer"
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            {/* Citation Result Display */}
            {citationResult && (
              <div className={`p-6 rounded-2xl border ${
                citationResult.is_verified ? "bg-success-subtle border-success-line" : "bg-danger-subtle border-danger-line"
              }`}>
                <div className="flex items-start gap-3">
                  {citationResult.is_verified ? (
                    <CheckCircle2 className="w-5 h-5 text-success shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="w-5 h-5 text-danger shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <h4 className="font-serif font-medium text-base text-fg">
                        {citationResult.citation_text}
                      </h4>
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                        citationResult.is_verified ? "bg-success-subtle text-success" : "bg-danger-subtle text-danger"
                      }`}>
                        {citationResult.verification_status}
                      </span>
                    </div>

                    {citationResult.source_title && (
                      <p className="text-xs font-semibold text-fg">
                        Source: {citationResult.source_title}
                      </p>
                    )}

                    <p className="text-xs text-fg-muted leading-relaxed">
                      {citationResult.verification_details}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: TEMPORAL LAW EVOLUTION */}
        {activeTab === "temporal" && (
          <div className="bg-surface rounded-3xl p-6 sm:p-8 border border-line shadow-sm space-y-6 max-w-4xl mx-auto">
            <div className="border-b border-line pb-5">
              <span className="text-xs font-bold text-warning uppercase tracking-wider flex items-center gap-1.5 mb-1">
                <History className="w-4 h-4 text-warning" />
                Article 20(1) Constitutional Protection Engine
              </span>
              <h3 className="font-serif text-2xl font-medium text-fg">Temporal Law Reasoning (T_event vs T_now)</h3>
              <p className="text-xs text-fg-subtle mt-1">
                Indian jurisprudence strictly enforces non-retroactivity for substantive and penal liabilities.
                Resolve the exact statutory regime in effect on the date of your incident.
              </p>
            </div>

            {/* Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-fg-subtle uppercase tracking-wider mb-1.5">Statute</label>
                <select
                  value={statuteId}
                  onChange={(e) => setStatuteId(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs rounded-2xl border border-line bg-surface/50 text-fg font-medium"
                >
                  <option value="ACT_TPA_1882">Transfer of Property Act, 1882 (§ 106)</option>
                  <option value="ACT_NI_1881">Negotiable Instruments Act, 1881 (§ 138/142)</option>
                  <option value="ACT_CPA_2019">Consumer Protection Act, 2019</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-fg-subtle uppercase tracking-wider mb-1.5">Date of Incident / Cause of Action</label>
                <input
                  type="date"
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs rounded-2xl border border-line bg-surface/50 text-fg font-medium"
                />
              </div>

              <div className="flex items-end">
                <button
                  onClick={handleResolveTemporal}
                  disabled={loadingTemporal}
                  className="w-full py-2.5 rounded-2xl bg-warning text-on-ink text-xs font-semibold transition-all cursor-pointer shadow-md "
                >
                  {loadingTemporal ? "Resolving Timeline..." : "Check Governing Law"}
                </button>
              </div>
            </div>

            {/* Temporal Result Display */}
            {temporalResult && (
              <div className="space-y-4 pt-2">
                <div className="p-4 rounded-2xl border border-warning-line bg-warning-subtle">
                  <p className="text-xs text-warning leading-relaxed">
                    <span className="font-bold text-warning">Constitutional Safeguard: </span>
                    {temporalResult.substantive_vs_procedural_note}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Law in force at event */}
                  <div className="p-5 rounded-2xl border border-warning-line bg-warning-subtle space-y-2 border-l-4 border-l-warning">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-warning-subtle text-warning uppercase tracking-wider">
                      Law at Date of Incident ({temporalResult.target_date})
                    </span>
                    <h4 className="font-serif font-medium text-sm text-fg">
                      {temporalResult.applicable_version.version_label}
                    </h4>
                    <p className="text-xs text-fg-muted">
                      Enacted: {temporalResult.applicable_version.amendment_act || "Principal Act"}
                    </p>
                    <div className="p-3.5 bg-surface rounded-xl border border-warning-line text-xs text-fg leading-relaxed font-sans">
                      {temporalResult.applicable_version.full_text}
                    </div>
                  </div>

                  {/* Current Law */}
                  <div className="p-5 rounded-2xl border border-brand-line bg-brand-subtle space-y-2 border-l-4 border-l-brand">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-brand-subtle text-brand uppercase tracking-wider">
                      Current Law Today (In Force)
                    </span>
                    <h4 className="font-serif font-medium text-sm text-fg">
                      {temporalResult.current_version.version_label}
                    </h4>
                    <p className="text-xs text-fg-muted">
                      Amendment: {temporalResult.current_version.amendment_act || "Current Regime"}
                    </p>
                    <div className="p-3.5 bg-surface rounded-xl border border-brand-line text-xs text-fg leading-relaxed font-sans">
                      {temporalResult.current_version.full_text}
                    </div>
                  </div>
                </div>

                {temporalResult.differences_summary && (
                  <div className="p-4 rounded-2xl border border-brand-line bg-brand-subtle">
                    <span className="text-xs font-bold text-brand block mb-1">
                      Material Historical Divergence:
                    </span>
                    <p className="text-xs text-brand leading-relaxed">
                      {temporalResult.differences_summary}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
