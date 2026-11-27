"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Briefcase,
  PlusCircle,
  ArrowRight,
  Clock,
  AlertTriangle,
  Search,
  Filter,
  FolderOpen,
  FileText,
  CheckCircle2,
  Sparkles,
  Loader2,
} from "lucide-react";
import { casesApi, CaseSummary } from "@/lib/api";
import toast from "react-hot-toast";

export default function CasesListPage() {
  const router = useRouter();
  const [cases, setCases] = useState<CaseSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterUrgency, setFilterUrgency] = useState<string>("all");

  useEffect(() => {
    async function loadCases() {
      try {
        const data = await casesApi.list();
        setCases(data || []);
      } catch (err) {
        console.error("Failed to load cases:", err);
      } finally {
        setLoading(false);
      }
    }
    loadCases();
  }, []);

  const filteredCases = cases.filter((c) => {
    const matchesSearch =
      !searchQuery ||
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.issue_type.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.description || "").toLowerCase().includes(searchQuery.toLowerCase());
    const matchesUrgency = filterUrgency === "all" || c.urgency === filterUrgency;
    return matchesSearch && matchesUrgency;
  });

  const getUrgencyBadge = (urgency: string) => {
    switch (urgency?.toLowerCase()) {
      case "critical":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-danger-subtle text-danger border border-danger-line ">
            ● Critical
          </span>
        );
      case "high":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-warning-subtle text-warning border border-warning-line ">
            ● High Priority
          </span>
        );
      case "moderate":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-brand-subtle text-brand border border-brand-line ">
            ● Moderate
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-success-subtle text-success border border-success-line ">
            ● Active
          </span>
        );
    }
  };

  const getIssueEmoji = (issueType: string) => {
    const type = issueType?.toLowerCase() || "";
    if (type.includes("rent") || type.includes("tenant")) return "🏠";
    if (type.includes("employ") || type.includes("salary")) return "💼";
    if (type.includes("property") || type.includes("land")) return "🏗️";
    if (type.includes("consumer")) return "🛒";
    if (type.includes("loan") || type.includes("debt")) return "💳";
    if (type.includes("contract")) return "📄";
    if (type.includes("family")) return "👨‍👩‍👧";
    return "⚖️";
  };

  return (
    <div className="min-h-screen bg-canvas text-fg py-10 md:py-14 transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* ─── HEADER ─── */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-line pb-8">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-brand ">
                Case Workspace
              </span>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-brand-subtle text-brand border border-brand-line ">
                {cases.length} Total
              </span>
            </div>
            <h1 className="font-serif text-4xl sm:text-5xl font-medium tracking-tight text-fg ">
              Your Cases
            </h1>
            <p className="font-sans text-base text-fg-muted mt-2">
              Track documents, deadlines, evidence, and AI research across all your legal matters.
            </p>
          </div>

          <Link
            href="/cases/new"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-ink hover:bg-ink-hover text-on-ink shadow-xs transition-all text-xs font-semibold cursor-pointer group shrink-0"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Create New Case</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        {/* ─── SEARCH & FILTER BAR ─── */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-fg-subtle" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search cases by title, type, or description..."
              className="w-full pl-10 pr-4 py-3 rounded-2xl text-sm border border-line bg-surface text-fg placeholder-fg-subtle focus:outline-none focus:border-brand transition-colors"
            />
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl bg-surface border border-line max-w-full overflow-x-auto whitespace-nowrap">
            {["all", "critical", "high", "moderate", "low"].map((u) => (
              <button
                key={u}
                onClick={() => setFilterUrgency(u)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer capitalize ${
                  filterUrgency === u
                    ? "bg-ink text-on-ink font-semibold shadow-xs"
                    : "text-fg-muted hover:text-fg "
                }`}
              >
                {u === "all" ? "All" : u}
              </button>
            ))}
          </div>
        </div>

        {/* ─── CASES LIST ─── */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-3">
            <Loader2 className="w-8 h-8 animate-spin text-brand" />
            <p className="text-sm text-fg-muted ">Loading your cases...</p>
          </div>
        ) : filteredCases.length > 0 ? (
          <div className="space-y-3">
            {filteredCases.map((c) => (
              <Link
                key={c.id}
                href={`/cases/${c.id}`}
                className="paper-card p-6 block space-y-3 group"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                      <span className="text-base">{getIssueEmoji(c.issue_type)}</span>
                      <span className="text-[11px] font-semibold text-fg-muted uppercase tracking-wider">
                        {c.issue_type}
                      </span>
                      {getUrgencyBadge(c.urgency)}
                    </div>
                    <h3 className="font-serif text-xl font-medium text-fg group-hover:text-brand transition-colors truncate">
                      {c.title}
                    </h3>
                  </div>
                  <span className="text-xs font-semibold text-brand group-hover:translate-x-1 transition-transform inline-flex items-center gap-1 shrink-0 mt-1">
                    Open Workspace <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>

                <p className="text-xs text-fg-muted line-clamp-2 leading-relaxed">
                  {c.ai_summary || c.description || "Case workspace active — documents, evidence ledger, and AI research store ready."}
                </p>

                <div className="pt-3 flex items-center justify-between text-[11px] text-fg-subtle border-t border-line ">
                  <span>
                    Jurisdiction: {c.city ? `${c.city}, ` : ""}
                    {c.state || "India"}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-3 h-3" />
                    {c.created_at
                      ? new Date(c.created_at).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })
                      : "Recently created"}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : cases.length > 0 ? (
          /* No search results */
          <div className="p-12 text-center rounded-3xl bg-surface border border-line space-y-3">
            <Search className="w-10 h-10 text-fg-subtle mx-auto opacity-50" />
            <h4 className="font-serif text-lg font-medium text-fg ">
              No matching cases found
            </h4>
            <p className="text-xs text-fg-muted ">
              Try adjusting your search or filter criteria.
            </p>
            <button
              onClick={() => {
                setSearchQuery("");
                setFilterUrgency("all");
              }}
              className="text-xs font-semibold text-brand hover:underline cursor-pointer"
            >
              Clear all filters
            </button>
          </div>
        ) : (
          /* Empty state */
          <div className="p-16 text-center rounded-3xl bg-surface border border-line space-y-4">
            <div className="w-16 h-16 mx-auto rounded-3xl flex items-center justify-center">
              <Briefcase className="w-8 h-8 text-brand " />
            </div>
            <div>
              <h4 className="font-serif text-2xl font-medium text-fg ">
                Start your first legal case
              </h4>
              <p className="text-sm text-fg-muted mt-1.5 max-w-md mx-auto">
                Create a case to organize your documents, track deadlines, preserve evidence, and get AI-powered legal research — all in one workspace.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                href="/cases/new"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-ink hover:bg-ink-hover text-on-ink text-sm font-semibold shadow-md transition-all group cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Create Your First Case</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                href="/upload"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-surface border border-line hover:bg-hover text-fg text-sm font-semibold transition-all"
              >
                <FileText className="w-4 h-4 text-brand" />
                <span>Or Upload a Document</span>
              </Link>
            </div>

            {/* Quick Feature Callouts */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-6 max-w-2xl mx-auto">
              {[
                { icon: FolderOpen, label: "Organize Documents" },
                { icon: Clock, label: "Track Deadlines" },
                { icon: Sparkles, label: "AI Research" },
                { icon: CheckCircle2, label: "Evidence Locker" },
              ].map((f) => {
                const Icon = f.icon;
                return (
                  <div
                    key={f.label}
                    className="p-3 rounded-2xl bg-subtle border border-line text-center space-y-1"
                  >
                    <Icon className="w-5 h-5 text-brand mx-auto" />
                    <span className="text-[11px] font-semibold text-fg-muted ">
                      {f.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
