"use client";

import { useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Scale,
  Upload,
  FileText,
  File,
  Image,
  X,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  ShieldCheck,
  Lock,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { documentsApi } from "@/lib/api";
import toast from "react-hot-toast";

// Section 15: Multi-stage progress indicators
const PROGRESS_STAGES = [
  { id: "upload", label: "Upload complete" },
  { id: "extracted", label: "Text extracted" },
  { id: "clauses", label: "Important clauses found" },
  { id: "understanding", label: "Understanding legal content" },
  { id: "explaining", label: "Preparing simple explanation" },
];

const ACCEPTED_TYPES = {
  "application/pdf": ".pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ".docx",
  "image/png": ".png",
  "image/jpeg": ".jpg,.jpeg",
};

export default function UploadPage() {
  const router = useRouter();
  const [dragOver, setDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [documentId, setDocumentId] = useState<string | null>(null);
  const [stageIndex, setStageIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!documentId) return;

    // Advance realistic stages every 800ms
    const stageTimer = setInterval(() => {
      setStageIndex((prev) => (prev < PROGRESS_STAGES.length - 1 ? prev + 1 : prev));
    }, 800);

    const pollInterval = setInterval(async () => {
      try {
        const res = await documentsApi.status(documentId);
        if (res.status === "ready") {
          clearInterval(pollInterval);
          clearInterval(stageTimer);
          setStageIndex(PROGRESS_STAGES.length);
          toast.success("Document analyzed successfully!");
          setTimeout(() => router.push(`/analyze/${documentId}`), 700);
        } else if (res.status === "error") {
          clearInterval(pollInterval);
          clearInterval(stageTimer);
          setError(res.error_message || "We couldn't read this document. Please check the file formatting.");
          setUploading(false);
        }
      } catch {
        // Continue polling
      }
    }, 1400);

    return () => {
      clearInterval(pollInterval);
      clearInterval(stageTimer);
    };
  }, [documentId, router]);

  const handleFile = useCallback((file: File) => {
    const maxSizeMB = 20;
    if (file.size > maxSizeMB * 1024 * 1024) {
      setError(`File size exceeds ${maxSizeMB}MB limit. Please upload a smaller document.`);
      return;
    }
    const validTypes = Object.keys(ACCEPTED_TYPES);
    const isValid = validTypes.some((t) => file.type === t) || file.name.endsWith(".docx");
    if (!isValid) {
      setError("Supported formats: PDF, DOCX, JPG, PNG. Please upload a standard legal document format.");
      return;
    }
    setError(null);
    setSelectedFile(file);
  }, []);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile],
  );

  const handleUpload = async () => {
    if (!selectedFile) return;
    setUploading(true);
    setStageIndex(0);
    setError(null);

    try {
      const res = await documentsApi.upload(selectedFile);
      setDocumentId(res.id);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "We couldn't process this document right now. Please try again.";
      setError(message);
      setUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas text-fg">
      {/* ─── TOP ACTION BAR ─── */}
      <div className="border-b border-line bg-surface">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Link
              href="/dashboard"
              className="p-1.5 rounded-lg border border-line text-fg-subtle hover:text-fg hover:bg-subtle transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <span className="text-xs font-semibold text-fg-muted">Back to Dashboard</span>
          </div>

          <div className="flex items-center gap-2 text-xs text-fg-subtle">
            <Lock className="w-3.5 h-3.5 text-success " />
            <span className="font-semibold text-success ">DPDP Encrypted</span>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="text-center mb-8">
          <span className="text-xs font-bold uppercase tracking-wider text-brand ">
            Document analysis
          </span>
          <h1 className="font-serif text-3xl font-medium text-fg mt-1">
            Understand your legal document
          </h1>
          <p className="text-xs sm:text-sm text-fg-muted mt-1.5">
            Instant plain-language breakdown of clauses, responsibilities, and areas worth reviewing.
          </p>
        </div>

        {/* ─── SECTION 14: DROPZONE WITH ANIMATED GRADIENT BORDER ─── */}
        {!uploading ? (
          <div className="space-y-6">
            <div
              className={` p-[1.5px] shadow-lg transition-all ${
                dragOver ? "scale-[1.01]" : ""
              }`}
            >
              <div
                className="p-8 sm:p-10 rounded-[1.25rem] bg-surface border border-line text-center cursor-pointer hover:bg-subtle/50 transition-colors"
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={onDrop}
                onClick={() => document.getElementById("file-upload-input")?.click()}
              >
                <input
                  id="file-upload-input"
                  type="file"
                  className="hidden"
                  accept=".pdf,.docx,.png,.jpg,.jpeg"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFile(file);
                  }}
                />

                {selectedFile ? (
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-14 h-14 rounded-2xl bg-brand-subtle text-brand flex items-center justify-center">
                      <FileText className="w-7 h-7" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-fg">{selectedFile.name}</h3>
                      <p className="text-xs text-fg-subtle mt-0.5">
                        {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB • Ready for analysis
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedFile(null);
                      }}
                      className="mt-1 text-xs text-danger hover:underline flex items-center gap-1 font-semibold"
                    >
                      <X className="w-3.5 h-3.5" /> Remove file
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-14 h-14 rounded-2xl text-brand flex items-center justify-center shadow-xs">
                      <Sparkles className="w-6 h-6 text-brand " />
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-fg">
                        Drop your legal document here
                      </h2>
                      <p className="text-xs text-fg-subtle mt-0.5">
                        or <span className="text-brand font-semibold underline">Choose a file</span> from your device
                      </p>
                    </div>

                    <div className="flex items-center gap-2 pt-1 text-[11px] font-mono text-fg-subtle">
                      <span className="px-2 py-0.5 rounded bg-subtle border border-line">PDF</span>
                      <span className="px-2 py-0.5 rounded bg-subtle border border-line">DOCX</span>
                      <span className="px-2 py-0.5 rounded bg-subtle border border-line">JPG</span>
                      <span className="px-2 py-0.5 rounded bg-subtle border border-line">PNG</span>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs text-success font-medium pt-2">
                      <Lock className="w-3.5 h-3.5" />
                      <span>Your document stays private</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-5 rounded-2xl bg-danger-subtle border border-danger-line text-xs text-fg space-y-2">
                <div className="flex items-center gap-2 font-serif font-medium text-sm text-danger">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>Something went wrong.</span>
                </div>
                <p className="text-xs text-fg-muted leading-relaxed">
                  We couldn&apos;t process this document. Your document has not been lost.
                </p>
                <div className="pt-2 flex items-center gap-3 border-t border-danger-line">
                  <button
                    onClick={() => {
                      setError(null);
                      if (selectedFile) handleUpload();
                    }}
                    className="font-semibold underline hover:text-fg cursor-pointer"
                  >
                    Try Again
                  </button>
                  <button
                    onClick={() => {
                      setError(null);
                      setSelectedFile(null);
                    }}
                    className="font-semibold underline hover:text-fg cursor-pointer"
                  >
                    Upload another file
                  </button>
                  <Link href="/easy-help" className="hover:underline text-fg-muted">
                    Contact support
                  </Link>
                </div>
              </div>
            )}

            {/* Analyze Button */}
            {selectedFile && !error && (
              <button
                onClick={handleUpload}
                className="w-full py-3.5 rounded-2xl bg-ink text-on-ink text-sm font-semibold hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Analyze Document</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}

            {/* Privacy Microcopy */}
            <div className="p-4 rounded-2xl border border-line bg-surface text-xs space-y-1">
              <div className="flex items-center gap-2 font-semibold text-fg">
                <ShieldCheck className="w-4 h-4 text-success " />
                <span>Private & Confidential</span>
              </div>
              <p className="text-[11px] text-fg-muted leading-relaxed">
                Your document is private to your account unless you choose to share it. We adhere strictly to the Digital Personal Data Protection (DPDP) Act 2023.
              </p>
            </div>
          </div>
        ) : (
          /* ─── SECTION 15: MULTI-STAGE ANIMATED PROGRESS ─── */
          <div className="bg-surface rounded-3xl border border-line p-6 sm:p-8 shadow-xl space-y-6">
            <div className="text-center space-y-1">
              <div className="w-12 h-12 rounded-2xl bg-ink text-on-ink flex items-center justify-center mx-auto shadow-sm">
                <Sparkles className="w-6 h-6 text-brand" />
              </div>
              <h2 className="font-serif text-xl font-medium text-fg mt-3">
                Reading your document
              </h2>
              <p className="text-xs text-fg-muted">
                Identifying important clauses & verifying legal references.
              </p>
            </div>

            <div className="space-y-2.5 max-w-md mx-auto pt-2">
              {PROGRESS_STAGES.map((stage, idx) => {
                const isDone = idx < stageIndex;
                const isCurrent = idx === stageIndex;
                const isPending = idx > stageIndex;

                return (
                  <div
                    key={stage.id}
                    className={`flex items-center gap-3 p-3 rounded-xl transition-all ${
                      isCurrent
                        ? "bg-brand-subtle border border-brand-line text-brand font-bold shadow-2xs"
                        : isDone
                        ? "text-success bg-success-subtle "
                        : "text-fg-subtle opacity-50"
                    }`}
                  >
                    <div className="w-5 h-5 flex items-center justify-center shrink-0">
                      {isDone && <CheckCircle2 className="w-4 h-4 text-success " />}
                      {isCurrent && <span className="w-2.5 h-2.5 rounded-full bg-brand animate-ping" />}
                      {isPending && <span className="w-2 h-2 rounded-full border border-line-strong" />}
                    </div>
                    <span className="text-xs">{stage.label}</span>
                  </div>
                );
              })}
            </div>

            <div className="pt-4 border-t border-line text-center text-[11px] text-fg-subtle">
              This usually completes in 3-8 seconds depending on document length.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
