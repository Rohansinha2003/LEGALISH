"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import {
  Languages,
  ArrowRight,
  ArrowLeftRight,
  Loader2,
  AlertTriangle,
  Copy,
  CheckCircle,
  Volume2,
  Shield,
  Sparkles,
  Download,
  RotateCcw,
  BookOpen,
} from "lucide-react";
import { translateV2Api } from "@/lib/api";
import { VoiceInputButton, ReadAloudButton } from "@/components/VoiceHelper";
import toast from "react-hot-toast";

const ALL_LANGUAGES = [
  { code: "en", name: "English", native: "English" },
  { code: "hi", name: "Hindi", native: "हिन्दी" },
  { code: "bn", name: "Bengali", native: "বাংলা" },
  { code: "mr", name: "Marathi", native: "मराठी" },
  { code: "ta", name: "Tamil", native: "தமிழ்" },
  { code: "te", name: "Telugu", native: "తెలుగు" },
  { code: "kn", name: "Kannada", native: "ಕನ್ನಡ" },
  { code: "ml", name: "Malayalam", native: "മലയാളം" },
  { code: "gu", name: "Gujarati", native: "ગુજરાતી" },
  { code: "pa", name: "Punjabi", native: "ਪੰਜਾਬੀ" },
  { code: "or", name: "Odia", native: "ଓଡ଼ିଆ" },
  { code: "ur", name: "Urdu", native: "اردو" },
  { code: "as", name: "Assamese", native: "অসমীয়া" },
];

type Mode = "legal" | "simple" | "very_simple";

function TranslateContent() {
  const [sourceLang, setSourceLang] = useState("en");
  const [targetLang, setTargetLang] = useState("hi");
  const [mode, setMode] = useState<Mode>("simple");
  const [inputText, setInputText] = useState("");
  const [outputText, setOutputText] = useState("");
  const [disclaimer, setDisclaimer] = useState("");
  const [preservedTerms, setPreservedTerms] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleSwap = () => {
    const temp = sourceLang;
    setSourceLang(targetLang);
    setTargetLang(temp);
    if (outputText) {
      setInputText(outputText);
      setOutputText("");
    }
  };

  const handleTranslate = async () => {
    if (!inputText.trim()) return;
    setLoading(true);
    setOutputText("");
    try {
      const res = await translateV2Api.translate(inputText, sourceLang, targetLang, mode);
      setOutputText(res.translated_text);
      setDisclaimer(res.safety_disclaimer);
      setPreservedTerms(res.preserved_terms || []);
    } catch (e: any) {
      toast.error(e.message || "Translation failed");
    } finally {
      setLoading(false);
    }
  };

  const copyOutput = () => {
    if (!outputText) return;
    navigator.clipboard.writeText(outputText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success("Copied translation to clipboard");
  };

  const downloadOutput = () => {
    if (!outputText) return;
    const blob = new Blob([outputText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `legalsaathi_translation_${targetLang}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success("Downloaded translation file");
  };

  const currentTargetLangObj = ALL_LANGUAGES.find((l) => l.code === targetLang) || ALL_LANGUAGES[1];
  const currentSourceLangObj = ALL_LANGUAGES.find((l) => l.code === sourceLang) || ALL_LANGUAGES[0];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-subtle border border-brand-line text-brand text-xs font-semibold">
          <Languages className="w-3.5 h-3.5 text-brand" />
          <span>11 Indian languages</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl font-medium text-fg tracking-tight">
          Translate legal documents
        </h1>
        <p className="text-sm text-fg-muted max-w-2xl leading-relaxed">
          Convert complex legal text into plain meaning in your regional language. Critical statutory sections, limitation dates, and rupee values are strictly preserved.
        </p>
      </div>

      {/* Language Quick Bar & Selectors */}
      <div className="bg-surface rounded-3xl p-6 border border-line shadow-sm space-y-6">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          {/* Source Lang */}
          <div className="flex-1">
            <label className="block text-xs font-semibold text-fg-subtle uppercase tracking-wider mb-2">
              Original Language
            </label>
            <select
              value={sourceLang}
              onChange={(e) => setSourceLang(e.target.value)}
              className="w-full p-3 rounded-2xl border border-line bg-surface/50 text-sm font-medium text-fg focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand transition-all"
            >
              {ALL_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.name} — {l.native}
                </option>
              ))}
            </select>
          </div>

          {/* Swap Button */}
          <div className="flex items-center justify-center pt-2 md:pt-6">
            <button
              type="button"
              onClick={handleSwap}
              aria-label="Swap languages"
              className="p-3 rounded-2xl border border-line bg-surface hover:bg-subtle hover:border-brand-line text-fg-muted hover:text-brand shadow-xs transition-all cursor-pointer group"
            >
              <ArrowLeftRight className="w-4 h-4 transition-transform group-hover:rotate-180" />
            </button>
          </div>

          {/* Target Lang */}
          <div className="flex-1">
            <label className="block text-xs font-semibold text-fg-subtle uppercase tracking-wider mb-2">
              Target Language
            </label>
            <select
              value={targetLang}
              onChange={(e) => setTargetLang(e.target.value)}
              className="w-full p-3 rounded-2xl border border-line bg-surface/50 text-sm font-medium text-fg focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand transition-all"
            >
              {ALL_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.name} — {l.native}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Quick Indian Language Pills */}
        <div className="pt-2 border-t border-line">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold text-fg-subtle uppercase tracking-wider">
              Quick Select Target Indian Language:
            </span>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            {ALL_LANGUAGES.filter((l) => l.code !== "en").map((lang) => {
              const isSelected = targetLang === lang.code;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => setTargetLang(lang.code)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                    isSelected
                      ? "bg-brand text-on-ink shadow-xs font-semibold"
                      : "bg-subtle text-fg-muted hover:bg-brand-subtle hover:text-brand hover:border-brand-line"
                  }`}
                >
                  <span className="font-sans mr-1">{lang.native}</span>
                  <span className="text-[10px] opacity-75">({lang.name})</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Mode Selector */}
        <div className="pt-2 border-t border-line flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span className="text-xs font-semibold text-fg-muted">Simplicity & Clarity Target:</span>
          <div className="flex rounded-2xl bg-subtle p-1 border border-line max-w-md">
            {[
              { id: "legal", label: "⚖ Formal Legal" },
              { id: "simple", label: "Simple meaning" },
              { id: "very_simple", label: "🌱 Layperson Easy" },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id as Mode)}
                className={`flex-1 py-1.5 px-3 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
                  mode === m.id
                    ? "bg-surface text-brand shadow-xs border border-line"
                    : "text-fg-muted hover:text-fg"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Dual Panel Workspace: Original vs Translation */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          {/* Original Box */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-line-strong" />
                <span className="text-xs font-bold text-fg uppercase tracking-wider">
                  Original ({currentSourceLangObj.name})
                </span>
              </div>
              <div className="flex items-center gap-2">
                {inputText && (
                  <button
                    onClick={() => setInputText("")}
                    className="text-[11px] text-fg-subtle hover:text-fg-muted cursor-pointer"
                  >
                    Clear
                  </button>
                )}
                <VoiceInputButton
                  onTranscript={(txt) => setInputText((prev) => (prev ? `${prev} ${txt}` : txt))}
                />
              </div>
            </div>

            <textarea
              rows={11}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Paste legal text, contract clauses, court orders, or notices here... (e.g. 'The tenant shall pay a non-refundable maintenance charge of Rs 3,500 on the first day each calendar month...')"
              className="w-full p-4 rounded-2xl border border-line bg-surface/40 text-sm text-fg focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand placeholder-fg-subtle leading-relaxed font-sans"
            />

            <button
              type="button"
              onClick={handleTranslate}
              disabled={loading || !inputText.trim()}
              className="w-full py-3.5 rounded-2xl bg-ink text-on-ink text-sm font-semibold transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Translating to {currentTargetLangObj.native} ({currentTargetLangObj.name})...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-on-solid" />
                  Translate & Clarify to {currentTargetLangObj.native}
                </>
              )}
            </button>
          </div>

          {/* Translation Box */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-brand animate-pulse" />
                <span className="text-xs font-bold text-brand uppercase tracking-wider">
                  Translation ({currentTargetLangObj.native} • {currentTargetLangObj.name})
                </span>
              </div>

              {outputText && (
                <div className="flex items-center gap-1.5">
                  <ReadAloudButton text={outputText} />
                  <button
                    onClick={copyOutput}
                    className="p-1.5 rounded-xl text-xs font-medium bg-subtle hover:bg-line text-fg-muted flex items-center gap-1 transition-colors cursor-pointer"
                    title="Copy to clipboard"
                  >
                    {copied ? <CheckCircle className="w-3.5 h-3.5 text-success" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? "Copied" : "Copy"}</span>
                  </button>
                  <button
                    onClick={downloadOutput}
                    className="p-1.5 rounded-xl text-xs font-medium bg-brand-subtle hover:bg-brand-subtle text-brand flex items-center gap-1 transition-colors cursor-pointer"
                    title="Download text file"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </button>
                </div>
              )}
            </div>

            <div className="w-full h-[278px] p-4 rounded-2xl border border-brand-line bg-brand-subtle text-sm text-fg overflow-y-auto leading-relaxed shadow-inner">
              {outputText ? (
                <div className="space-y-3">
                  <p className="whitespace-pre-wrap font-sans text-[14px] leading-relaxed text-fg">
                    {outputText}
                  </p>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center p-6 text-fg-subtle">
                  <BookOpen className="w-8 h-8 text-brand mb-2 stroke-[1.5]" />
                  <p className="text-xs font-medium text-fg-subtle">
                    Translation in &ldquo;{mode}&rdquo; mode will appear here.
                  </p>
                  <p className="text-[11px] text-fg-subtle mt-1">
                    Dates, numbers, and statutory names will be protected.
                  </p>
                </div>
              )}
            </div>

            {/* Preserved Entities Badge */}
            {preservedTerms.length > 0 ? (
              <div className="text-xs text-brand bg-brand-subtle p-3 rounded-2xl border border-brand-line flex items-start gap-2 shadow-xs">
                <Shield className="w-4 h-4 text-brand shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-brand">Statutory terms preserved: </span>
                  <span className="text-brand">{preservedTerms.join(", ")}</span>
                </div>
              </div>
            ) : (
              <div className="h-10" />
            )}
          </div>
        </div>

        {/* Translation Disclaimer */}
        <div className="p-4 rounded-2xl bg-warning-subtle border border-warning-line text-xs text-warning flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 text-warning shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            {disclaimer ||
              "Legal translations are adapted for clear comprehension and legal awareness. For formal submission to judicial forums or government registries, certified advocate copies are recommended where statutory rules require."}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function TranslatePage() {
  return (
    <Suspense
      fallback={
        <div className="p-12 text-center text-xs text-fg-subtle">
          <Loader2 className="w-6 h-6 animate-spin mx-auto text-brand mb-2" />
          Loading translation engine...
        </div>
      }
    >
      <TranslateContent />
    </Suspense>
  );
}
