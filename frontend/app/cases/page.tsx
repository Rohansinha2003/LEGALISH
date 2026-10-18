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
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#FAEDED] dark:bg-rose-950/40 text-[#D95C55] border border-[#F7D1CF] dark:border-rose-800/50">
            ● Critical
          </span>
        );
      case "high":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#FAF4E6] dark:bg-amber-950/40 text-[#C98A16] border border-[#F3E3BC] dark:border-amber-800/50">
            ● High Priority
          </span>
        );
      case "moderate":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#EEF0FC] dark:bg-indigo-950/40 text-[#4F46E5] dark:text-[#818CF8] border border-[#C7D0FA] dark:border-indigo-800/50">
            ● Moderate
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#EBF7F2] dark:bg-emerald-950/40 text-[#0F5C3E] dark:text-emerald-400 border border-[#BCE5D5] dark:border-emerald-800/50">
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
    <div className="min-h-screen bg-[#F7F3EC] dark:bg-[#0D0D0F] text-[#171717] dark:text-[#F5F5F5] py-10 md:py-14 transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* ─── HEADER ─── */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#DED8CD] dark:border-[#26262B] pb-8">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#4F46E5] dark:text-[#818CF8]">
                Case Workspace
              </span>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#EEF0FC] dark:bg-indigo-950/40 text-[#4F46E5] dark:text-[#818CF8] border border-[#C7D0FA] dark:border-indigo-800/50">
                {cases.length} Total
              </span>
            </div>
            <h1 className="font-serif text-4xl sm:text-5xl font-bold tracking-tight text-[#171717] dark:text-[#F5F5F5]">
              Your Cases
            </h1>
            <p className="font-sans text-base text-[#6B6862] dark:text-[#A1A1A8] mt-2">
              Track documents, deadlines, evidence, and AI research across all your legal matters.
            </p>
          </div>

          <Link
            href="/cases/new"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#171717] dark:bg-[#F5F5F5] hover:bg-[#2B2B2B] dark:hover:bg-[#E5E5E5] text-[#FBF9F5] dark:text-[#171717] shadow-xs transition-all text-xs font-semibold cursor-pointer group shrink-0"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Create New Case</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        {/* ─── SEARCH & FILTER BAR ─── */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8C8880]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search cases by title, type, or description..."
              className="w-full pl-10 pr-4 py-3 rounded-2xl text-sm border border-[#DED8CD] dark:border-[#26262B] bg-[#FBF9F5] dark:bg-[#151518] text-[#171717] dark:text-[#F5F5F5] placeholder-[#8C8880] focus:outline-none focus:border-[#4F46E5] transition-colors"
            />
          </div>

          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#FBF9F5] dark:bg-[#151518] border border-[#DED8CD] dark:border-[#26262B]">
            {["all", "critical", "high", "moderate", "low"].map((u) => (
              <button
                key={u}
                onClick={() => setFilterUrgency(u)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer capitalize ${
                  filterUrgency === u
                    ? "bg-[#171717] dark:bg-[#F5F5F5] text-white dark:text-[#171717] font-semibold shadow-xs"
                    : "text-[#6B6862] dark:text-[#A1A1A8] hover:text-[#171717] dark:hover:text-[#F5F5F5]"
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
            <Loader2 className="w-8 h-8 animate-spin text-[#4F46E5]" />
            <p className="text-sm text-[#6B6862] dark:text-[#A1A1A8]">Loading your cases...</p>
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
                      <span className="text-[11px] font-semibold text-[#6B6862] dark:text-[#A1A1A8] uppercase tracking-wider">
                        {c.issue_type}
                      </span>
                      {getUrgencyBadge(c.urgency)}
                    </div>
                    <h3 className="font-serif text-xl font-bold text-[#171717] dark:text-[#F5F5F5] group-hover:text-[#4F46E5] dark:group-hover:text-[#818CF8] transition-colors truncate">
                      {c.title}
                    </h3>
                  </div>
                  <span className="text-xs font-semibold text-[#4F46E5] dark:text-[#818CF8] group-hover:translate-x-1 transition-transform inline-flex items-center gap-1 shrink-0 mt-1">
                    Open Workspace <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>

                <p className="text-xs text-[#6B6862] dark:text-[#A1A1A8] line-clamp-2 leading-relaxed">
                  {c.ai_summary || c.description || "Case workspace active — documents, evidence ledger, and AI research store ready."}
                </p>

                <div className="pt-3 flex items-center justify-between text-[11px] text-[#8C8880] dark:text-[#55555C] border-t border-[#EAE5DA] dark:border-[#26262B]">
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
          <div className="p-12 text-center rounded-3xl bg-[#FBF9F5] dark:bg-[#151518] border border-[#DED8CD] dark:border-[#26262B] space-y-3">
            <Search className="w-10 h-10 text-[#8C8880] mx-auto opacity-50" />
            <h4 className="font-serif text-lg font-bold text-[#171717] dark:text-[#F5F5F5]">
              No matching cases found
            </h4>
            <p className="text-xs text-[#6B6862] dark:text-[#A1A1A8]">
              Try adjusting your search or filter criteria.
            </p>
            <button
              onClick={() => {
                setSearchQuery("");
                setFilterUrgency("all");
              }}
              className="text-xs font-semibold text-[#4F46E5] dark:text-[#818CF8] hover:underline cursor-pointer"
            >
              Clear all filters
            </button>
          </div>
        ) : (
          /* Empty state */
          <div className="p-16 text-center rounded-3xl bg-[#FBF9F5] dark:bg-[#151518] border border-[#DED8CD] dark:border-[#26262B] space-y-4">
            <div className="w-16 h-16 mx-auto rounded-3xl bg-gradient-to-br from-indigo-500/15 via-purple-500/15 to-cyan-500/15 flex items-center justify-center">
              <Briefcase className="w-8 h-8 text-[#4F46E5] dark:text-[#818CF8]" />
            </div>
            <div>
              <h4 className="font-serif text-2xl font-bold text-[#171717] dark:text-[#F5F5F5]">
                Start your first legal case
              </h4>
              <p className="text-sm text-[#6B6862] dark:text-[#A1A1A8] mt-1.5 max-w-md mx-auto">
                Create a case to organize your documents, track deadlines, preserve evidence, and get AI-powered legal research — all in one workspace.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                href="/cases/new"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#171717] dark:bg-[#F5F5F5] hover:bg-[#2B2B2B] dark:hover:bg-[#E5E5E5] text-[#FBF9F5] dark:text-[#171717] text-sm font-semibold shadow-md transition-all group cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Create Your First Case</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                href="/upload"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#FBF9F5] dark:bg-[#1D1D22] border border-[#DED8CD] dark:border-[#26262B] hover:bg-[#EFE9DE] dark:hover:bg-[#23232A] text-[#171717] dark:text-[#F5F5F5] text-sm font-semibold transition-all"
              >
                <FileText className="w-4 h-4 text-[#4F46E5]" />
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
                    className="p-3 rounded-2xl bg-[#F4F0E8] dark:bg-[#1D1D22] border border-[#DED8CD] dark:border-[#26262B] text-center space-y-1"
                  >
                    <Icon className="w-5 h-5 text-[#4F46E5] dark:text-[#818CF8] mx-auto" />
                    <span className="text-[11px] font-semibold text-[#6B6862] dark:text-[#A1A1A8]">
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
