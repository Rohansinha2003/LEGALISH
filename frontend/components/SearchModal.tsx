"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { Search, X, Briefcase, FileText, Shield, FileCheck, Loader2 } from "lucide-react";
import { searchApi, GlobalSearchResult } from "@/lib/api";

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
}

export function SearchModal({ open, onClose }: SearchModalProps) {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<GlobalSearchResult["results"] | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const openModal = () => {
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  // Keyboard shortcut listener (Cmd+K / Ctrl+K & Escape)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (open) onClose();
        else openModal();
      }
      if (e.key === "Escape" && open) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  useEffect(() => {
    if (!query.trim() || query.length < 2) {
      setResults(null);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await searchApi.search(query);
        setResults(res.results);
      } catch (err) {
        console.error("Search failed:", err);
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [query]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-black/40 backdrop-blur-xs">
      <div className="w-full max-w-2xl bg-surface rounded-2xl shadow-2xl border border-line overflow-hidden flex flex-col max-h-[80vh]">
        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-3 border-b border-line bg-surface">
          <Search className="w-5 h-5 text-fg-muted mr-3" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search cases, agreements, evidence, or legal notes..."
            className="flex-1 bg-transparent text-fg text-sm focus:outline-none placeholder-fg-subtle"
          />
          {loading && <Loader2 className="w-4 h-4 text-fg-muted animate-spin mr-2" />}
          <button
            onClick={onClose}
            className="p-1 rounded-md text-fg-muted hover:text-fg hover:bg-hover transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Results Area */}
        <div className="overflow-y-auto p-4 space-y-4">
          {!query.trim() && (
            <div className="text-center py-8 text-fg-muted text-xs">
              Type at least 2 characters to search across your cases, uploaded documents, evidence, and drafts.
            </div>
          )}

          {results && (
            <>
              {/* Cases */}
              {results.cases.length > 0 && (
                <div>
                  <h4 className="text-[11px] font-bold text-fg-muted uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Briefcase className="w-3.5 h-3.5" /> Cases ({results.cases.length})
                  </h4>
                  <div className="space-y-1.5">
                    {results.cases.map((c) => (
                      <Link
                        key={c.id}
                        href={`/cases/${c.id}`}
                        onClick={onClose}
                        className="flex items-center justify-between p-2.5 rounded-xl bg-surface border border-line hover:border-line-strong hover:bg-canvas transition-all"
                      >
                        <div>
                          <p className="text-sm font-semibold text-fg">{c.title}</p>
                          <p className="text-xs text-fg-muted">{c.issue_type}</p>
                        </div>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                          c.urgency === "critical" ? "bg-danger-subtle text-danger" :
                          c.urgency === "high" ? "bg-warning-subtle text-warning" :
                          "bg-brand-subtle text-brand"
                        }`}>
                          {c.urgency.toUpperCase()}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Documents */}
              {results.documents.length > 0 && (
                <div>
                  <h4 className="text-[11px] font-bold text-fg-muted uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5" /> Uploaded Documents ({results.documents.length})
                  </h4>
                  <div className="space-y-1.5">
                    {results.documents.map((d) => (
                      <Link
                        key={d.id}
                        href={`/analyze?id=${d.id}`}
                        onClick={onClose}
                        className="flex items-center justify-between p-2.5 rounded-xl bg-surface border border-line hover:border-line-strong hover:bg-canvas transition-all"
                      >
                        <p className="text-sm font-medium text-fg">{d.name}</p>
                        <span className="text-[10px] text-fg-muted font-mono">{d.status}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Evidence */}
              {results.evidence.length > 0 && (
                <div>
                  <h4 className="text-[11px] font-bold text-fg-muted uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5" /> Evidence Records ({results.evidence.length})
                  </h4>
                  <div className="space-y-1.5">
                    {results.evidence.map((e) => (
                      <Link
                        key={e.id}
                        href={`/cases/${e.case_id}?tab=evidence`}
                        onClick={onClose}
                        className="flex items-center justify-between p-2.5 rounded-xl bg-surface border border-line hover:border-line-strong hover:bg-canvas transition-all"
                      >
                        <p className="text-sm font-medium text-fg">{e.name}</p>
                        <span className="text-[10px] bg-subtle text-fg-muted px-2 py-0.5 rounded">{e.evidence_type}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Drafts */}
              {results.drafts.length > 0 && (
                <div>
                  <h4 className="text-[11px] font-bold text-fg-muted uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <FileCheck className="w-3.5 h-3.5" /> Generated Drafts ({results.drafts.length})
                  </h4>
                  <div className="space-y-1.5">
                    {results.drafts.map((dr) => (
                      <div
                        key={dr.id}
                        className="flex items-center justify-between p-2.5 rounded-xl bg-surface border border-line"
                      >
                        <p className="text-sm font-medium text-fg">{dr.title}</p>
                        <span className="text-[10px] text-fg-muted">{dr.doc_type}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {results.cases.length === 0 &&
               results.documents.length === 0 &&
               results.evidence.length === 0 &&
               results.drafts.length === 0 && (
                <div className="text-center py-8 text-fg-muted text-xs">
                  No records found matching &quot;{query}&quot;.
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
