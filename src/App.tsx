import { useCallback, useEffect, useState } from 'react';
import { LandingPage } from './components/LandingPage';
import { StudioEditor } from './components/StudioEditor';
import { PublishModal } from './components/PublishModal';
import { PublicPortfolioView } from './components/PublicPortfolioView';
import {
  PortfolioStyleSchema,
  ResumeDataSchema,
  SAMPLE_RESUME,
  SAMPLE_STYLE,
  slugifyName,
} from './types/portfolio';
import type { PortfolioStyle, ResumeData, TemplateId } from './types/portfolio';
import { buildStandalonePortfolioHtml } from './utils/exportHtml';

const DRAFT_RESUME_KEY = 'foliocraft_draft_resume_v1';
const DRAFT_STYLE_KEY = 'foliocraft_draft_style_v1';

function loadDraftResume(): { resume: ResumeData; hasCustomDraft: boolean } {
  try {
    const raw = localStorage.getItem(DRAFT_RESUME_KEY);
    if (!raw) return { resume: SAMPLE_RESUME, hasCustomDraft: false };
    const parsed = ResumeDataSchema.safeParse(JSON.parse(raw));
    if (parsed.success) {
      return { resume: parsed.data, hasCustomDraft: true };
    }
  } catch {
    // Ignore storage read errors
  }
  return { resume: SAMPLE_RESUME, hasCustomDraft: false };
}

function loadDraftStyle(): PortfolioStyle {
  try {
    const raw = localStorage.getItem(DRAFT_STYLE_KEY);
    if (!raw) return SAMPLE_STYLE;
    const parsed = PortfolioStyleSchema.safeParse(JSON.parse(raw));
    if (parsed.success) return parsed.data;
  } catch {
    // Ignore storage read errors
  }
  return SAMPLE_STYLE;
}

export default function App() {
  const [pathname, setPathname] = useState<string>(() => window.location.pathname);
  const initialDraft = loadDraftResume();
  const [resume, setResume] = useState<ResumeData>(initialDraft.resume);
  const [hasDraft, setHasDraft] = useState<boolean>(initialDraft.hasCustomDraft);
  const [style, setStyle] = useState<PortfolioStyle>(loadDraftStyle);
  const [publishOpen, setPublishOpen] = useState(false);
  const [publishedSlug, setPublishedSlug] = useState<string | null>(null);
  // Secret edit tokens are held strictly in React memory (never localStorage)
  const [sessionTokens, setSessionTokens] = useState<Record<string, string>>({});

  const navigate = useCallback((nextPath: string) => {
    if (nextPath !== window.location.pathname) {
      window.history.pushState({}, '', nextPath);
    }
    setPathname(nextPath);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const onPop = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const handleChangeResume = (next: ResumeData) => {
    setResume(next);
    setHasDraft(true);
    try {
      localStorage.setItem(DRAFT_RESUME_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota errors
    }
  };

  const handleChangeStyle = (next: PortfolioStyle) => {
    setStyle(next);
    try {
      localStorage.setItem(DRAFT_STYLE_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota errors
    }
  };

  const handleParsedResume = (parsed: ResumeData, templateId?: TemplateId) => {
    handleChangeResume(parsed);
    if (templateId) {
      handleChangeStyle({
        ...style,
        templateId,
        colorMode: templateId === 'noir' ? 'dark' : style.colorMode,
      });
    }
    navigate('/studio');
  };

  const handleDownloadHtml = () => {
    const html = buildStandalonePortfolioHtml(resume, style);
    const filename = `${slugifyName(resume.basics.fullName) || 'portfolio'}.html`;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Route 1: Public Hosted Portfolio (/u/:slug)
  const publicMatch = pathname.match(/^\/u\/([a-zA-Z0-9_-]+)\/?$/);
  if (publicMatch) {
    return (
      <PublicPortfolioView
        slug={publicMatch[1].toLowerCase()}
        onNavigate={navigate}
      />
    );
  }

  // Route 2: Split-Screen Live Studio Editor (/studio)
  if (pathname === '/studio') {
    return (
      <>
        <StudioEditor
          resume={resume}
          style={style}
          publishedSlug={publishedSlug}
          onChangeResume={handleChangeResume}
          onChangeStyle={handleChangeStyle}
          onOpenPublish={() => setPublishOpen(true)}
          onDownloadHtml={handleDownloadHtml}
          onBackHome={() => navigate('/')}
          onViewLive={(slug) => navigate(`/u/${slug}`)}
        />
        <PublishModal
          open={publishOpen}
          resume={resume}
          style={style}
          initialSlug={publishedSlug}
          sessionTokens={sessionTokens}
          onClose={() => setPublishOpen(false)}
          onPublished={(slug, editToken) => {
            setPublishedSlug(slug);
            if (editToken) {
              setSessionTokens((prev) => ({ ...prev, [slug]: editToken }));
            }
          }}
          onViewLive={(slug) => navigate(`/u/${slug}`)}
        />
      </>
    );
  }

  // Route 3: Landing & Resume Upload Page (/)
  return (
    <LandingPage
      hasDraft={hasDraft}
      onParsedResume={handleParsedResume}
      onOpenStudio={(templateId) => {
        if (templateId) {
          handleChangeStyle({
            ...style,
            templateId,
            colorMode: templateId === 'noir' ? 'dark' : style.colorMode,
          });
        }
        navigate('/studio');
      }}
      onNavigate={navigate}
    />
  );
}
