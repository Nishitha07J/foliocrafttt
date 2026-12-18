import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowUpRight,
  ChevronDown,
  Code2,
  Command,
  ExternalLink,
  Mail,
  MapPin,
  Moon,
  Sun,
  X,
} from 'lucide-react';
import type { TemplateProps } from './AtelierEditorial';
import { isGitHubUrl, matchesSkill } from './AtelierEditorial';
import { sanitizeUrl } from '../../types/portfolio';

function handleSpotlightMove(e: React.MouseEvent<HTMLElement>) {
  const rect = e.currentTarget.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  e.currentTarget.style.setProperty('--mouse-x', `${x}px`);
  e.currentTarget.style.setProperty('--mouse-y', `${y}px`);
}

export const BentoStudio: React.FC<TemplateProps> = ({
  resume,
  tokens,
  isDark,
  activeSkill,
  onSelectSkill,
  onSelectProject,
  onCopyEmail,
  onOpenCommand,
  onToggleMode,
  containerIdPrefix = 'pf',
}) => {
  const [imgError, setImgError] = useState(false);
  const [expandedExpId, setExpandedExpId] = useState<string>(resume.experience[0]?.id || '');

  const avatarSrc = sanitizeUrl(resume.basics.avatarUrl);
  const links = [
    { label: 'GitHub', url: sanitizeUrl(resume.basics.links.github) },
    { label: 'LinkedIn', url: sanitizeUrl(resume.basics.links.linkedin) },
    { label: 'Website', url: sanitizeUrl(resume.basics.links.website) },
    { label: 'X', url: sanitizeUrl(resume.basics.links.twitter) },
  ].filter((l) => Boolean(l.url));

  const filteredProjects = resume.projects.filter((p) =>
    matchesSkill(activeSkill, [p.name, p.tagline, p.description, ...p.techStack])
  );
  const filteredExperience = resume.experience.filter((e) =>
    matchesSkill(activeSkill, [e.company, e.role, ...e.highlights])
  );
  const totalSkills = resume.skills.reduce((acc, g) => acc + g.items.length, 0);

  const cardStyle: React.CSSProperties = {
    backgroundColor: tokens.surface,
    border: `1px solid ${tokens.border}`,
    ['--spotlight-color' as string]: tokens.spotlight,
  };

  return (
    <div
      className="min-h-full pb-24 transition-colors duration-200"
      style={{ backgroundColor: tokens.bg, color: tokens.text }}
    >
      <div className="mx-auto max-w-6xl px-5 py-10 md:px-8 md:py-12">
        {/* Active Skill Filter Notice */}
        {activeSkill && (
          <div
            className="mb-5 flex items-center justify-between gap-4 rounded-2xl px-5 py-3 text-xs"
            style={{
              backgroundColor: tokens.surface,
              border: `1px solid ${tokens.accent}`,
            }}
          >
            <span>
              Highlighting work matching <strong style={{ color: tokens.accent }}>{activeSkill}</strong>
            </span>
            <button
              type="button"
              onClick={() => onSelectSkill(null)}
              className="inline-flex items-center gap-1 font-semibold hover:underline cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              Reset filter
            </button>
          </div>
        )}

        {/* Row 1: Asymmetric Bento Hero */}
        <section
          id={`${containerIdPrefix}-about`}
          className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch"
        >
          {/* Main Identity Bento Tile */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            onMouseMove={handleSpotlightMove}
            className="spotlight-card md:col-span-8 rounded-2xl p-7 md:p-9 flex flex-col justify-between gap-6"
            style={cardStyle}
          >
            <div>
              <p className="text-xs font-medium mb-3" style={{ color: tokens.accent }}>
                {resume.basics.availabilityBadge || 'Portfolio'}
              </p>
              <h1 className="text-3xl md:text-5xl font-bold tracking-tight leading-[1.08]">
                {resume.basics.fullName}
              </h1>
              <p className="mt-2.5 text-base md:text-lg font-medium" style={{ color: tokens.muted }}>
                {resume.basics.headline}
              </p>
              <p className="mt-4 text-sm md:text-[15px] leading-relaxed max-w-2xl" style={{ color: tokens.muted }}>
                {resume.basics.summary}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              {resume.basics.email && (
                <button
                  type="button"
                  onClick={onCopyEmail}
                  className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer whitespace-nowrap shrink-0"
                  style={{ backgroundColor: tokens.accent, color: tokens.accentText }}
                >
                  <Mail className="h-3.5 w-3.5" />
                  Copy Email
                </button>
              )}
              {links.map((link) => (
                <a
                  key={link.label}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-xl px-3.5 py-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0"
                  style={{
                    backgroundColor: tokens.surfaceMuted,
                    color: tokens.text,
                    border: `1px solid ${tokens.border}`,
                  }}
                >
                  {link.label}
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              ))}
            </div>
          </motion.div>

          {/* Right Portrait & Quick Metrics Tile */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.05 }}
            onMouseMove={handleSpotlightMove}
            className="spotlight-card md:col-span-4 rounded-2xl p-6 flex flex-col justify-between gap-6"
            style={cardStyle}
          >
            {avatarSrc && !imgError ? (
              <div
                className="overflow-hidden rounded-xl aspect-[4/3] w-full"
                style={{ backgroundColor: tokens.surfaceMuted }}
              >
                <img
                  src={avatarSrc}
                  alt={resume.basics.fullName}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="h-full w-full object-cover"
                />
              </div>
            ) : (
              <div
                className="flex aspect-[4/3] w-full items-center justify-center rounded-xl font-editorial text-5xl font-medium"
                style={{ backgroundColor: tokens.surfaceMuted, color: tokens.text }}
              >
                {resume.basics.fullName
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((s) => s[0])
                  .join('')
                  .toUpperCase()}
              </div>
            )}

            <div className="space-y-4">
              {resume.basics.location && (
                <div className="flex items-center gap-2 text-xs font-medium" style={{ color: tokens.muted }}>
                  <MapPin className="h-3.5 w-3.5 shrink-0" style={{ color: tokens.accent }} />
                  <span>{resume.basics.location}</span>
                </div>
              )}

              <div
                className="grid grid-cols-3 gap-2 pt-3"
                style={{ borderTop: `1px solid ${tokens.border}` }}
              >
                <div>
                  <p className="font-mono-meta text-lg font-semibold">{resume.projects.length}</p>
                  <p className="text-[11px]" style={{ color: tokens.muted }}>
                    Projects
                  </p>
                </div>
                <div>
                  <p className="font-mono-meta text-lg font-semibold">{resume.experience.length}</p>
                  <p className="text-[11px]" style={{ color: tokens.muted }}>
                    Roles
                  </p>
                </div>
                <div>
                  <p className="font-mono-meta text-lg font-semibold">{totalSkills}</p>
                  <p className="text-[11px]" style={{ color: tokens.muted }}>
                    Skills
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </section>

        {/* Row 2: Featured Projects Bento Showcase */}
        {resume.projects.length > 0 && (
          <section id={`${containerIdPrefix}-work`} className="mt-4">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              {filteredProjects.length === 0 ? (
                <div
                  className="md:col-span-12 rounded-2xl p-8 text-sm"
                  style={cardStyle}
                >
                  No projects match “{activeSkill}”. Reset the filter to browse all {resume.projects.length} projects.
                </div>
              ) : (
                filteredProjects.map((project, idx) => {
                  const isWide = idx === 0 && filteredProjects.length > 1;
                  const colClass = isWide
                    ? 'md:col-span-7'
                    : filteredProjects.length === 1
                    ? 'md:col-span-12'
                    : idx === 1
                    ? 'md:col-span-5'
                    : 'md:col-span-6';
                  const coverSrc = sanitizeUrl(project.coverImage);
                  const liveUrl = sanitizeUrl(project.liveUrl);
                  const repoUrl = sanitizeUrl(project.repoUrl);

                  return (
                    <motion.article
                      key={project.id}
                      initial={{ opacity: 0, y: 12 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.28, delay: idx * 0.05 }}
                      onMouseMove={handleSpotlightMove}
                      onClick={() => onSelectProject(project)}
                      className={`spotlight-card ${colClass} group rounded-2xl p-6 md:p-7 flex flex-col justify-between gap-5 cursor-pointer transition-transform duration-200 hover:-translate-y-0.5`}
                      style={cardStyle}
                    >
                      <div>
                        {coverSrc && (
                          <div
                            className="mb-5 overflow-hidden rounded-xl aspect-[16/9]"
                            style={{ backgroundColor: tokens.surfaceMuted }}
                          >
                            <img
                              src={coverSrc}
                              alt={project.name}
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                            />
                          </div>
                        )}
                        <div className="flex items-start justify-between gap-3">
                          <h2 className="text-xl font-bold tracking-tight">{project.name}</h2>
                          <span
                            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            style={{ backgroundColor: tokens.surfaceMuted, color: tokens.accent }}
                          >
                            <ArrowUpRight className="h-4 w-4" />
                          </span>
                        </div>
                        <p className="mt-2 text-sm leading-relaxed" style={{ color: tokens.muted }}>
                          {project.tagline || project.description}
                        </p>
                      </div>

                      {(project.techStack.length > 0 || liveUrl || repoUrl) && (
                        <div
                          className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5 pt-4"
                          style={{ borderTop: `1px solid ${tokens.border}` }}
                        >
                          {project.techStack.length > 0 ? (
                            <div
                              className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono-meta text-xs"
                              style={{ color: tokens.muted }}
                            >
                              {project.techStack.map((tech, tIdx) => (
                                <React.Fragment key={tech}>
                                  {tIdx > 0 && <span aria-hidden="true">·</span>}
                                  <span>{tech}</span>
                                </React.Fragment>
                              ))}
                            </div>
                          ) : (
                            <span />
                          )}

                          {(liveUrl || repoUrl) && (
                            <div className="flex items-center gap-2">
                              {liveUrl && (
                                <a
                                  href={liveUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition-opacity hover:opacity-85 whitespace-nowrap shrink-0"
                                  style={{
                                    backgroundColor: tokens.accent,
                                    color: tokens.accentText,
                                  }}
                                >
                                  <ExternalLink className="h-3 w-3" />
                                  Live
                                </a>
                              )}
                              {repoUrl && (
                                <a
                                  href={repoUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition-opacity hover:opacity-85 whitespace-nowrap shrink-0"
                                  style={{
                                    backgroundColor: tokens.surfaceMuted,
                                    color: tokens.text,
                                    border: `1px solid ${tokens.border}`,
                                  }}
                                >
                                  <Code2 className="h-3 w-3" />
                                  {isGitHubUrl(repoUrl) ? 'GitHub' : 'Code'}
                                </a>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </motion.article>
                  );
                })
              )}
            </div>
          </section>
        )}

        {/* Row 3: Interactive Skills Cloud + Expandable Experience Accordion */}
        <section className="mt-4 grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
          {/* Interactive Skills Tile */}
          {resume.skills.length > 0 && (
            <div
              id={`${containerIdPrefix}-skills`}
              onMouseMove={handleSpotlightMove}
              className="spotlight-card md:col-span-5 rounded-2xl p-6 md:p-7"
              style={cardStyle}
            >
              <div className="mb-5">
                <h2 className="text-lg font-bold tracking-tight">Interactive Skills</h2>
                <p className="mt-1 text-xs" style={{ color: tokens.muted }}>
                  Click any skill to cross-filter projects & roles
                </p>
              </div>
              <div className="space-y-5">
                {resume.skills.map((group) => (
                  <div key={group.id}>
                    <p className="text-xs font-semibold mb-2" style={{ color: tokens.muted }}>
                      {group.category}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {group.items.map((skill) => {
                        const isSelected = activeSkill === skill;
                        return (
                          <button
                            key={skill}
                            type="button"
                            onClick={() => onSelectSkill(isSelected ? null : skill)}
                            className="rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
                            style={{
                              backgroundColor: isSelected ? tokens.accent : tokens.surfaceMuted,
                              color: isSelected ? tokens.accentText : tokens.text,
                              border: `1px solid ${isSelected ? tokens.accent : tokens.border}`,
                            }}
                          >
                            {skill}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Experience & Education Tile */}
          <div className="md:col-span-7 flex flex-col gap-4">
            {resume.experience.length > 0 && (
              <div
                id={`${containerIdPrefix}-experience`}
                onMouseMove={handleSpotlightMove}
                className="spotlight-card rounded-2xl p-6 md:p-7"
                style={cardStyle}
              >
                <h2 className="text-lg font-bold tracking-tight mb-4">Experience</h2>
                {filteredExperience.length === 0 ? (
                  <p className="text-sm" style={{ color: tokens.muted }}>
                    No roles explicitly mention “{activeSkill}”.
                  </p>
                ) : (
                  <div className="divide-y" style={{ borderColor: tokens.border }}>
                    {filteredExperience.map((exp) => {
                      const isOpen = expandedExpId === exp.id || filteredExperience.length === 1;
                      return (
                        <div key={exp.id} className="py-3.5 first:pt-0 last:pb-0" style={{ borderColor: tokens.border }}>
                          <button
                            type="button"
                            onClick={() => setExpandedExpId(isOpen ? '' : exp.id)}
                            className="w-full flex items-center justify-between gap-4 text-left cursor-pointer py-1"
                          >
                            <div>
                              <p className="text-sm font-semibold">{exp.role}</p>
                              <p className="text-xs mt-0.5" style={{ color: tokens.muted }}>
                                {exp.company} · <span className="font-mono-meta">{exp.startDate} — {exp.endDate}</span>
                              </p>
                            </div>
                            <ChevronDown
                              className={`h-4 w-4 shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                              style={{ color: tokens.muted }}
                            />
                          </button>
                          {isOpen && exp.highlights.length > 0 && (
                            <ul className="mt-3 space-y-2 text-xs md:text-sm leading-relaxed pl-1" style={{ color: tokens.muted }}>
                              {exp.highlights.map((item, hIdx) => (
                                <li key={hIdx} className="flex gap-2">
                                  <span style={{ color: tokens.accent }} aria-hidden="true">•</span>
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {resume.education.length > 0 && (
              <div
                id={`${containerIdPrefix}-education`}
                onMouseMove={handleSpotlightMove}
                className="spotlight-card rounded-2xl p-6"
                style={cardStyle}
              >
                <h2 className="text-base font-bold tracking-tight mb-3">Education</h2>
                <div className="space-y-3">
                  {resume.education.map((edu) => (
                    <div key={edu.id} className="flex items-baseline justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold">{edu.school}</p>
                        <p className="text-xs" style={{ color: tokens.muted }}>
                          {edu.degree}
                        </p>
                      </div>
                      <span className="font-mono-meta text-xs shrink-0" style={{ color: tokens.muted }}>
                        {edu.year}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Compact Floating Glassmorphic Bottom Dock */}
      <div className="sticky bottom-4 z-20 mx-auto w-fit px-4 no-print">
        <nav
          aria-label="Quick navigation dock"
          className="flex items-center gap-1 rounded-2xl px-2 py-1.5 shadow-lg backdrop-blur-md"
          style={{
            backgroundColor: isDark ? 'rgba(17, 24, 39, 0.84)' : 'rgba(255, 255, 255, 0.88)',
            border: `1px solid ${tokens.border}`,
          }}
        >
          {[
            { href: `#${containerIdPrefix}-about`, label: 'Overview' },
            { href: `#${containerIdPrefix}-work`, label: 'Work' },
            { href: `#${containerIdPrefix}-experience`, label: 'Experience' },
            { href: `#${containerIdPrefix}-skills`, label: 'Skills' },
          ].map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="rounded-xl px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0"
              style={{ color: tokens.text }}
            >
              {item.label}
            </a>
          ))}
          <span className="h-4 w-px mx-1" style={{ backgroundColor: tokens.border }} />
          <button
            type="button"
            onClick={onOpenCommand}
            aria-label="Open command menu"
            className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-mono-meta cursor-pointer whitespace-nowrap shrink-0"
            style={{ backgroundColor: tokens.surfaceMuted, color: tokens.text }}
          >
            <Command className="h-3.5 w-3.5" />
            K
          </button>
          {onToggleMode && (
            <button
              type="button"
              onClick={onToggleMode}
              aria-label="Toggle color mode"
              className="inline-flex items-center justify-center rounded-xl p-1.5 cursor-pointer shrink-0"
              style={{ color: tokens.muted }}
            >
              {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>
          )}
        </nav>
      </div>
    </div>
  );
};
