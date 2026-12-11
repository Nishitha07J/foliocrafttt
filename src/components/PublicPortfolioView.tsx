import React, { useEffect, useState } from 'react';
import { ArrowLeft, Check, Copy, Download, Eye, Loader2, Printer } from 'lucide-react';
import type { PortfolioStyle, PublishedPortfolioPublic } from '../types/portfolio';
import { PortfolioRenderer } from './portfolio/PortfolioRenderer';
import { buildStandalonePortfolioHtml } from '../utils/exportHtml';

interface PublicPortfolioViewProps {
  slug: string;
  onNavigate: (path: string) => void;
}

export const PublicPortfolioView: React.FC<PublicPortfolioViewProps> = ({
  slug,
  onNavigate,
}) => {
  const [loading, setLoading] = useState(true);
  const [portfolio, setPortfolio] = useState<PublishedPortfolioPublic | null>(null);
  const [styleOverride, setStyleOverride] = useState<PortfolioStyle | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setNotFound(false);

    async function load() {
      try {
        const res = await fetch(`/api/portfolios/${encodeURIComponent(slug)}`);
        if (!res.ok) {
          if (active) setNotFound(true);
          return;
        }
        const data = await res.json();
        if (!active) return;
        const pf = data.portfolio as PublishedPortfolioPublic;
        setPortfolio(pf);
        setStyleOverride(pf.style);
        document.title = `${pf.resume.basics.fullName} — ${pf.resume.basics.headline}`;

        // Increment view count softly in background
        fetch(`/api/portfolios/${encodeURIComponent(slug)}/view`, { method: 'POST' })
          .then((r) => r.json())
          .then((d) => {
            if (active && typeof d.views === 'number') {
              setPortfolio((prev) => (prev ? { ...prev, views: d.views } : prev));
            }
          })
          .catch(() => {});
      } catch {
        if (active) setNotFound(true);
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
      document.title = 'FolioCraft — Creative Resume-to-Portfolio Studio';
    };
  }, [slug]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      // Ignore clipboard error cleanly
    }
  };

  const handleDownload = () => {
    if (!portfolio) return;
    const html = buildStandalonePortfolioHtml(portfolio.resume, styleOverride || portfolio.style);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${portfolio.slug}-portfolio.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F9FA] text-slate-600">
        <div className="flex items-center gap-2.5 text-sm font-medium">
          <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
          Loading portfolio...
        </div>
      </div>
    );
  }

  if (notFound || !portfolio) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F8F9FA] px-6 text-center text-slate-900">
        <p className="font-mono-meta text-xs text-slate-500 mb-2">404 · Not Found</p>
        <h1 className="font-editorial text-3xl font-medium tracking-tight">
          No portfolio is published at /u/{slug}
        </h1>
        <p className="mt-3 text-sm text-slate-600 max-w-md">
          This handle is currently unclaimed. You can build and claim it for free in under 30 seconds.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-slate-950 px-5 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Create a Free Portfolio
        </button>
      </div>
    );
  }

  const activeStyle = styleOverride || portfolio.style;

  return (
    <div className="relative min-h-screen">
      <PortfolioRenderer
        resume={portfolio.resume}
        style={activeStyle}
        onToggleColorMode={() =>
          setStyleOverride((prev) => {
            const base = prev || portfolio.style;
            return { ...base, colorMode: base.colorMode === 'dark' ? 'light' : 'dark' };
          })
        }
      />

      {/* Compact Utility Bar (No Print) */}
      <div className="fixed bottom-4 right-4 z-40 flex items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white/92 px-2.5 py-1.5 text-xs text-slate-700 shadow-lg backdrop-blur-md no-print">
        <span className="hidden sm:inline-flex items-center gap-1 px-1.5 font-mono-meta text-[11px] text-slate-500">
          <Eye className="h-3 w-3" />
          {portfolio.views}
        </span>
        <button
          type="button"
          onClick={() => void handleCopyLink()}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 font-medium hover:bg-slate-100 cursor-pointer whitespace-nowrap"
        >
          {copiedLink ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
          {copiedLink ? 'Copied' : 'Share'}
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          title="Print or Save as PDF"
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 font-medium hover:bg-slate-100 cursor-pointer whitespace-nowrap"
        >
          <Printer className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">PDF</span>
        </button>
        <button
          type="button"
          onClick={handleDownload}
          title="Download standalone HTML"
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 font-medium hover:bg-slate-100 cursor-pointer whitespace-nowrap"
        >
          <Download className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">HTML</span>
        </button>
        <span className="h-4 w-px bg-slate-200" />
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="rounded-lg bg-slate-950 px-2.5 py-1 font-semibold text-white hover:bg-slate-800 cursor-pointer whitespace-nowrap"
        >
          Create yours
        </button>
      </div>
    </div>
  );
};
