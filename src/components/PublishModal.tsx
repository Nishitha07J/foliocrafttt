import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Globe,
  KeyRound,
  Loader2,
  X,
} from 'lucide-react';
import type { PortfolioStyle, ResumeData } from '../types/portfolio';
import { slugifyName } from '../types/portfolio';

interface PublishModalProps {
  open: boolean;
  resume: ResumeData;
  style: PortfolioStyle;
  initialSlug: string | null;
  sessionTokens: Record<string, string>;
  onClose: () => void;
  onPublished: (slug: string, editToken?: string) => void;
  onViewLive: (slug: string) => void;
}

export const PublishModal: React.FC<PublishModalProps> = ({
  open,
  resume,
  style,
  initialSlug,
  sessionTokens,
  onClose,
  onPublished,
  onViewLive,
}) => {
  const defaultSlug = initialSlug || slugifyName(resume.basics.fullName) || 'my-portfolio';
  const [slug, setSlug] = useState(defaultSlug);
  const [manualKey, setManualKey] = useState('');
  const [showKeyInput, setShowKeyInput] = useState(false);
  const [checking, setChecking] = useState(false);
  const [availability, setAvailability] = useState<{
    valid: boolean;
    available: boolean;
    reason?: string;
  } | null>(null);
  const [publishing, setPublishing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<{
    slug: string;
    created: boolean;
    editToken?: string;
  } | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);

  useEffect(() => {
    if (open) {
      setResult(null);
      setErrorMsg(null);
      setSlug(initialSlug || slugifyName(resume.basics.fullName) || 'my-portfolio');
    }
  }, [open, initialSlug, resume.basics.fullName]);

  useEffect(() => {
    if (!open || !slug.trim()) {
      setAvailability(null);
      return;
    }
    const clean = slug.trim().toLowerCase();
    const timer = window.setTimeout(async () => {
      setChecking(true);
      try {
        const res = await fetch(`/api/portfolios/${encodeURIComponent(clean)}/availability`);
        const data = await res.json();
        setAvailability(data);
      } catch {
        setAvailability(null);
      } finally {
        setChecking(false);
      }
    }, 260);
    return () => window.clearTimeout(timer);
  }, [slug, open]);

  if (!open) return null;

  const cleanSlug = slug.trim().toLowerCase();
  const hasSessionKey = Boolean(sessionTokens[cleanSlug]);
  const liveFullUrl = `${window.location.origin}/u/${result?.slug || cleanSlug}`;

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setPublishing(true);

    const tokenToSend = manualKey.trim() || sessionTokens[cleanSlug] || undefined;

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (tokenToSend) {
        headers.Authorization = `Bearer ${tokenToSend}`;
      }

      const res = await fetch('/api/portfolios', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          slug: cleanSlug,
          resume,
          style,
        }),
      });
      const rawText = await res.text();
      if (!rawText.trim().startsWith('{')) {
        throw new Error(
          'The backend API server is not running. Start the app with "npm run dev" (not plain "vite") and refresh.'
        );
      }
      const data = JSON.parse(rawText);
      if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
          setShowKeyInput(true);
        }
        throw new Error(data.error || 'Could not publish portfolio.');
      }

      setResult({
        slug: data.portfolio.slug,
        created: Boolean(data.created),
        editToken: data.editToken,
      });
      onPublished(data.portfolio.slug, data.editToken || tokenToSend);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Publishing failed.');
    } finally {
      setPublishing(false);
    }
  };

  const copyText = async (text: string, which: 'url' | 'key') => {
    try {
      await navigator.clipboard.writeText(text);
      if (which === 'url') {
        setCopiedUrl(true);
        window.setTimeout(() => setCopiedUrl(false), 1800);
      } else {
        setCopiedKey(true);
        window.setTimeout(() => setCopiedKey(false), 1800);
      }
    } catch {
      // Clipboard fallback ignored cleanly
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 md:p-7 shadow-2xl text-slate-900"
      >
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <p className="text-xs font-medium text-blue-600">Free Hosting · No Login Required</p>
            <h2 className="mt-1 font-editorial text-2xl font-medium tracking-tight text-slate-950">
              {result ? 'Your portfolio is live' : 'Publish your portfolio'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close publish modal"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {result ? (
          <div className="space-y-5">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
              <p className="text-xs font-semibold text-emerald-800 mb-2">Public Portfolio Link</p>
              <div className="flex items-center gap-2">
                <code className="flex-1 truncate rounded-lg bg-white border border-emerald-200 px-3 py-2 font-mono-meta text-xs text-slate-900">
                  {liveFullUrl}
                </code>
                <button
                  type="button"
                  onClick={() => void copyText(liveFullUrl, 'url')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-950 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer whitespace-nowrap shrink-0"
                >
                  {copiedUrl ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedUrl ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>

            {result.created && result.editToken && (
              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-900">
                  <KeyRound className="h-3.5 w-3.5" />
                  Save your Private Edit Key (shown once)
                </div>
                <p className="text-xs text-amber-800 leading-relaxed">
                  Since there is no login, this key proves you own <strong>/u/{result.slug}</strong>{' '}
                  if you come back later from another device to update it.
                </p>
                <div className="flex items-center gap-2 pt-1">
                  <code className="flex-1 truncate rounded-lg bg-white border border-amber-200 px-3 py-2 font-mono-meta text-xs text-slate-900">
                    {result.editToken}
                  </code>
                  <button
                    type="button"
                    onClick={() => void copyText(result.editToken!, 'key')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-3 py-2 text-xs font-semibold text-amber-950 hover:bg-amber-100 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {copiedKey ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedKey ? 'Saved' : 'Copy Key'}
                  </button>
                </div>
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Keep Editing
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onViewLive(result.slug);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Open Live Portfolio
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={(e) => void handlePublish(e)} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Claim your free portfolio URL
              </label>
              <div className="flex items-center rounded-xl border border-slate-300 bg-slate-50 focus-within:border-blue-500 focus-within:bg-white overflow-hidden">
                <span className="pl-3.5 pr-1 font-mono-meta text-xs text-slate-500 select-none whitespace-nowrap">
                  /u/
                </span>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) =>
                    setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))
                  }
                  placeholder="your-name"
                  required
                  className="w-full bg-transparent py-2.5 pr-3 font-mono-meta text-xs text-slate-950 outline-none"
                />
              </div>

              <div className="mt-2 min-h-[18px] text-xs">
                {checking ? (
                  <span className="text-slate-400">Checking handle availability...</span>
                ) : availability ? (
                  availability.available ? (
                    <span className="text-emerald-700 font-medium">
                      /u/{cleanSlug} is available to claim
                    </span>
                  ) : hasSessionKey ? (
                    <span className="text-blue-700 font-medium">
                      Session edit key ready — publishing will update /u/{cleanSlug}
                    </span>
                  ) : (
                    <span className="text-amber-700">{availability.reason}</span>
                  )
                ) : null}
              </div>
            </div>

            {(!availability?.available && !hasSessionKey) || showKeyInput ? (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Private Edit Key (only needed if updating an already claimed URL)
                </label>
                <input
                  type="password"
                  value={manualKey}
                  onChange={(e) => setManualKey(e.target.value)}
                  placeholder="fc_..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 font-mono-meta text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
                />
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowKeyInput(true)}
                className="text-xs text-slate-500 hover:text-slate-800 underline underline-offset-2 cursor-pointer"
              >
                Updating an existing handle with a Private Edit Key?
              </button>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
              >
                {errorMsg}
              </div>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={publishing || !cleanSlug || (availability !== null && !availability.valid)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
              >
                {publishing ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Globe className="h-3.5 w-3.5" />
                )}
                {publishing ? 'Publishing...' : hasSessionKey || manualKey ? 'Update Live Site' : 'Publish Free'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
