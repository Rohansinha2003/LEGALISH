"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import {
  Briefcase,
  Clock,
  FileText,
  Shield,
  MessageSquare,
  FileCheck,
  AlertTriangle,
  Calendar,
  Plus,
  Sparkles,
  Loader2,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Volume2,
  Send,
  UserCheck,
  CheckCircle2,
  RefreshCw,
  Search,
  HelpCircle,
  Cpu,
  Layers,
  Scale,
  CalendarClock,
  AlertCircle,
  GitBranch,
} from "lucide-react";
import {
  casesApi,
  CaseWorkspace,
  EvidenceAnalysis,
  LegalResearchResponse,
  LawyerReviewResult,
  ClauseTemplate,
  DocumentReviewResult,
  generationV2Api,
  orchestratorV3Api,
  intelligenceV3Api,
  lawyersV3Api,
  OrchestratorRunResponse,
  FactStoreItem,
  DeadlineItem,
  ContradictionResult,
} from "@/lib/api";
import { VoiceInputButton, ReadAloudButton } from "@/components/VoiceHelper";
import toast from "react-hot-toast";

export default function CaseWorkspacePage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const caseId = resolvedParams.id;

  const [activeTab, setActiveTab] = useState<
    "overview" | "orchestrator" | "facts" | "deadlines" | "timeline" | "evidence" | "documents" | "research" | "drafts" | "lawyer" | "notes"
  >("overview");

  const [workspace, setWorkspace] = useState<CaseWorkspace | null>(null);
  const [loading, setLoading] = useState(true);

  // Evidence AI state
  const [evidenceAnalysis, setEvidenceAnalysis] = useState<EvidenceAnalysis | null>(null);
  const [analyzingEvidence, setAnalyzingEvidence] = useState(false);

  // New Evidence Modal state
  const [showAddEvidence, setShowAddEvidence] = useState(false);
  const [newEvidenceName, setNewEvidenceName] = useState("");
  const [newEvidenceType, setNewEvidenceType] = useState("receipt");
  const [newEvidenceDesc, setNewEvidenceDesc] = useState("");
  const [newEvidenceDate, setNewEvidenceDate] = useState("");
  const [newEvidenceNotes, setNewEvidenceNotes] = useState("");

  // Timeline add state
  const [showAddEvent, setShowAddEvent] = useState(false);
  const [newEventTitle, setNewEventTitle] = useState("");
  const [newEventDate, setNewEventDate] = useState("");
  const [newEventDesc, setNewEventDesc] = useState("");

  // Legal Research & Chat state
  const [chatQuery, setChatQuery] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [researchResponses, setResearchResponses] = useState<
    { q: string; res: LegalResearchResponse; expandedWhy?: boolean }[]
  >([]);

  // Lawyer Review state
  const [lawyerQuestions, setLawyerQuestions] = useState("");
  const [lawyerNotes, setLawyerNotes] = useState("");
  const [submittingLawyer, setSubmittingLawyer] = useState(false);
  const [lawyerPackageResult, setLawyerPackageResult] = useState<any>(null);

  // New Note state
  const [noteContent, setNoteContent] = useState("");

  // V3 Orchestrator state
  const [orchestratorRun, setOrchestratorRun] = useState<OrchestratorRunResponse | null>(null);
  const [orchestratorLoading, setOrchestratorLoading] = useState(false);
  const [orchestratorQuery, setOrchestratorQuery] = useState("");
  const [orchestratorLang, setOrchestratorLang] = useState("en");

  // V3 Facts state
  const [facts, setFacts] = useState<FactStoreItem[]>([]);
  const [loadingFacts, setLoadingFacts] = useState(false);
  const [newFactKey, setNewFactKey] = useState("");
  const [newFactVal, setNewFactVal] = useState("");

  // V3 Deadlines state
  const [deadlines, setDeadlines] = useState<DeadlineItem[]>([]);
  const [loadingDeadlines, setLoadingDeadlines] = useState(false);
  const [newDeadlineTitle, setNewDeadlineTitle] = useState("");
  const [newDeadlineDate, setNewDeadlineDate] = useState("");
  const [newDeadlineStatute, setNewDeadlineStatute] = useState("");

  // V3 Contradictions state
  const [contradictions, setContradictions] = useState<ContradictionResult | null>(null);
  const [auditingContradictions, setAuditingContradictions] = useState(false);

  // Load Workspace Data
  const loadWorkspace = async () => {
    try {
      const data = await casesApi.get(caseId);
      setWorkspace(data);
    } catch (err: any) {
      toast.error(err.message || "Failed to load case workspace.");
    } finally {
      setLoading(false);
    }
  };

  const loadFacts = async () => {
    setLoadingFacts(true);
    try {
      const data = await intelligenceV3Api.getFacts(caseId);
      setFacts(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingFacts(false);
    }
  };

  const loadDeadlines = async () => {
    setLoadingDeadlines(true);
    try {
      const data = await intelligenceV3Api.getDeadlines(caseId);
      setDeadlines(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingDeadlines(false);
    }
  };

  const handleRunOrchestrator = async () => {
    setOrchestratorLoading(true);
    try {
      const res = await orchestratorV3Api.run(caseId, {
        user_goal: orchestratorQuery || undefined,
        preferred_language: orchestratorLang,
        clarity_mode: "default",
      });
      setOrchestratorRun(res);
      toast.success("Multi-agent analysis complete!");
    } catch (err: any) {
      toast.error(err.message || "Multi-agent orchestration failed.");
    } finally {
      setOrchestratorLoading(false);
    }
  };

  const handleAddFact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFactKey.trim() || !newFactVal.trim()) return;
    try {
      await intelligenceV3Api.addFact(caseId, {
        fact_key: newFactKey.trim(),
        fact_value: newFactVal.trim(),
        source_type: "user",
      });
      toast.success("Verified fact added to store!");
      setNewFactKey("");
      setNewFactVal("");
      loadFacts();
    } catch (err: any) {
      toast.error(err.message || "Failed to add fact.");
    }
  };

  const handleAddDeadline = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDeadlineTitle.trim() || !newDeadlineDate) return;
    try {
      await intelligenceV3Api.createDeadline(caseId, {
        title: newDeadlineTitle.trim(),
        due_date: newDeadlineDate,
        statutory_basis: newDeadlineStatute.trim() || undefined,
      });
      toast.success("Statutory deadline registered!");
      setNewDeadlineTitle("");
      setNewDeadlineDate("");
      setNewDeadlineStatute("");
      loadDeadlines();
    } catch (err: any) {
      toast.error(err.message || "Failed to create deadline.");
    }
  };

  const handleToggleDeadline = async (deadlineId: string, currentStatus: boolean) => {
    try {
      await intelligenceV3Api.updateDeadline(caseId, deadlineId, {
        is_completed: !currentStatus,
      });
      toast.success("Deadline status updated!");
      loadDeadlines();
    } catch (err: any) {
      toast.error("Failed to update deadline.");
    }
  };

  const handleAuditContradictions = async () => {
    setAuditingContradictions(true);
    try {
      const res = await intelligenceV3Api.getContradictions(caseId);
      setContradictions(res);
      toast.success("Neutral discrepancy audit complete!");
    } catch (err: any) {
      toast.error(err.message || "Audit failed.");
    } finally {
      setAuditingContradictions(false);
    }
  };

  useEffect(() => {
    loadWorkspace();
    loadFacts();
    loadDeadlines();
  }, [caseId]);

  // Evidence AI Handler
  const handleAnalyzeEvidence = async () => {
    setAnalyzingEvidence(true);
    try {
      const res = await casesApi.analyzeEvidence(caseId);
      setEvidenceAnalysis(res);
      toast.success("Evidence analyzed successfully!");
    } catch (err: any) {
      toast.error("Failed to analyze evidence.");
    } finally {
      setAnalyzingEvidence(false);
    }
  };

  // Add Evidence Handler
  const handleAddEvidenceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await casesApi.addEvidence(caseId, {
        name: newEvidenceName,
        evidence_type: newEvidenceType,
        description: newEvidenceDesc,
        evidence_date: newEvidenceDate || undefined,
        user_notes: newEvidenceNotes,
      });
      toast.success("Evidence record added!");
      setShowAddEvidence(false);
      setNewEvidenceName("");
      setNewEvidenceDesc("");
      loadWorkspace();
    } catch (err: any) {
      toast.error("Failed to add evidence.");
    }
  };

  // Add Timeline Event Handler
  const handleAddEventSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await casesApi.addTimelineEvent(caseId, {
        title: newEventTitle,
        event_date: newEventDate || undefined,
        date_display: newEventDate || "Approximate",
        description: newEventDesc,
      });
      toast.success("Timeline milestone added!");
      setShowAddEvent(false);
      setNewEventTitle("");
      setNewEventDesc("");
      loadWorkspace();
    } catch (err: any) {
      toast.error("Failed to add event.");
    }
  };

  // Auto-Extract Timeline Handler
  const handleExtractTimeline = async () => {
    try {
      toast.loading("Extracting chronological milestones...", { id: "extract" });
      const res = await casesApi.extractTimeline(caseId);
      toast.success(`Extracted ${res.extracted_count} events!`, { id: "extract" });
      loadWorkspace();
    } catch (err: any) {
      toast.error("Timeline extraction failed.", { id: "extract" });
    }
  };

  // Legal Research Ask Handler
  const handleAskResearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatQuery.trim()) return;
    const q = chatQuery.trim();
    setChatQuery("");
    setChatLoading(true);

    try {
      const res = await casesApi.research(caseId, q, workspace?.state || "India");
      setResearchResponses((prev) => [...prev, { q, res, expandedWhy: false }]);
    } catch (err: any) {
      toast.error("Research query failed.");
    } finally {
      setChatLoading(false);
    }
  };

  // Lawyer Review Request Handler
  const handleLawyerRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingLawyer(true);
    try {
      const res = await casesApi.requestLawyerReview(caseId, lawyerQuestions, lawyerNotes);
      setLawyerPackageResult(res.lawyer_package);
      toast.success("Lawyer Case Package generated and review registered!");
      loadWorkspace();
    } catch (err: any) {
      toast.error("Failed to submit lawyer review request.");
    } finally {
      setSubmittingLawyer(false);
    }
  };

  // Add Note Handler
  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteContent.trim()) return;
    try {
      await casesApi.addNote(caseId, "Note", noteContent);
      setNoteContent("");
      toast.success("Note saved.");
      loadWorkspace();
    } catch (err: any) {
      toast.error("Failed to save note.");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex items-center gap-3 text-fg text-sm font-semibold">
          <Loader2 className="w-6 h-6 animate-spin text-brand" />
          Loading case workspace...
        </div>
      </div>
    );
  }

  if (!workspace) {
    return (
      <div className="max-w-xl mx-auto py-16 text-center space-y-4">
        <h2 className="font-serif text-xl font-medium text-fg">Case Not Found</h2>
        <p className="text-xs text-fg-muted">The requested case does not exist or you do not have permission to view it.</p>
        <Link href="/dashboard" className="inline-block px-4 py-2 rounded-xl bg-ink text-on-ink text-xs font-semibold">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  const isCritical = workspace.urgency === "critical";

  return (
    <div className="w-full min-w-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Critical Emergency Banner if high risk */}
      {isCritical && (
        <div className="p-4 rounded-2xl bg-danger-subtle border border-danger-line text-danger flex items-start gap-3 shadow-xs">
          <AlertTriangle className="w-5 h-5 text-danger shrink-0 mt-0.5" />
          <div className="space-y-1 text-xs">
            <h4 className="font-bold text-sm text-danger">This matter may require immediate human advocate assistance</h4>
            <p className="text-danger">
              {workspace.urgency_reason || "Critical statutory deadline or imminent eviction threat detected."} Preserve all written receipts and communications immediately.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <button
                onClick={() => setActiveTab("lawyer")}
                className="font-bold underline text-danger hover:text-danger"
              >
                Prepare Lawyer Package →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Case Header */}
      <div className="bg-surface rounded-3xl p-6 sm:p-8 border border-line shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0 space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-base">
                {workspace.issue_type?.toLowerCase().includes("rent") || workspace.issue_type?.toLowerCase().includes("tenant")
                  ? "🏠"
                  : workspace.issue_type?.toLowerCase().includes("cheque")
                  ? "💳"
                  : workspace.issue_type?.toLowerCase().includes("consumer")
                  ? "🛒"
                  : workspace.issue_type?.toLowerCase().includes("employ")
                  ? "💼"
                  : "⚖"}
              </span>
              <span className="text-xs font-bold uppercase tracking-wider bg-brand-subtle text-brand px-3 py-1 rounded-full border border-brand-line">
                {workspace.issue_type}
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-success-subtle text-success border border-success-line">
                <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
                Active
              </span>
              <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                workspace.urgency === "critical"
                  ? "bg-danger-subtle text-danger border border-danger-line"
                  : workspace.urgency === "high"
                  ? "bg-warning-subtle text-warning border border-warning-line"
                  : "bg-brand-subtle text-brand border border-brand-line"
              }`}>
                {workspace.urgency.toUpperCase()} URGENCY
              </span>
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-medium text-fg tracking-tight">
              {workspace.title}
            </h1>
            <p className="text-xs text-fg-subtle font-medium">
              {workspace.city ? `${workspace.city} • ` : "Delhi • "} {workspace.state || "India"} • Civil & Statutory Matter • Created {workspace.created_at ? new Date(workspace.created_at).toLocaleDateString() : "Recent"}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              onClick={() => setActiveTab("lawyer")}
              className="px-5 py-2.5 rounded-2xl bg-success text-on-ink text-xs font-semibold transition-all flex items-center gap-2 cursor-pointer shadow-md "
            >
              <UserCheck className="w-4 h-4" />
              <span>Lawyer Review</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs with Vibrant Active Indicators */}
        <div className="flex items-center gap-1.5 border-b border-line overflow-x-auto pt-2 scrollbar-none">
          {[
            { id: "overview", label: "Overview", icon: Briefcase, activeStyle: "border-brand text-brand bg-brand-subtle" },
            { id: "orchestrator", label: "AI analysis", icon: Cpu, activeStyle: "border-brand text-brand bg-brand-subtle" },
            { id: "facts", label: `Fact Store (${facts.length})`, icon: CheckCircle2, activeStyle: "border-success text-success bg-success-subtle" },
            { id: "deadlines", label: `Deadlines (${deadlines.length})`, icon: CalendarClock, activeStyle: "border-warning text-warning bg-warning-subtle" },
            { id: "timeline", label: `Timeline (${workspace.timeline.length})`, icon: Clock, activeStyle: "border-brand text-brand bg-brand-subtle" },
            { id: "evidence", label: `Evidence (${workspace.evidence.length})`, icon: Shield, activeStyle: "border-brand text-brand bg-brand-subtle" },
            { id: "documents", label: `Documents (${workspace.documents.length})`, icon: FileText, activeStyle: "border-brand text-brand bg-brand-subtle" },
            { id: "research", label: "Research", icon: Sparkles, activeStyle: "border-brand text-brand bg-brand-subtle" },
            { id: "drafts", label: `Drafts (${workspace.generated_drafts.length})`, icon: FileCheck, activeStyle: "border-brand text-brand bg-brand-subtle" },
            { id: "lawyer", label: "Lawyer Escalation", icon: UserCheck, activeStyle: "border-success text-success bg-success-subtle" },
            { id: "notes", label: `Notes (${workspace.notes.length})`, icon: MessageSquare, activeStyle: "border-fg text-fg-muted bg-subtle" },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold border-b-2 rounded-t-xl transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? `${tab.activeStyle} font-bold shadow-xs`
                    : "border-transparent text-fg-subtle hover:text-fg hover:bg-subtle"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === "overview" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-6">
            {/* Factual Summary Card */}
            <div className="p-6 rounded-3xl bg-surface border border-line shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-base font-medium text-fg">What We Understand</h3>
                <ReadAloudButton text={workspace.ai_summary || workspace.description} />
              </div>
              <p className="text-sm text-fg-muted leading-relaxed">
                {workspace.ai_summary || workspace.description}
              </p>
            </div>

            {/* Urgency & Risk Explanation */}
            <div className="p-6 rounded-3xl bg-surface border border-line shadow-xs space-y-2">
              <h3 className="font-serif text-base font-medium text-fg">AI Urgency Assessment</h3>
              <p className="text-xs text-fg-muted leading-relaxed">
                {workspace.urgency_reason || "Urgency evaluated based on potential financial loss and notice periods."}
              </p>
              <div className="pt-2 text-[11px] text-fg-muted italic">
                * Note: AI-generated urgency assessment is informational and not a formal court determination.
              </div>
            </div>

            {/* Desired Outcome */}
            {workspace.desired_outcome && (
              <div className="p-6 rounded-3xl bg-surface border border-line shadow-xs space-y-2">
                <h3 className="font-serif text-base font-medium text-fg">Target Outcome</h3>
                <p className="text-xs text-fg-muted">{workspace.desired_outcome}</p>
              </div>
            )}
          </div>

          {/* Sidebar: Key Parties & Next Steps */}
          <div className="space-y-6">
            <div className="p-6 rounded-3xl bg-surface border border-line shadow-xs space-y-4">
              <h3 className="font-serif text-base font-medium text-fg">People Involved</h3>
              {workspace.people.length > 0 ? (
                <div className="space-y-2">
                  {workspace.people.map((p) => (
                    <div key={p.id} className="p-2.5 rounded-xl bg-surface border border-line text-xs">
                      <p className="font-semibold text-fg">{p.name}</p>
                      <p className="text-[11px] text-fg-muted">{p.role}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-fg-muted">No other parties recorded yet.</p>
              )}
            </div>

            <div className="p-6 rounded-3xl bg-ink text-on-ink shadow-xs space-y-3">
              <h3 className="font-serif text-base font-medium text-on-ink">Recommended Next Action</h3>
              <p className="text-xs text-on-ink leading-relaxed">
                Organize your receipts and communications in the Evidence Locker, then run Evidence AI to spot any conflicting statements.
              </p>
              <button
                onClick={() => setActiveTab("evidence")}
                className="w-full py-2 rounded-xl bg-ink hover:bg-ink-hover text-on-ink text-xs font-semibold transition-colors cursor-pointer"
              >
                Go to Evidence Locker →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* V3 TAB: MULTI-AGENT ORCHESTRATOR */}
      {activeTab === "orchestrator" && (
        <div className="space-y-6">
          <div className="bg-surface border border-line rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-brand-subtle text-brand mb-2 border border-brand-line">
                  <Cpu className="w-3.5 h-3.5" />
                  Autonomous Indian Legal Swarm
                </div>
                <h2 className="font-serif text-2xl font-medium text-fg">
                  Multi-Agent Intelligence Supervisor
                </h2>
                <p className="text-xs text-fg-muted mt-1 max-w-2xl leading-relaxed">
                  Coordinates specialized AI agents (Case Chronology, Legal Risk, Evidence Cross-Check, and Bare Acts RAG) with claim-level hallucination firewalling.
                </p>
              </div>

              {/* Agent Swarm Badges */}
              <div className="flex flex-wrap gap-1.5">
                {[
                  { name: "CaseAgent", desc: "Facts" },
                  { name: "RiskAgent", desc: "Liabilities" },
                  { name: "EvidenceAgent", desc: "Cross-Check" },
                  { name: "ResearchAgent", desc: "Statutes" },
                  { name: "TranslationAgent", desc: "Plain Language" },
                ].map((a, i) => (
                  <span
                    key={i}
                    className="px-2.5 py-1 rounded-lg bg-subtle border border-line text-[11px] font-mono text-fg"
                  >
                    🤖 {a.name}
                  </span>
                ))}
              </div>
            </div>

            {/* Orchestration Query Box */}
            <div className="pt-2 border-t border-line space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <input
                  type="text"
                  placeholder="Optional custom inquiry (e.g., assess forfeiture risks, check 15-day notice compliance...)"
                  value={orchestratorQuery}
                  onChange={(e) => setOrchestratorQuery(e.target.value)}
                  className="sm:col-span-3 px-3.5 py-2.5 rounded-xl border border-line bg-surface text-xs text-fg focus:outline-hidden focus:ring-2 focus:ring-brand/30"
                />
                <select
                  value={orchestratorLang}
                  onChange={(e) => setOrchestratorLang(e.target.value)}
                  className="px-3.5 py-2.5 rounded-xl border border-line bg-surface text-xs text-fg focus:outline-hidden"
                >
                  <option value="en">English (Plain)</option>
                  <option value="hi">हिंदी (Hindi)</option>
                  <option value="ta">தமிழ் (Tamil)</option>
                  <option value="te">తెలుగు (Telugu)</option>
                  <option value="bn">বাংলা (Bengali)</option>
                </select>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={handleRunOrchestrator}
                  disabled={orchestratorLoading}
                  className="px-5 py-2.5 rounded-xl bg-ink hover:bg-ink-hover text-on-ink text-xs font-semibold shadow-xs transition-colors cursor-pointer flex items-center gap-2 disabled:opacity-50"
                >
                  {orchestratorLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-brand" />
                      Supervising 5 Agent Swarm...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-brand" />
                      Run Multi-Agent Analysis
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Orchestrator Run Output */}
          {orchestratorRun && (
            <div className="space-y-6">
              {/* Coordinated Answer Card */}
              <div className="bg-surface border border-line rounded-3xl p-6 sm:p-8 shadow-xs space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-line">
                  <div className="flex items-center gap-2">
                    <Scale className="w-5 h-5 text-brand" />
                    <h3 className="font-serif text-lg font-medium text-fg">
                      Coordinated Multi-Agent Assessment
                    </h3>
                  </div>
                  <span className="text-[10px] font-mono text-fg-muted">
                    Run ID: {orchestratorRun.run_id.slice(0, 8)} • Invoked: {orchestratorRun.agents_invoked.join(", ")}
                  </span>
                </div>

                <div className="text-sm text-fg-muted leading-relaxed whitespace-pre-wrap">
                  {orchestratorRun.answer}
                </div>
              </div>

              {/* Claim Grounding Firewall Badges */}
              {orchestratorRun.claim_groundings && orchestratorRun.claim_groundings.length > 0 && (
                <div className="bg-surface border border-line rounded-3xl p-6 shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-serif text-base font-medium text-fg">
                        Claim-Level Hallucination Firewall
                      </h4>
                      <p className="text-xs text-fg-muted">
                        Every statement classified by origin to prevent AI confabulation in Indian law.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {orchestratorRun.claim_groundings.map((cg, idx) => {
                      const badgeStyles: Record<string, string> = {
                        "USER PROVIDED": "bg-brand-subtle text-brand border-brand-line",
                        "DOCUMENT DERIVED": "bg-success-subtle text-success border-success-line",
                        "LEGAL SOURCE DERIVED": "bg-brand-subtle text-brand border-brand-line",
                        "AI INFERENCE": "bg-warning-subtle text-warning border-warning-line",
                        "UNCERTAIN": "bg-warning-subtle text-warning border-warning-line",
                      };
                      return (
                        <div
                          key={idx}
                          className="p-3 rounded-xl bg-surface border border-line flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                        >
                          <div className="space-y-0.5">
                            <span className="text-fg font-medium block">{cg.claim}</span>
                            {cg.source_reference && (
                              <span className="text-[11px] text-fg-muted">
                                Source: {cg.source_reference}
                              </span>
                            )}
                          </div>
                          <span
                            className={`shrink-0 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                              badgeStyles[cg.grounding_type] || "bg-subtle text-fg-muted"
                            }`}
                          >
                            {cg.grounding_type} ({Math.round(cg.confidence * 100)}%)
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Actionable Next Steps */}
              {orchestratorRun.suggested_next_steps && orchestratorRun.suggested_next_steps.length > 0 && (
                <div className="bg-surface border border-line rounded-3xl p-6 shadow-xs space-y-3">
                  <h4 className="font-serif text-base font-medium text-fg">
                    Recommended Procedural Steps
                  </h4>
                  <ul className="space-y-2 text-xs text-fg-muted">
                    {orchestratorRun.suggested_next_steps.map((step, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" />
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Disclaimer */}
              <div className="p-4 rounded-2xl bg-surface border border-line text-[11px] text-fg-muted italic">
                * {orchestratorRun.disclaimer}
              </div>
            </div>
          )}
        </div>
      )}

      {/* V3 TAB: FACT STORE & DISCREPANCIES */}
      {activeTab === "facts" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-serif text-xl font-medium text-fg">
                Verified Fact Store & Contradiction Audit
              </h2>
              <p className="text-xs text-fg-muted">
                Key factual anchors confirmed from contracts, receipts, and correspondence.
              </p>
            </div>
            <button
              onClick={handleAuditContradictions}
              disabled={auditingContradictions}
              className="px-4 py-2 rounded-xl bg-ink text-on-ink text-xs font-semibold hover:bg-ink-hover flex items-center gap-2 transition-colors cursor-pointer shadow-xs disabled:opacity-50"
            >
              {auditingContradictions ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Auditing Discrepancies...
                </>
              ) : (
                <>
                  <AlertCircle className="w-3.5 h-3.5 text-brand" />
                  Audit Statement Contradictions
                </>
              )}
            </button>
          </div>

          {/* Contradiction Alert Card */}
          {contradictions && (
            <div className="bg-surface border border-line rounded-3xl p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-line">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-brand" />
                  <h3 className="font-serif text-base font-medium text-fg">
                    Neutral Discrepancy Findings ({contradictions.total_discrepancies})
                  </h3>
                </div>
                <span className="text-[11px] text-fg-muted">Non-Accusatory Audit</span>
              </div>

              {contradictions.discrepancies.length > 0 ? (
                <div className="space-y-3">
                  {contradictions.discrepancies.map((disc, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl bg-surface border border-line space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <strong className="text-fg font-semibold">{disc.nature}</strong>
                        <span
                          className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                            disc.severity === "critical"
                              ? "bg-danger-subtle text-danger"
                              : "bg-warning-subtle text-warning"
                          }`}
                        >
                          {disc.severity} discrepancy
                        </span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-fg-muted">
                        <div className="p-2.5 rounded-lg bg-surface border border-line">
                          <span className="text-[10px] font-bold uppercase text-fg-muted block">Source: {disc.source_a}</span>
                          <p className="mt-0.5">{disc.claim_or_statement}</p>
                        </div>
                        <div className="p-2.5 rounded-lg bg-surface border border-line">
                          <span className="text-[10px] font-bold uppercase text-fg-muted block">Source: {disc.source_b}</span>
                          <p className="mt-0.5">{disc.conflicting_statement}</p>
                        </div>
                      </div>
                      <p className="text-[11px] text-brand font-medium pt-1">
                        Observation: {disc.neutral_observation}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-success flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  No factual contradictions detected between statements and uploaded documents.
                </p>
              )}
            </div>
          )}

          {/* Add Fact Form */}
          <form
            onSubmit={handleAddFact}
            className="p-5 rounded-2xl bg-surface border border-line space-y-3"
          >
            <h4 className="font-serif text-sm font-medium text-fg">
              Add Factual Anchor to Case Store
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Fact Key (e.g. monthly_rent, notice_period_days, vacating_date)"
                value={newFactKey}
                onChange={(e) => setNewFactKey(e.target.value)}
                className="px-3 py-2 rounded-xl border border-line bg-surface text-xs text-fg"
              />
              <input
                type="text"
                required
                placeholder="Fact Value (e.g. ₹28,000 / month, 30 days, 15 Oct 2024)"
                value={newFactVal}
                onChange={(e) => setNewFactVal(e.target.value)}
                className="px-3 py-2 rounded-xl border border-line bg-surface text-xs text-fg"
              />
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-ink text-on-ink text-xs font-semibold hover:bg-ink-hover"
              >
                Save Fact
              </button>
            </div>
          </form>

          {/* Fact Store Items Table */}
          <div className="bg-surface rounded-2xl border border-line overflow-hidden shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-canvas border-b border-line text-fg-muted font-semibold">
                <tr>
                  <th className="p-3.5">Fact Identifier</th>
                  <th className="p-3.5">Verified Value</th>
                  <th className="p-3.5">Source</th>
                  <th className="p-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line text-fg-muted">
                {facts.length > 0 ? (
                  facts.map((f) => (
                    <tr key={f.id} className="hover:bg-subtle">
                      <td className="p-3.5 font-mono font-medium text-fg">{f.fact_key}</td>
                      <td className="p-3.5 font-medium">{f.fact_value}</td>
                      <td className="p-3.5 capitalize text-fg-muted">{f.source_type}</td>
                      <td className="p-3.5">
                        <span className="inline-flex items-center gap-1 text-[11px] text-success font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Verified
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="p-6 text-center text-fg-muted">
                      No facts recorded in store yet. Add key amounts, dates, and terms above.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* V3 TAB: DEADLINES & LIMITATION */}
      {activeTab === "deadlines" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-serif text-xl font-medium text-fg">
                Statutory Limitation & Procedural Deadlines
              </h2>
              <p className="text-xs text-fg-muted">
                Track mandatory statutory notice periods and court limitation periods under Indian law.
              </p>
            </div>
          </div>

          {/* Add Deadline Form */}
          <form
            onSubmit={handleAddDeadline}
            className="p-5 rounded-2xl bg-surface border border-line space-y-3"
          >
            <h4 className="font-serif text-sm font-medium text-fg">
              Track New Statutory Deadline or Notice
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                required
                placeholder="Deadline Title (e.g. 15-day notice reply window)"
                value={newDeadlineTitle}
                onChange={(e) => setNewDeadlineTitle(e.target.value)}
                className="px-3 py-2 rounded-xl border border-line bg-surface text-xs text-fg"
              />
              <input
                type="date"
                required
                value={newDeadlineDate}
                onChange={(e) => setNewDeadlineDate(e.target.value)}
                className="px-3 py-2 rounded-xl border border-line bg-surface text-xs text-fg"
              />
              <input
                type="text"
                placeholder="Statutory Basis (e.g. Limitation Act 1963)"
                value={newDeadlineStatute}
                onChange={(e) => setNewDeadlineStatute(e.target.value)}
                className="px-3 py-2 rounded-xl border border-line bg-surface text-xs text-fg"
              />
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-ink text-on-ink text-xs font-semibold hover:bg-ink-hover"
              >
                Track Deadline
              </button>
            </div>
          </form>

          {/* Deadlines List */}
          <div className="space-y-3">
            {deadlines.length > 0 ? (
              deadlines.map((d) => {
                const isUrgent = d.days_remaining <= 7;
                return (
                  <div
                    key={d.id}
                    className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all ${
                      d.is_completed
                        ? "bg-subtle border-line opacity-60"
                        : isUrgent
                        ? "bg-danger-subtle border-danger-line"
                        : "bg-surface border-line"
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className={`text-sm font-bold ${d.is_completed ? "line-through text-fg-muted" : "text-fg"}`}>
                          {d.title}
                        </span>
                        {d.statutory_basis && (
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-canvas text-brand border border-line">
                            {d.statutory_basis}
                          </span>
                        )}
                        {d.is_uncertain && (
                          <span className="text-[10px] text-warning bg-warning-subtle px-2 py-0.5 rounded">
                            Uncertain Date
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-fg-muted">
                        Due Date: <strong className="text-fg">{new Date(d.due_date).toLocaleDateString()}</strong> • {d.days_remaining > 0 ? `${d.days_remaining} days remaining` : "Expired"}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => handleToggleDeadline(d.id, d.is_completed)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                          d.is_completed
                            ? "bg-line text-fg-muted"
                            : "bg-ink text-on-ink hover:bg-ink-hover"
                        }`}
                      >
                        {d.is_completed ? "Completed ✓" : "Mark Complete"}
                      </button>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="p-8 text-center text-xs text-fg-muted bg-surface rounded-2xl border border-line">
                No statutory deadlines tracked for this case yet.
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: TIMELINE */}
      {activeTab === "timeline" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-serif text-lg font-medium text-fg">Case Chronology & Milestones</h2>
              <p className="text-xs text-fg-muted">Key events extracted from agreements, notices, and user dates.</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleExtractTimeline}
                className="px-3.5 py-1.5 rounded-xl bg-canvas border border-line text-xs font-semibold text-fg hover:bg-hover flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-brand" />
                <span>AI Extract Milestones</span>
              </button>
              <button
                onClick={() => setShowAddEvent(true)}
                className="px-3.5 py-1.5 rounded-xl bg-ink text-on-ink text-xs font-semibold hover:bg-ink-hover flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Event</span>
              </button>
            </div>
          </div>

          {/* Add Event Form Modal/Drawer */}
          {showAddEvent && (
            <form onSubmit={handleAddEventSubmit} className="p-6 rounded-3xl bg-surface border border-line-strong shadow-md space-y-4">
              <h3 className="font-serif text-base font-medium text-fg">Add Timeline Milestone</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-fg-muted mb-1">Event Title</label>
                  <input
                    type="text"
                    required
                    value={newEventTitle}
                    onChange={(e) => setNewEventTitle(e.target.value)}
                    placeholder="e.g., Security deposit transfer / Move-out date"
                    className="w-full p-2.5 rounded-xl border border-line bg-surface text-xs text-fg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-fg-muted mb-1">Date</label>
                  <input
                    type="date"
                    value={newEventDate}
                    onChange={(e) => setNewEventDate(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-line bg-surface text-xs text-fg"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-fg-muted mb-1">Description</label>
                <textarea
                  rows={2}
                  value={newEventDesc}
                  onChange={(e) => setNewEventDesc(e.target.value)}
                  placeholder="Details of what took place..."
                  className="w-full p-2.5 rounded-xl border border-line bg-surface text-xs text-fg"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddEvent(false)}
                  className="px-3 py-1.5 rounded-xl text-xs text-fg-muted hover:bg-hover"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-ink text-on-ink text-xs font-semibold"
                >
                  Save Milestone
                </button>
              </div>
            </form>
          )}

          {/* Chronological Event List */}
          {workspace.timeline.length > 0 ? (
            <div className="relative pl-7 ml-4 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-[2px] before:bg-brand ">
              {workspace.timeline.map((ev, idx) => (
                <div key={ev.id || idx} className="relative group">
                  <div className="absolute -left-[27px] top-2 w-4 h-4 rounded-full bg-brand border-2 border-line shadow-sm ring-2 ring-brand" />
                  <div className="p-5 rounded-2xl bg-surface border border-line shadow-xs hover:shadow-sm hover:border-brand-line transition-all space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold text-brand bg-brand-subtle px-2.5 py-0.5 rounded-full border border-brand-line">
                        {ev.date_display || ev.event_date || "Approximate"}
                        {ev.is_approximate ? " (Approx)" : ""}
                      </span>
                      <span className="text-[11px] text-fg-subtle bg-subtle px-2 py-0.5 rounded-md">
                        Source: {ev.source || "User"}
                      </span>
                    </div>
                    <h4 className="font-serif font-medium text-base text-fg">{ev.title}</h4>
                    {ev.description && <p className="text-xs text-fg-muted leading-relaxed font-sans">{ev.description}</p>}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-12 rounded-3xl bg-surface border border-line text-center space-y-2 shadow-xs">
              <Clock className="w-8 h-8 text-brand mx-auto stroke-[1.5]" />
              <h4 className="font-serif font-medium text-fg text-base">No timeline milestones yet</h4>
              <p className="text-xs text-fg-subtle">Click &quot;Add Event&quot; or &quot;AI Extract Milestones&quot; to build the chronology.</p>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: EVIDENCE LOCKER & EVIDENCE AI */}
      {activeTab === "evidence" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-serif text-lg font-medium text-fg">Evidence Locker</h2>
              <p className="text-xs text-fg-muted">Preserve receipts, screenshots, agreements, and notices.</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleAnalyzeEvidence}
                disabled={analyzingEvidence || workspace.evidence.length === 0}
                className="px-3.5 py-1.5 rounded-xl bg-ink text-on-ink text-xs font-semibold hover:bg-ink-hover flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
              >
                {analyzingEvidence ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                <span>Analyze Evidence with AI</span>
              </button>
              <button
                onClick={() => setShowAddEvidence(true)}
                className="px-3.5 py-1.5 rounded-xl bg-ink text-on-ink text-xs font-semibold hover:bg-ink-hover flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Record</span>
              </button>
            </div>
          </div>

          {/* Add Evidence Modal */}
          {showAddEvidence && (
            <form onSubmit={handleAddEvidenceSubmit} className="p-6 rounded-3xl bg-surface border border-line-strong shadow-md space-y-4">
              <h3 className="font-serif text-base font-medium text-fg">Add Evidence Record</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-fg-muted mb-1">Evidence Title</label>
                  <input
                    type="text"
                    required
                    value={newEvidenceName}
                    onChange={(e) => setNewEvidenceName(e.target.value)}
                    placeholder="e.g., Security deposit transfer receipt #104"
                    className="w-full p-2.5 rounded-xl border border-line bg-surface text-xs text-fg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-fg-muted mb-1">Evidence Type</label>
                  <select
                    value={newEvidenceType}
                    onChange={(e) => setNewEvidenceType(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-line bg-surface text-xs text-fg"
                  >
                    <option value="receipt">Payment Receipt / Bank Statement</option>
                    <option value="screenshot">WhatsApp / Text Screenshot</option>
                    <option value="email">Email Record</option>
                    <option value="notice">Legal Notice / Letter</option>
                    <option value="agreement">Contract / Agreement</option>
                    <option value="audio">Audio / Call Recording Note</option>
                    <option value="other">Other Supporting Document</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-fg-muted mb-1">Description & What It Demonstrates</label>
                <textarea
                  rows={3}
                  value={newEvidenceDesc}
                  onChange={(e) => setNewEvidenceDesc(e.target.value)}
                  placeholder="e.g., Shows Rs 45,000 sent from HDFC account to landlord on 1st Jan 2026 with remark 'deposit'..."
                  className="w-full p-2.5 rounded-xl border border-line bg-surface text-xs text-fg"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddEvidence(false)}
                  className="px-3 py-1.5 rounded-xl text-xs text-fg-muted hover:bg-hover"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-ink text-on-ink text-xs font-semibold"
                >
                  Save Evidence
                </button>
              </div>
            </form>
          )}

          {/* Evidence AI Analysis Output (if available) */}
          {evidenceAnalysis && (
            <div className="p-6 rounded-3xl bg-surface border border-line shadow-xs space-y-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-brand" />
                <h3 className="font-serif text-base font-medium text-fg">AI Evidence Assessment</h3>
              </div>
              <p className="text-xs text-fg-muted italic leading-relaxed">
                &quot;{evidenceAnalysis.overall_assessment}&quot;
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                {/* Supporting */}
                <div className="p-4 rounded-2xl bg-success-subtle border border-success-line space-y-2">
                  <h4 className="text-xs font-bold text-success flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-success" /> Evidence Supporting You
                  </h4>
                  {evidenceAnalysis.supporting_evidence.map((s, idx) => (
                    <div key={idx} className="text-[11px] text-success space-y-0.5">
                      <p className="font-semibold">{s.evidence_id}</p>
                      <p>{s.observation}</p>
                    </div>
                  ))}
                  {evidenceAnalysis.supporting_evidence.length === 0 && (
                    <p className="text-[11px] text-success italic">None logged yet.</p>
                  )}
                </div>

                {/* Conflicting */}
                <div className="p-4 rounded-2xl bg-warning-subtle border border-warning-line space-y-2">
                  <h4 className="text-xs font-bold text-warning flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-warning" /> Potential Conflicts / Counter-Claims
                  </h4>
                  {evidenceAnalysis.potential_conflicting_evidence.map((c, idx) => (
                    <div key={idx} className="text-[11px] text-warning space-y-0.5">
                      <p className="font-semibold">{c.evidence_id}</p>
                      <p>{c.observation}</p>
                    </div>
                  ))}
                  {evidenceAnalysis.potential_conflicting_evidence.length === 0 && (
                    <p className="text-[11px] text-warning italic">No direct contradictions detected.</p>
                  )}
                </div>

                {/* Missing */}
                <div className="p-4 rounded-2xl bg-brand-subtle border border-brand-line space-y-2">
                  <h4 className="text-xs font-bold text-brand flex items-center gap-1.5">
                    <HelpCircle className="w-4 h-4 text-brand" /> Missing Proof to Preserve
                  </h4>
                  {evidenceAnalysis.missing_evidence.map((m, idx) => (
                    <div key={idx} className="text-[11px] text-brand space-y-0.5">
                      <p className="font-semibold">{m.item}</p>
                      <p>{m.why_needed}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Evidence Items Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {workspace.evidence.map((e) => {
              const type = e.evidence_type?.toLowerCase() || "";
              const config =
                type.includes("receipt") || type.includes("bank")
                  ? { icon: "🧾", bg: "bg-success-subtle border-success-line", badge: "bg-success-subtle text-success", label: "Receipt / Bank" }
                  : type.includes("agreement") || type.includes("contract")
                  ? { icon: "📄", bg: "bg-brand-subtle border-brand-line", badge: "bg-brand-subtle text-brand", label: "Agreement" }
                  : type.includes("screenshot") || type.includes("chat") || type.includes("whatsapp")
                  ? { icon: "💬", bg: "bg-brand-subtle border-brand-line", badge: "bg-brand-subtle text-brand", label: "Message / Screenshot" }
                  : type.includes("audio") || type.includes("voice") || type.includes("call")
                  ? { icon: "🎙", bg: "bg-brand-subtle border-brand-line", badge: "bg-brand-subtle text-brand", label: "Voice / Audio" }
                  : type.includes("photo") || type.includes("image")
                  ? { icon: "📸", bg: "bg-warning-subtle border-warning-line", badge: "bg-warning-subtle text-warning", label: "Property Photo" }
                  : { icon: "📄", bg: "bg-surface border-line", badge: "bg-line text-fg", label: e.evidence_type };

              return (
                <div key={e.id} className={`p-5 rounded-2xl border ${config.bg} shadow-xs space-y-3 transition-all hover:shadow-sm`}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xl p-2 rounded-xl bg-surface shadow-xs border border-line">{config.icon}</span>
                      <div>
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${config.badge}`}>
                          {config.label}
                        </span>
                        <h4 className="font-serif font-medium text-sm text-fg mt-1">{e.name}</h4>
                      </div>
                    </div>
                    <span className="text-[11px] text-fg-subtle font-mono bg-surface/80 px-2 py-0.5 rounded border border-line">
                      {e.evidence_date || "Date logged"}
                    </span>
                  </div>
                  <p className="text-xs text-fg-muted leading-relaxed font-sans">{e.description}</p>
                  {e.user_notes && (
                    <div className="text-[11px] text-fg-muted bg-surface/90 p-2.5 rounded-xl border border-line">
                      <span className="font-semibold text-fg">Note: </span>
                      <span>{e.user_notes}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: CASE DOCUMENTS */}
      {activeTab === "documents" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-serif text-lg font-medium text-fg">Documents in this Case</h2>
              <p className="text-xs text-fg-muted">Agreements, legal notices, and official submissions.</p>
            </div>
            <Link
              href="/upload"
              className="px-4 py-2 rounded-xl bg-ink text-on-ink text-xs font-semibold hover:bg-ink-hover flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Upload Document</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {workspace.documents.map((doc) => (
              <div key={doc.id} className="p-5 rounded-2xl bg-surface border border-line shadow-2xs space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-canvas text-brand flex items-center justify-center font-bold text-xs">
                      {doc.file_type.toUpperCase()}
                    </div>
                    <div>
                      <h4 className="font-semibold text-sm text-fg">{doc.name}</h4>
                      <p className="text-[11px] text-fg-muted">Status: {doc.status}</p>
                    </div>
                  </div>
                  <Link
                    href={`/analyze?id=${doc.id}`}
                    className="text-xs font-semibold text-brand hover:underline"
                  >
                    View Analysis →
                  </Link>
                </div>
              </div>
            ))}
            {workspace.documents.length === 0 && (
              <div className="col-span-2 p-8 rounded-3xl bg-surface border border-line text-center text-xs text-fg-muted">
                No files uploaded to this case yet. Click &quot;Upload Document&quot; to upload a rental agreement, legal notice, or contract.
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 5: LEGAL AI RESEARCH & DUAL-RAG */}
      {activeTab === "research" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-serif text-lg font-medium text-fg">Indian Legal Research & Q&A</h2>
              <p className="text-xs text-fg-muted">
                Answers grounded in Indian statutes (Transfer of Property Act, Consumer Protection Act, State Tenancy Laws) & your case records.
              </p>
            </div>
            <VoiceInputButton
              onTranscript={(txt) => setChatQuery(txt)}
            />
          </div>

          {/* Query Input Box */}
          <form onSubmit={handleAskResearch} className="flex gap-2">
            <input
              type="text"
              value={chatQuery}
              onChange={(e) => setChatQuery(e.target.value)}
              placeholder="Ask a question (e.g. 'Can my landlord deduct my deposit for normal wear and tear in Karnataka?')..."
              className="flex-1 p-3.5 rounded-2xl border border-line bg-surface text-sm text-fg focus:outline-none focus:border-fg shadow-2xs"
            />
            <button
              type="submit"
              disabled={chatLoading || !chatQuery.trim()}
              className="px-5 py-3 rounded-2xl bg-ink text-on-ink hover:bg-ink-hover text-xs font-semibold transition-colors disabled:opacity-50 flex items-center gap-1.5 cursor-pointer shadow-md"
            >
              {chatLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              <span>Ask AI</span>
            </button>
          </form>

          {/* Research Responses Stream */}
          <div className="space-y-4">
            {researchResponses.map((item, idx) => (
              <div key={idx} className="p-6 rounded-3xl bg-surface border border-line shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-line pb-2">
                  <h4 className="font-serif text-sm font-medium text-fg">Q: {item.q}</h4>
                  <ReadAloudButton text={item.res.answer} />
                </div>

                <p className="text-sm text-fg-muted leading-relaxed">
                  {item.res.answer}
                </p>

                {/* Grounded Statutory Citations */}
                {item.res.citations.length > 0 && (
                  <div className="space-y-1.5 pt-2">
                    <h5 className="text-[11px] font-bold uppercase tracking-wider text-brand">Authoritative Statutory Citations</h5>
                    <div className="space-y-1.5">
                      {item.res.citations.map((cite, cIdx) => (
                        <div key={cIdx} className="p-3 rounded-xl bg-surface border border-line text-xs space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-fg">{cite.source_title} — {cite.section}</span>
                            {cite.url && (
                              <a href={cite.url} target="_blank" rel="noreferrer" className="text-[10px] text-brand flex items-center gap-1 hover:underline">
                                View Official Statute <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </div>
                          <p className="text-fg-muted italic font-serif">&quot;{cite.excerpt}&quot;</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Expandable "Why am I getting this answer?" */}
                {item.res.why_this_answer && (
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        const updated = [...researchResponses];
                        updated[idx].expandedWhy = !updated[idx].expandedWhy;
                        setResearchResponses(updated);
                      }}
                      className="text-xs font-semibold text-brand hover:text-fg flex items-center gap-1 cursor-pointer"
                    >
                      {item.expandedWhy ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      Why am I getting this answer?
                    </button>
                    {item.expandedWhy && (
                      <div className="mt-2 p-3.5 rounded-xl bg-canvas border border-line text-xs text-fg-muted space-y-1.5 animate-fadeIn">
                        <p><strong>Your Case Facts:</strong> {item.res.why_this_answer.relevant_case_facts}</p>
                        <p><strong>Applicable Rule:</strong> {item.res.why_this_answer.applicable_provision}</p>
                        <p><strong>Plain Reasoning:</strong> {item.res.why_this_answer.simple_reasoning}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 6: DRAFTS & CLAUSES */}
      {activeTab === "drafts" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-serif text-lg font-medium text-fg">Generated Drafts & Clause Library</h2>
              <p className="text-xs text-fg-muted">Create agreements, notice responses, and complaints with verified clauses.</p>
            </div>
            <Link
              href="/create"
              className="px-4 py-2 rounded-xl bg-ink text-on-ink text-xs font-semibold hover:bg-ink-hover flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Draft New Document</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {workspace.generated_drafts.map((draft) => (
              <div key={draft.id} className="p-5 rounded-2xl bg-surface border border-line shadow-2xs space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-sm text-fg">{draft.title}</h4>
                  <span className="text-[10px] font-mono bg-subtle text-fg-muted px-2 py-0.5 rounded">
                    Version {draft.current_version}
                  </span>
                </div>
                <p className="text-xs text-fg-muted">Type: {draft.doc_type}</p>
                <div className="pt-2 flex items-center justify-between text-xs">
                  <span className="text-fg-muted text-[11px]">
                    Created {draft.created_at ? new Date(draft.created_at).toLocaleDateString() : ""}
                  </span>
                  <a
                    href={`http://localhost:8000/api/v1/generate/${draft.id}/pdf`}
                    target="_blank"
                    rel="noreferrer"
                    className="font-bold text-brand hover:underline"
                  >
                    Download PDF →
                  </a>
                </div>
              </div>
            ))}
            {workspace.generated_drafts.length === 0 && (
              <div className="col-span-2 p-8 rounded-3xl bg-surface border border-line text-center text-xs text-fg-muted">
                No drafts generated for this case yet. Click &quot;Draft New Document&quot; to launch the 9-step generator.
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 7: LAWYER ESCALATION */}
      {activeTab === "lawyer" && (
        <div className="space-y-6">
          <div className="max-w-3xl space-y-2">
            <h2 className="font-serif text-lg font-medium text-fg">Get Reviewed by a Practicing Advocate</h2>
            <p className="text-xs text-fg-muted leading-relaxed">
              When high stakes, eviction threats, or significant monetary claims are involved, our system compiles an executive &quot;Lawyer Case Package&quot; organizing your chronology, evidence, and specific questions to save counsel hours of intake time.
            </p>
          </div>

          {lawyerPackageResult ? (
            <div className="p-6 rounded-3xl bg-surface border border-brand shadow-md space-y-5">
              <div className="flex items-center justify-between border-b border-line pb-3">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-success" />
                  <h3 className="font-serif text-base font-medium text-fg">{lawyerPackageResult.package_title}</h3>
                </div>
                <span className="text-xs font-bold bg-warning-subtle text-warning px-3 py-1 rounded-full">
                  Status: Under Review Queue
                </span>
              </div>

              <div className="space-y-3 text-xs text-fg-muted">
                <div>
                  <h4 className="font-bold text-fg mb-1">Executive Summary:</h4>
                  <p className="leading-relaxed bg-surface p-3 rounded-xl border border-line">
                    {lawyerPackageResult.executive_summary}
                  </p>
                </div>

                <div>
                  <h4 className="font-bold text-fg mb-1">Questions Prepared for Counsel:</h4>
                  <ul className="list-disc pl-5 space-y-1">
                    {lawyerPackageResult.key_legal_questions_for_counsel?.map((q: string, idx: number) => (
                      <li key={idx}>{q}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="font-bold text-fg mb-1">Recommended Advocate Specialization:</h4>
                  <p className="font-semibold text-brand">
                    {lawyerPackageResult.recommended_advocate_specialization}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleLawyerRequest} className="p-6 sm:p-8 rounded-3xl bg-surface border border-line shadow-xs space-y-4 max-w-2xl">
              <div>
                <label className="block text-xs font-semibold text-fg-muted mb-1">
                  What specific questions do you want the lawyer to advise on?
                </label>
                <textarea
                  rows={4}
                  required
                  value={lawyerQuestions}
                  onChange={(e) => setLawyerQuestions(e.target.value)}
                  placeholder="e.g., Should I serve a statutory legal notice under Section 108 of the Transfer of Property Act? What is my limitation deadline to file in the Consumer Forum?"
                  className="w-full p-3.5 rounded-xl border border-line bg-surface text-xs text-fg focus:outline-none focus:border-fg"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-fg-muted mb-1">
                  Private notes for the reviewing advocate (Optional)
                </label>
                <textarea
                  rows={2}
                  value={lawyerNotes}
                  onChange={(e) => setLawyerNotes(e.target.value)}
                  placeholder="Any confidential background or preferred settlement figure..."
                  className="w-full p-3.5 rounded-xl border border-line bg-surface text-xs text-fg focus:outline-none focus:border-fg"
                />
              </div>

              <button
                type="submit"
                disabled={submittingLawyer || !lawyerQuestions.trim()}
                className="w-full py-3 rounded-xl bg-ink text-on-ink hover:bg-ink-hover text-xs font-semibold transition-all disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2 shadow-md"
              >
                {submittingLawyer ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Generating Advocate Package...
                  </>
                ) : (
                  <>
                    <UserCheck className="w-4 h-4 text-brand" />
                    Compile Case Package & Request Review
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      )}

      {/* TAB 8: CASE NOTES */}
      {activeTab === "notes" && (
        <div className="space-y-6 max-w-3xl">
          <form onSubmit={handleAddNote} className="p-6 rounded-3xl bg-surface border border-line shadow-xs space-y-3">
            <h3 className="font-serif text-base font-medium text-fg">Add Personal Case Note</h3>
            <textarea
              rows={3}
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
              placeholder="Record private thoughts, telephone conversations, or lawyer advice..."
              className="w-full p-3 rounded-xl border border-line bg-surface text-xs text-fg focus:outline-none focus:border-fg"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-ink text-on-ink text-xs font-semibold hover:bg-ink-hover cursor-pointer"
              >
                Save Note
              </button>
            </div>
          </form>

          <div className="space-y-3">
            {workspace.notes.map((n) => (
              <div key={n.id} className="p-4 rounded-2xl bg-surface border border-line text-xs space-y-1">
                <p className="text-fg-muted leading-relaxed">{n.content}</p>
                <p className="text-[10px] text-fg-muted">{n.created_at ? new Date(n.created_at).toLocaleDateString() : ""}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
