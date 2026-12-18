import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  Check,
  Code2,
  Copy,
  ExternalLink,
  Moon,
  Printer,
  Search,
  Sun,
  X,
} from 'lucide-react';
import type { PortfolioStyle, ResumeData } from '../../types/portfolio';
import { CURATED_PALETTES, sanitizeUrl } from '../../types/portfolio';
import { AtelierEditorial } from './AtelierEditorial';
import { BentoStudio } from './BentoStudio';
import { KineticNoir } from './KineticNoir';

interface PortfolioRendererProps {
  resume: ResumeData;
  style: PortfolioStyle;
  onToggleColorMode?: () => void;
  contained?: boolean;
  containerIdPrefix?: string;
}

export const PortfolioRenderer: React.FC<PortfolioRendererProps> = ({
  resume,
  style,
  onToggleColorMode,
  contained = false,
  containerIdPrefix = 'pf',
}) => {
  const [activeSkill, setActiveSkill] = useState<string | null>(null);
  const [selectedProject, setSelectedProject] = useState<ResumeData['projects'][number] | null>(null);
  const [commandOpen, setCommandOpen] = useState(false);
  const [commandQuery, setCommandQuery] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const palette = CURATED_PALETTES[style.paletteId] || CURATED_PALETTES['slate-cobalt'];
  const isDark = style.colorMode === 'dark';
  const tokens = isDark ? palette.dark : palette.light;

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 2400);
  };

  const handleCopyEmail = async () => {
    if (!resume.basics.email) return;
    try {
      await navigator.clipboard.writeText(resume.basics.email);
      showToast(`Copied ${resume.basics.email}`);
    } catch {
      showToast(resume.basics.email);
    }
  };

  // Keyboard shortcuts: Cmd+K / Ctrl+K for command palette, Escape to close overlays
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        if (!contained) {
          e.preventDefault();
          setCommandOpen((open) => !open);
        }
      } else if (e.key === 'Escape') {
        setCommandOpen(false);
        setSelectedProject(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [contained]);

  // Top reading progress bar
  useEffect(() => {
    const updateProgress = () => {
      if (contained && scrollContainerRef.current) {
        const el = scrollContainerRef.current;
        const max = el.scrollHeight - el.clientHeight;
        setScrollProgress(max > 0 ? Math.min(100, (el.scrollTop / max) * 100) : 0);
      } else if (!contained) {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        setScrollProgress(max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0);
      }
    };

    const target = contained ? scrollContainerRef.current : window;
    target?.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();
    return () => target?.removeEventListener('scroll', updateProgress);
  }, [contained]);

  const jumpToSection = (sectionId: string) => {
    setCommandOpen(false);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const commandActions = [
    { label: 'Jump to Overview', group: 'Navigate', onRun: () => jumpToSection(`${containerIdPrefix}-about`) },
    { label: 'Jump to Selected Work', group: 'Navigate', onRun: () => jumpToSection(`${containerIdPrefix}-work`) },
    { label: 'Jump to Experience', group: 'Navigate', onRun: () => jumpToSection(`${containerIdPrefix}-experience`) },
    { label: 'Jump to Skills', group: 'Navigate', onRun: () => jumpToSection(`${containerIdPrefix}-skills`) },
    { label: 'Jump to Education', group: 'Navigate', onRun: () => jumpToSection(`${containerIdPrefix}-education`) },
    ...(resume.basics.email
      ? [{ label: `Copy Email (${resume.basics.email})`, group: 'Actions', onRun: () => { setCommandOpen(false); void handleCopyEmail(); } }]
      : []),
    ...(onToggleColorMode
      ? [{ label: `Switch to ${isDark ? 'Light' : 'Dark'} Mode`, group: 'Actions', onRun: () => { setCommandOpen(false); onToggleColorMode(); } }]
      : []),
    { label: 'Print / Save as PDF', group: 'Actions', onRun: () => { setCommandOpen(false); window.print(); } },
  ].filter((a) => a.label.toLowerCase().includes(commandQuery.trim().toLowerCase()));

  const sharedProps = {
    resume,
    tokens,
    isDark,
    activeSkill,
    onSelectSkill: setActiveSkill,
    onSelectProject: setSelectedProject,
    onCopyEmail: () => { void handleCopyEmail(); },
    onOpenCommand: () => setCommandOpen(true),
    onToggleMode: onToggleColorMode,
    containerIdPrefix,
  };

  return (
    <div
      className={contained ? 'relative h-full w-full overflow-hidden' : 'relative min-h-screen w-full'}
      style={{ backgroundColor: tokens.bg }}
    >
      <div
        ref={scrollContainerRef}
        className={contained ? 'h-full w-full overflow-y-auto' : 'w-full'}
      >
        {/* Top Reading Progress Hairline */}
        <div
          className={`${contained ? 'sticky' : 'fixed'} top-0 left-0 right-0 z-30 h-[2px] pointer-events-none no-print`}
          style={{ backgroundColor: 'transparent' }}
        >
          <div
            className="h-full transition-[width] duration-75"
            style={{ width: `${scrollProgress}%`, backgroundColor: tokens.accent }}
          />
        </div>

        {/* Render Selected Creative Template */}
        {style.templateId === 'editorial' && <AtelierEditorial {...sharedProps} />}
        {style.templateId === 'bento' && <BentoStudio {...sharedProps} />}
        {style.templateId === 'noir' && <KineticNoir {...sharedProps} />}
      </div>

      {/* Project Detail Slide-Over / Modal */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setSelectedProject(null)}
            className={`${contained ? 'absolute' : 'fixed'} inset-0 z-50 flex items-center justify-center p-4 md:p-6 bg-black/55 backdrop-blur-xs no-print`}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 8 }}
              transition={{ duration: 0.18 }}
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-w-2xl ${contained ? 'max-h-full' : 'max-h-[85vh]'} overflow-y-auto rounded-2xl p-6 md:p-8 shadow-2xl`}
              style={{
                backgroundColor: tokens.surface,
                color: tokens.text,
                border: `1px solid ${tokens.border}`,
              }}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-mono-meta text-xs" style={{ color: tokens.accent }}>
                    Project Details
                  </p>
                  <h3 className="mt-1 font-editorial text-2xl md:text-3xl font-medium tracking-tight">
                    {selectedProject.name}
                  </h3>
                  {selectedProject.tagline && (
                    <p className="mt-1 text-sm" style={{ color: tokens.muted }}>
                      {selectedProject.tagline}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  aria-label="Close project details"
                  className="rounded-lg p-2 transition-colors cursor-pointer shrink-0"
                  style={{ backgroundColor: tokens.surfaceMuted, color: tokens.text }}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {sanitizeUrl(selectedProject.coverImage) && (
                <div
                  className="mt-5 overflow-hidden rounded-xl aspect-[16/9]"
                  style={{ backgroundColor: tokens.surfaceMuted, border: `1px solid ${tokens.border}` }}
                >
                  <img
                    src={sanitizeUrl(selectedProject.coverImage)}
                    alt={selectedProject.name}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
              )}

              <p className="mt-5 text-sm md:text-[15px] leading-relaxed" style={{ color: tokens.muted }}>
                {selectedProject.description}
              </p>

              {selectedProject.techStack.length > 0 && (
                <div className="mt-6">
                  <p className="text-xs font-semibold mb-2.5" style={{ color: tokens.muted }}>
                    Technologies used (click to filter portfolio)
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedProject.techStack.map((tech) => (
                      <button
                        key={tech}
                        type="button"
                        onClick={() => {
                          setActiveSkill(tech);
                          setSelectedProject(null);
                        }}
                        className="rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer"
                        style={{
                          backgroundColor: tokens.surfaceMuted,
                          color: tokens.text,
                          border: `1px solid ${tokens.border}`,
                        }}
                      >
                        {tech}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div
                className="mt-7 pt-5 flex flex-wrap items-center gap-3"
                style={{ borderTop: `1px solid ${tokens.border}` }}
              >
                {sanitizeUrl(selectedProject.liveUrl) && (
                  <a
                    href={sanitizeUrl(selectedProject.liveUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0"
                    style={{ backgroundColor: tokens.accent, color: tokens.accentText }}
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Visit Live Project
                  </a>
                )}
                {sanitizeUrl(selectedProject.repoUrl) && (
                  <a
                    href={sanitizeUrl(selectedProject.repoUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0"
                    style={{
                      backgroundColor: tokens.surfaceMuted,
                      color: tokens.text,
                      border: `1px solid ${tokens.border}`,
                    }}
                  >
                    <Code2 className="h-3.5 w-3.5" />
                    View Source
                  </a>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Quick Command Palette (Cmd+K) */}
      <AnimatePresence>
        {commandOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            onClick={() => setCommandOpen(false)}
            className={`${contained ? 'absolute' : 'fixed'} inset-0 z-50 flex items-start justify-center pt-16 px-4 bg-black/50 backdrop-blur-xs no-print`}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: -8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: -6 }}
              transition={{ duration: 0.15 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md overflow-hidden rounded-2xl shadow-2xl"
              style={{
                backgroundColor: tokens.surface,
                color: tokens.text,
                border: `1px solid ${tokens.border}`,
              }}
            >
              <div
                className="flex items-center gap-3 px-4 py-3"
                style={{ borderBottom: `1px solid ${tokens.border}` }}
              >
                <Search className="h-4 w-4 shrink-0" style={{ color: tokens.muted }} />
                <input
                  type="text"
                  autoFocus
                  value={commandQuery}
                  onChange={(e) => setCommandQuery(e.target.value)}
                  placeholder="Type a command or jump to a section..."
                  className="w-full bg-transparent text-sm outline-none"
                  style={{ color: tokens.text }}
                />
                <button
                  type="button"
                  onClick={() => setCommandOpen(false)}
                  className="text-xs font-mono-meta px-1.5 py-0.5 rounded cursor-pointer"
                  style={{ backgroundColor: tokens.surfaceMuted, color: tokens.muted }}
                >
                  ESC
                </button>
              </div>
              <div className="max-h-72 overflow-y-auto p-2">
                {commandActions.length === 0 ? (
                  <p className="px-3 py-6 text-center text-xs" style={{ color: tokens.muted }}>
                    No matching commands.
                  </p>
                ) : (
                  commandActions.map((action) => (
                    <button
                      key={action.label}
                      type="button"
                      onClick={action.onRun}
                      className="w-full flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-medium transition-colors hover:opacity-90 cursor-pointer"
                      style={{ color: tokens.text }}
                    >
                      <span className="inline-flex items-center gap-2.5">
                        {action.label.includes('Copy') ? (
                          <Copy className="h-3.5 w-3.5" style={{ color: tokens.muted }} />
                        ) : action.label.includes('Print') ? (
                          <Printer className="h-3.5 w-3.5" style={{ color: tokens.muted }} />
                        ) : action.label.includes('Light') ? (
                          <Sun className="h-3.5 w-3.5" style={{ color: tokens.muted }} />
                        ) : action.label.includes('Dark') ? (
                          <Moon className="h-3.5 w-3.5" style={{ color: tokens.muted }} />
                        ) : (
                          <ArrowUpRight className="h-3.5 w-3.5" style={{ color: tokens.muted }} />
                        )}
                        {action.label}
                      </span>
                      <span className="text-[11px]" style={{ color: tokens.muted }}>
                        {action.group}
                      </span>
                    </button>
                  ))
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Subtle Copy / Feedback Toast */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.16 }}
            className={`${contained ? 'absolute' : 'fixed'} bottom-6 left-1/2 -translate-x-1/2 z-50 mx-auto w-fit flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-medium shadow-lg no-print`}
            style={{
              backgroundColor: tokens.text,
              color: tokens.bg,
            }}
          >
            <Check className="h-3.5 w-3.5" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
