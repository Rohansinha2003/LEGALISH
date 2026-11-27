"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Shield,
  Lock,
  Download,
  Trash2,
  Bell,
  CheckCircle2,
  AlertTriangle,
  Info,
  FileText,
  UserCheck,
  Eye,
  RefreshCw,
  Mail,
  Loader2,
} from "lucide-react";
import {
  privacyV3Api,
  casesApi,
  intelligenceV3Api,
  CaseSummary,
  NotificationItem,
} from "@/lib/api";
import toast from "react-hot-toast";

export default function PrivacyCenterPage() {
  const [cases, setCases] = useState<CaseSummary[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCaseForPurge, setSelectedCaseForPurge] = useState("");
  const [selectedCaseForExport, setSelectedCaseForExport] = useState("");
  const [purging, setPurging] = useState(false);
  const [exporting, setExporting] = useState(false);

  // Consent states
  const [aiConsent, setAiConsent] = useState(true);
  const [translationConsent, setTranslationConsent] = useState(true);
  const [advocateSharingConsent, setAdvocateSharingConsent] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [caseList, notifList] = await Promise.all([
          casesApi.list().catch(() => []),
          privacyV3Api.notifications().catch(() => []),
        ]);
        setCases(caseList || []);
        setNotifications(notifList || []);
        if (caseList && caseList.length > 0) {
          setSelectedCaseForPurge(caseList[0].id);
          setSelectedCaseForExport(caseList[0].id);
        }
      } catch (err: any) {
        console.error("Failed to load privacy data:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handlePurgeCase = async () => {
    if (!selectedCaseForPurge) {
      toast.error("Please select a case to purge.");
      return;
    }
    if (!confirm("Are you sure? Under the DPDP Act 2023, this will irreversibly delete all documents, evidence, timeline milestones, and AI logs associated with this case.")) {
      return;
    }

    setPurging(true);
    try {
      await privacyV3Api.deleteCase(selectedCaseForPurge);
      toast.success("Case and associated personal data erased successfully.");
      const updated = cases.filter((c) => c.id !== selectedCaseForPurge);
      setCases(updated);
      setSelectedCaseForPurge(updated[0]?.id || "");
    } catch (err: any) {
      toast.error(err.message || "Failed to purge case.");
    } finally {
      setPurging(false);
    }
  };

  const handleExportData = async () => {
    if (!selectedCaseForExport) {
      toast.error("Please select a case to export.");
      return;
    }
    setExporting(true);
    try {
      const dossier = await intelligenceV3Api.exportCase(selectedCaseForExport);
      const blob = new Blob([JSON.stringify(dossier, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `legalsaathi_case_${selectedCaseForExport}_dossier.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success("Complete machine-readable dossier exported!");
    } catch (err: any) {
      toast.error(err.message || "Failed to export dossier.");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header Breadcrumb */}
        <div>
          <div className="flex items-center gap-2 text-xs text-fg-muted mb-2">
            <Link href="/dashboard" className="hover:underline">Dashboard</Link>
            <span>/</span>
            <span className="text-fg font-medium">Privacy & DPDP Center</span>
          </div>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="font-serif text-3xl font-medium text-fg tracking-tight flex items-center gap-2.5">
                <Shield className="w-8 h-8 text-brand" />
                DPDP Privacy & Data Control Center
              </h1>
              <p className="text-sm text-fg-muted mt-1 max-w-2xl">
                Compliant with the Digital Personal Data Protection Act (DPDP Act, 2023). Exercise your rights to data access, rectification, portability, and complete erasure.
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-line bg-subtle text-xs font-semibold text-fg">
              <Lock className="w-3.5 h-3.5 text-brand" />
              Zero AI Training on Your Data
            </div>
          </div>
        </div>

        {/* DPDP Compliance Notice */}
        <div className="bg-surface border border-line rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-ink text-brand flex items-center justify-center shrink-0">
              <Shield className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h3 className="font-serif text-base font-medium text-fg">
                Our DPDP Act 2023 Commitments to Indian Citizens
              </h3>
              <p className="text-xs text-fg-muted leading-relaxed">
                LegalSaathi operates under strict purpose limitation. Your legal filings, contracts, identity documents, and personal details are processed solely to provide assistance to you. We do not sell your personal data, nor do we train foundation models on private user uploads.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-line text-xs">
            <div className="p-3 bg-surface rounded-xl border border-line">
              <strong className="text-fg block">1. Purpose Limitation</strong>
              <span className="text-fg-muted text-[11px] mt-0.5 block">
                Data is used exclusively for case analysis, translation, and user-initiated lawyer consultations.
              </span>
            </div>
            <div className="p-3 bg-surface rounded-xl border border-line">
              <strong className="text-fg block">2. Granular Scoped Sharing</strong>
              <span className="text-fg-muted text-[11px] mt-0.5 block">
                Lawyers only see the exact timeline and evidence tabs you explicitly grant access to.
              </span>
            </div>
            <div className="p-3 bg-surface rounded-xl border border-line">
              <strong className="text-fg block">3. Right to Erasure</strong>
              <span className="text-fg-muted text-[11px] mt-0.5 block">
                Immediate, irrevocable deletion of all records, vectorized embeddings, and storage files.
              </span>
            </div>
          </div>
        </div>

        {/* Consent & Processing Controls */}
        <div className="bg-surface border border-line rounded-2xl p-6 shadow-xs space-y-5">
          <h3 className="font-serif text-lg font-medium text-fg">
            Processing Consents & Permissions
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-surface rounded-xl border border-line">
              <div className="space-y-1">
                <span className="text-xs font-bold text-fg block">
                  AI Orchestration & Document Extraction
                </span>
                <p className="text-[11px] text-fg-muted">
                  Enables multi-agent extraction of dates, financial amounts, obligations, and legal risks.
                </p>
              </div>
              <input
                type="checkbox"
                checked={aiConsent}
                onChange={(e) => {
                  setAiConsent(e.target.checked);
                  toast.success(`AI processing consent ${e.target.checked ? "granted" : "withdrawn"}`);
                }}
                className="w-4 h-4 accent-fg cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between p-4 bg-surface rounded-xl border border-line">
              <div className="space-y-1">
                <span className="text-xs font-bold text-fg block">
                  Regional Indian Language Translation
                </span>
                <p className="text-[11px] text-fg-muted">
                  Allows contextual translation into Hindi, Tamil, Telugu, Kannada, Bengali, and other scheduled languages.
                </p>
              </div>
              <input
                type="checkbox"
                checked={translationConsent}
                onChange={(e) => {
                  setTranslationConsent(e.target.checked);
                  toast.success(`Translation consent ${e.target.checked ? "granted" : "withdrawn"}`);
                }}
                className="w-4 h-4 accent-fg cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between p-4 bg-surface rounded-xl border border-line">
              <div className="space-y-1">
                <span className="text-xs font-bold text-fg block">
                  Advocate Scoped Sharing Permission
                </span>
                <p className="text-[11px] text-fg-muted">
                  Permits sharing approved case dossiers with verified Bar Council lawyers when you initiate a consultation.
                </p>
              </div>
              <input
                type="checkbox"
                checked={advocateSharingConsent}
                onChange={(e) => {
                  setAdvocateSharingConsent(e.target.checked);
                  toast.success(`Advocate sharing permission ${e.target.checked ? "enabled" : "disabled"}`);
                }}
                className="w-4 h-4 accent-fg cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Data Portability & Erasure Action Center */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Data Portability / Export */}
          <div className="bg-surface border border-line rounded-2xl p-6 shadow-xs flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Download className="w-5 h-5 text-fg" />
                <h3 className="font-serif text-base font-medium text-fg">
                  Export Complete Case Dossier
                </h3>
              </div>
              <p className="text-xs text-fg-muted leading-relaxed">
                Download a complete, machine-readable JSON dossier containing your verified facts, timeline events, evidence audit logs, and statutory deadlines.
              </p>
              <div className="pt-2">
                <label className="block text-[11px] font-semibold text-fg mb-1">
                  Select Case to Export
                </label>
                <select
                  value={selectedCaseForExport}
                  onChange={(e) => setSelectedCaseForExport(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-line bg-surface text-xs text-fg"
                >
                  {cases.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title} ({c.issue_type})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              onClick={handleExportData}
              disabled={exporting || !selectedCaseForExport}
              className="w-full py-2.5 px-4 rounded-xl bg-ink hover:bg-ink-hover text-on-ink text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
            >
              {exporting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-brand" />
                  Compiling Dossier...
                </>
              ) : (
                <>
                  <Download className="w-4 h-4 text-brand" />
                  Export Data Dossier (JSON)
                </>
              )}
            </button>
          </div>

          {/* Right to Erasure / Purge */}
          <div className="bg-danger-subtle border border-danger-line rounded-2xl p-6 shadow-xs flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Trash2 className="w-5 h-5 text-danger" />
                <h3 className="font-serif text-base font-medium text-danger">
                  Right to Erasure (Purge Case)
                </h3>
              </div>
              <p className="text-xs text-danger leading-relaxed">
                Irrevocably delete all files, extracted text, timeline events, verified facts, and AI chats for a specific case. This action cannot be undone.
              </p>
              <div className="pt-2">
                <label className="block text-[11px] font-semibold text-danger mb-1">
                  Select Case to Erase
                </label>
                <select
                  value={selectedCaseForPurge}
                  onChange={(e) => setSelectedCaseForPurge(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-danger-line bg-surface text-xs text-danger"
                >
                  {cases.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title} ({c.issue_type})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              onClick={handlePurgeCase}
              disabled={purging || !selectedCaseForPurge}
              className="w-full py-2.5 px-4 rounded-xl bg-danger hover:bg-danger text-on-ink text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
            >
              {purging ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Erasing All Case Data...
                </>
              ) : (
                <>
                  <Trash2 className="w-4 h-4" />
                  Permanently Purge Case Data
                </>
              )}
            </button>
          </div>
        </div>

        {/* Data Protection Officer (DPO) & Redressal */}
        <div className="bg-surface border border-line rounded-2xl p-6 shadow-xs space-y-3">
          <h3 className="font-serif text-base font-medium text-fg flex items-center gap-2">
            <Mail className="w-4 h-4 text-brand" />
            Grievance Redressal & Data Protection Officer (DPO)
          </h3>
          <p className="text-xs text-fg-muted leading-relaxed">
            In compliance with Section 10(2) of the DPDP Act 2023, you have the right to contact our designated Data Protection Officer for inquiries, rectification requests, or privacy concerns.
          </p>
          <div className="pt-2 flex flex-wrap items-center gap-6 text-xs text-fg">
            <div>
              <span className="text-fg-muted block text-[11px]">Designated DPO:</span>
              <strong className="font-medium">Adv. Ananya Sengupta</strong>
            </div>
            <div>
              <span className="text-fg-muted block text-[11px]">Direct Grievance Email:</span>
              <a href="mailto:dpo@legalsaathi.in" className="font-medium text-brand hover:underline">
                dpo@legalsaathi.in
              </a>
            </div>
            <div>
              <span className="text-fg-muted block text-[11px]">Response SLA:</span>
              <strong className="font-medium">Within 48 Working Hours</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
