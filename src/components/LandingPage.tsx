import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  FileText,
  FileUp,
  Layers,
  Loader2,
  Sparkles,
  Upload,
} from 'lucide-react';
import type { ResumeData, TemplateId } from '../types/portfolio';
import { SAMPLE_RESUME } from '../types/portfolio';
import { ProjectLinksModal } from './ProjectLinksModal';

interface LandingPageProps {
  onParsedResume: (resume: ResumeData, templateId?: TemplateId) => void;
  onOpenStudio: (templateId?: TemplateId) => void;
  onNavigate: (path: string) => void;
  hasDraft: boolean;
}

const PARSE_STEPS = [
  'Reading document structure',
  'Extracting projects, roles & skills',
  'Crafting interactive portfolio layout',
];

export const LandingPage: React.FC<LandingPageProps> = ({
  onParsedResume,
  onOpenStudio,
  onNavigate,
  hasDraft,
}) => {
  const [inputMode, setInputMode] = useState<'pdf' | 'text'>('pdf');
  const [pastedText, setPastedText] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [parseStepIdx, setParseStepIdx] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [pendingResume, setPendingResume] = useState<ResumeData | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const finishParsing = (parsed: ResumeData) => {
    if (parsed.projects && parsed.projects.length > 0) {
      setPendingResume(parsed);
    } else {
      onParsedResume(parsed);
    }
  };

  const runParseSteps = () => {
    setParseStepIdx(0);
    const t1 = window.setTimeout(() => setParseStepIdx(1), 900);
    const t2 = window.setTimeout(() => setParseStepIdx(2), 2100);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  };

  const readJsonResponse = async (res: Response): Promise<Record<string, unknown>> => {
    const raw = await res.text();
    const trimmed = raw.trim();
    if (!trimmed.startsWith('{') && !trimmed.startsWith('[')) {
      throw new Error(
        'The server is temporarily warming up or unreachable. Please wait 2 seconds and try again.'
      );
    }
    try {
      return JSON.parse(trimmed) as Record<string, unknown>;
    } catch {
      throw new Error('Received an unreadable response from the server. Please try again.');
    }
  };

  const handleFileUpload = async (file: File) => {
    setErrorMessage(null);
    if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
      setErrorMessage('Please upload a PDF file (.pdf), or switch to Paste Text.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage('File is larger than 5 MB. Please upload a smaller PDF.');
      return;
    }

    setIsParsing(true);
    const clearTimers = runParseSteps();
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/parse-resume', {
        method: 'POST',
        body: formData,
      });
      const data = await readJsonResponse(res);
      if (!res.ok) {
        throw new Error(String(data.error || 'Could not parse your PDF resume.'));
      }
      finishParsing(data.resume as ResumeData);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Something went wrong while parsing.');
    } finally {
      clearTimers();
      setIsParsing(false);
    }
  };

  const handleTextParse = async () => {
    setErrorMessage(null);
    if (pastedText.trim().length < 25) {
      setErrorMessage('Please paste your resume text (at least a few lines) before generating.');
      return;
    }

    setIsParsing(true);
    const clearTimers = runParseSteps();
    try {
      const res = await fetch('/api/parse-resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: pastedText.trim() }),
      });
      const data = await readJsonResponse(res);
      if (!res.ok) {
        throw new Error(String(data.error || 'Could not parse your resume text.'));
      }
      finishParsing(data.resume as ResumeData);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Something went wrong while parsing.');
    } finally {
      clearTimers();
      setIsParsing(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) {
      void handleFileUpload(dropped);
    }
  };

  const templates: Array<{
    id: TemplateId;
    name: string;
    mood: string;
    description: string;
    previewBg: string;
    previewInk: string;
    previewAccent: string;
  }> = [
    {
      id: 'editorial',
      name: 'Atelier Editorial',
      mood: 'Monograph · Serif & Sticky Rail',
      description:
        'Asymmetric magazine layout with sticky bio index, expressive Fraunces display headlines, and expandable project essays.',
      previewBg: '#FAFAFA',
      previewInk: '#111113',
      previewAccent: '#2563EB',
    },
    {
      id: 'bento',
      name: 'Interactive Bento Studio',
      mood: 'Spatial Grid · Spotlight Glow',
      description:
        'Modular bento canvas with cursor-tracking radial borders, interactive skills cloud, and a floating glass navigation dock.',
      previewBg: '#F8FAFC',
      previewInk: '#0F172A',
      previewAccent: '#0F766E',
    },
    {
      id: 'noir',
      name: 'Kinetic Noir',
      mood: 'Dark Studio · Tabbed Trajectory',
      description:
        'High-contrast architectural canvas with crisp 1px hairlines, interactive company experience tabs, and staggered project cards.',
      previewBg: '#090D16',
      previewInk: '#F8FAFC',
      previewAccent: '#BEF264',
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#111315]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-[#F8F9FA]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-4">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="font-editorial text-xl font-semibold tracking-tight text-slate-950 whitespace-nowrap shrink-0"
          >
            FolioCraft
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#upload" className="hover:text-slate-950 transition-colors whitespace-nowrap shrink-0">
              Upload
            </a>
            <a href="#templates" className="hover:text-slate-950 transition-colors whitespace-nowrap shrink-0">
              Templates
            </a>
            <a
              href="/u/elena-vance"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/u/elena-vance');
              }}
              className="hover:text-slate-950 transition-colors whitespace-nowrap shrink-0"
            >
              Live Showcase
            </a>
          </nav>

          <button
            type="button"
            onClick={() => onOpenStudio()}
            className="rounded-lg bg-slate-950 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {hasDraft ? 'Resume Studio' : 'Open Studio'}
          </button>
        </div>
      </header>

      {/* Split Hero & Instant Upload Canvas */}
      <section id="upload" className="mx-auto max-w-6xl px-6 pt-12 pb-16 md:pt-16 md:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Narrative Column */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="lg:col-span-6 flex flex-col justify-between gap-8"
          >
            <div>
              <p className="text-xs font-medium text-blue-600 mb-4">
                Free Hosting · No Login Required · Instant HTML Export
              </p>
              <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[54px] font-medium tracking-tight leading-[1.06] text-slate-950">
                Turn a static PDF resume into a creative, interactive portfolio.
              </h1>
              <p className="mt-5 text-base text-slate-600 leading-relaxed max-w-xl">
                Upload your resume or paste your text. AI extracts your story into a hand-crafted
                portfolio with interactive skill filters, project drawers, and a command palette—then
                publishes a live link in seconds.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onParsedResume(SAMPLE_RESUME)}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 cursor-pointer whitespace-nowrap shrink-0"
                >
                  Try Sample Resume
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/u/elena-vance')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:border-slate-400 cursor-pointer whitespace-nowrap shrink-0"
                >
                  Inspect Live Demo
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Quiet Unboxed Key Proof Row */}
            <div className="grid grid-cols-3 gap-6 pt-8 border-t border-slate-200">
              <div>
                <p className="font-mono-meta text-lg font-semibold text-slate-950">30 sec</p>
                <p className="text-xs text-slate-500 mt-0.5">PDF to live site</p>
              </div>
              <div>
                <p className="font-mono-meta text-lg font-semibold text-slate-950">3 themes</p>
                <p className="text-xs text-slate-500 mt-0.5">Creative interactive layouts</p>
              </div>
              <div>
                <p className="font-mono-meta text-lg font-semibold text-slate-950">$0</p>
                <p className="text-xs text-slate-500 mt-0.5">Hosted link + HTML export</p>
              </div>
            </div>
          </motion.div>

          {/* Right Interactive Upload Card */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.06 }}
            className="lg:col-span-6 flex"
          >
            <div className="w-full rounded-2xl border border-slate-200 bg-white p-6 md:p-8 flex flex-col justify-between shadow-xs">
              <div>
                {/* Segmented Input Mode Switch */}
                <div className="flex items-center justify-between gap-4 mb-6">
                  <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1">
                    <button
                      type="button"
                      onClick={() => {
                        setInputMode('pdf');
                        setErrorMessage(null);
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        inputMode === 'pdf'
                          ? 'bg-white text-slate-950 shadow-xs'
                          : 'text-slate-600 hover:text-slate-950'
                      }`}
                    >
                      <FileUp className="h-3.5 w-3.5" />
                      Upload PDF
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setInputMode('text');
                        setErrorMessage(null);
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        inputMode === 'text'
                          ? 'bg-white text-slate-950 shadow-xs'
                          : 'text-slate-600 hover:text-slate-950'
                      }`}
                    >
                      <FileText className="h-3.5 w-3.5" />
                      Paste Text
                    </button>
                  </div>

                  <span className="font-mono-meta text-xs text-slate-400">Max 5 MB</span>
                </div>

                {isParsing ? (
                  <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50 px-6 py-16 text-center">
                    <Loader2 className="h-7 w-7 animate-spin text-blue-600 mb-4" />
                    <p className="text-sm font-semibold text-slate-900">
                      {PARSE_STEPS[parseStepIdx]}
                    </p>
                    <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
                      {PARSE_STEPS.map((step, idx) => (
                        <span
                          key={step}
                          className={idx <= parseStepIdx ? 'text-blue-600 font-medium' : 'text-slate-400'}
                        >
                          {idx + 1}. {idx === 0 ? 'Read' : idx === 1 ? 'Extract' : 'Craft'}
                          {idx < 2 ? ' ·' : ''}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : inputMode === 'pdf' ? (
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-14 text-center transition-colors cursor-pointer ${
                      isDragging
                        ? 'border-blue-500 bg-blue-50/60'
                        : 'border-slate-300 bg-slate-50/70 hover:border-slate-400 hover:bg-slate-50'
                    }`}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="application/pdf,.pdf"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) void handleFileUpload(file);
                        e.target.value = '';
                      }}
                    />
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-700 mb-4">
                      <Upload className="h-5 w-5" />
                    </div>
                    <p className="text-sm font-semibold text-slate-900">
                      Drop your resume PDF here, or click to browse
                    </p>
                    <p className="mt-1.5 text-xs text-slate-500 max-w-xs">
                      Handles single-column and multi-column resumes natively via server-side Gemini AI.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <textarea
                      value={pastedText}
                      onChange={(e) => setPastedText(e.target.value)}
                      rows={8}
                      placeholder="Paste your full resume text here (experience, projects, education, skills, links)..."
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/60 p-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none resize-none"
                    />
                    <button
                      type="button"
                      onClick={() => void handleTextParse()}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 cursor-pointer"
                    >
                      <Sparkles className="h-4 w-4" />
                      Generate Creative Portfolio
                    </button>
                  </div>
                )}

                {errorMessage && (
                  <div
                    role="alert"
                    className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800 space-y-2"
                  >
                    <p className="font-medium leading-relaxed">{errorMessage}</p>
                    <button
                      type="button"
                      onClick={() => onOpenStudio()}
                      className="inline-flex items-center gap-1 font-semibold text-red-900 underline underline-offset-2 hover:text-red-950 cursor-pointer"
                    >
                      Open Studio &amp; edit manually instead
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  </div>
                )}
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-4 text-xs text-slate-500">
                <span>Your draft stays private until you click Publish.</span>
                <button
                  type="button"
                  onClick={() => onParsedResume(SAMPLE_RESUME)}
                  className="font-semibold text-slate-900 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Load sample →
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Creative Portfolio Templates Showcase */}
      <section id="templates" className="border-t border-slate-200 bg-white py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-xs font-medium text-blue-600 mb-2">Interactive Portfolio Craft</p>
              <h2 className="font-editorial text-3xl md:text-4xl font-medium tracking-tight text-slate-950">
                Three creative directions, built to stand out.
              </h2>
            </div>
            <p className="text-sm text-slate-600 max-w-md">
              Every template ships with interactive skill cross-filtering, expandable project drawers,
              a keyboard command palette, and standalone HTML export.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {templates.map((tpl) => (
              <div
                key={tpl.id}
                className="group rounded-2xl border border-slate-200 bg-[#F8F9FA] p-6 flex flex-col justify-between gap-6 transition-colors hover:border-slate-300"
              >
                <div>
                  {/* Stylized Architectural Wireframe Miniature */}
                  <div
                    className="mb-6 rounded-xl p-4 h-40 flex flex-col justify-between overflow-hidden"
                    style={{
                      backgroundColor: tpl.previewBg,
                      color: tpl.previewInk,
                      border: '1px solid rgba(15, 23, 42, 0.08)',
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-editorial text-sm font-medium">{tpl.name}</span>
                      <span
                        className="h-2.5 w-8 rounded-sm"
                        style={{ backgroundColor: tpl.previewAccent }}
                      />
                    </div>
                    {tpl.id === 'editorial' && (
                      <div className="grid grid-cols-12 gap-3 pt-3">
                        <div className="col-span-4 space-y-1.5">
                          <div className="h-6 w-6 rounded-md bg-current opacity-15" />
                          <div className="h-2 w-full rounded bg-current opacity-20" />
                          <div className="h-1.5 w-3/4 rounded bg-current opacity-10" />
                        </div>
                        <div className="col-span-8 space-y-2 border-t border-current/15 pt-2">
                          <div className="h-2.5 w-5/6 rounded bg-current opacity-25" />
                          <div className="h-2 w-full rounded bg-current opacity-12" />
                          <div className="h-2 w-2/3 rounded bg-current opacity-12" />
                        </div>
                      </div>
                    )}
                    {tpl.id === 'bento' && (
                      <div className="grid grid-cols-12 gap-2 pt-3">
                        <div className="col-span-8 h-14 rounded-lg bg-current opacity-10" />
                        <div className="col-span-4 h-14 rounded-lg bg-current opacity-15" />
                        <div className="col-span-5 h-8 rounded-lg bg-current opacity-12" />
                        <div className="col-span-7 h-8 rounded-lg bg-current opacity-8" />
                      </div>
                    )}
                    {tpl.id === 'noir' && (
                      <div className="space-y-2.5 pt-3">
                        <div className="h-3.5 w-3/4 rounded bg-current opacity-80" />
                        <div className="grid grid-cols-2 gap-2 pt-1">
                          <div className="h-12 rounded-lg border border-current/20 bg-current/5" />
                          <div className="h-12 rounded-lg border border-current/20 bg-current/5 translate-y-1.5" />
                        </div>
                      </div>
                    )}
                  </div>

                  <p className="text-xs text-slate-500 mb-1.5">{tpl.mood}</p>
                  <h3 className="text-lg font-bold tracking-tight text-slate-950">{tpl.name}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{tpl.description}</p>
                </div>

                <button
                  type="button"
                  onClick={() => onParsedResume(SAMPLE_RESUME, tpl.id)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-950 hover:text-blue-600 transition-colors cursor-pointer w-fit"
                >
                  <Layers className="h-3.5 w-3.5" />
                  Preview in Studio
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-slate-200 bg-[#F8F9FA] py-8">
        <div className="mx-auto max-w-6xl px-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <span className="font-editorial text-sm font-medium text-slate-900">FolioCraft</span>
          <div className="flex flex-wrap items-center gap-2">
            <span>Built by Nishitha</span>
            <span aria-hidden="true">·</span>
            <a
              href="mailto:nishithajadagala007@gmail.com"
              className="font-medium text-slate-800 hover:text-blue-600 hover:underline underline-offset-2"
            >
              Contact me
            </a>
          </div>
        </div>
      </footer>

      <ProjectLinksModal
        open={pendingResume !== null}
        resume={pendingResume}
        onSkip={() => {
          if (pendingResume) {
            const original = pendingResume;
            setPendingResume(null);
            onParsedResume(original);
          }
        }}
        onSave={(updatedResume) => {
          setPendingResume(null);
          onParsedResume(updatedResume);
        }}
      />
    </div>
  );
};
