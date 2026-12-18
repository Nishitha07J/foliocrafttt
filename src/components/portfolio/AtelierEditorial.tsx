import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Code2, Command, Copy, ExternalLink, Mail, MapPin, X } from 'lucide-react';
import type { PaletteConfig, ResumeData } from '../../types/portfolio';
import { sanitizeUrl } from '../../types/portfolio';

export function isGitHubUrl(url: string): boolean {
  try {
    const host = new URL(url).hostname.toLowerCase();
    return host === 'github.com' || host.endsWith('.github.com');
  } catch {
    return false;
  }
}

export interface TemplateProps {
  resume: ResumeData;
  tokens: PaletteConfig['light'];
  isDark: boolean;
  activeSkill: string | null;
  onSelectSkill: (skill: string | null) => void;
  onSelectProject: (project: ResumeData['projects'][number]) => void;
  onCopyEmail: () => void;
  onOpenCommand: () => void;
  onToggleMode?: () => void;
  containerIdPrefix?: string;
}

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('') || 'FC';
}

export function matchesSkill(
  activeSkill: string | null,
  texts: string[]
): boolean {
  if (!activeSkill) return true;
  const needle = activeSkill.toLowerCase();
  return texts.some((t) => t.toLowerCase().includes(needle));
}

export const AtelierEditorial: React.FC<TemplateProps> = ({
  resume,
  tokens,
  activeSkill,
  onSelectSkill,
  onSelectProject,
  onCopyEmail,
  onOpenCommand,
  containerIdPrefix = 'pf',
}) => {
  const [imgError, setImgError] = useState(false);
  const avatarSrc = sanitizeUrl(resume.basics.avatarUrl);
  const links = [
    { label: 'GitHub', url: sanitizeUrl(resume.basics.links.github) },
    { label: 'LinkedIn', url: sanitizeUrl(resume.basics.links.linkedin) },
    { label: 'Website', url: sanitizeUrl(resume.basics.links.website) },
    { label: 'X / Twitter', url: sanitizeUrl(resume.basics.links.twitter) },
  ].filter((l) => Boolean(l.url));

  const filteredProjects = resume.projects.filter((p) =>
    matchesSkill(activeSkill, [p.name, p.tagline, p.description, ...p.techStack])
  );
  const filteredExperience = resume.experience.filter((e) =>
    matchesSkill(activeSkill, [e.company, e.role, ...e.highlights])
  );

  return (
    <div
      className="min-h-full transition-colors duration-200"
      style={{ backgroundColor: tokens.bg, color: tokens.text }}
    >
      <div className="mx-auto max-w-6xl px-6 py-12 md:px-10 md:py-16">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Sticky Editorial Left Rail */}
          <aside className="lg:col-span-4">
            <div className="lg:sticky lg:top-10 flex flex-col gap-8">
              <div className="flex items-start gap-4">
                {avatarSrc && !imgError ? (
                  <img
                    src={avatarSrc}
                    alt={resume.basics.fullName}
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="h-16 w-16 shrink-0 rounded-xl object-cover"
                    style={{ border: `1px solid ${tokens.border}` }}
                  />
                ) : (
                  <div
                    className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl font-editorial text-xl font-semibold"
                    style={{
                      backgroundColor: tokens.surfaceMuted,
                      color: tokens.text,
                      border: `1px solid ${tokens.border}`,
                    }}
                  >
                    {getInitials(resume.basics.fullName)}
                  </div>
                )}

                <div className="min-w-0">
                  <h1 className="font-editorial text-3xl font-medium tracking-tight leading-[1.1]">
                    {resume.basics.fullName}
                  </h1>
                  <p className="mt-1.5 text-sm leading-snug" style={{ color: tokens.muted }}>
                    {resume.basics.headline}
                  </p>
                </div>
              </div>

              {/* Quiet Unboxed Metadata */}
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs" style={{ color: tokens.muted }}>
                {resume.basics.location && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    {resume.basics.location}
                  </span>
                )}
                {resume.basics.location && resume.basics.availabilityBadge && (
                  <span aria-hidden="true">·</span>
                )}
                {resume.basics.availabilityBadge && (
                  <span style={{ color: tokens.accent }} className="font-medium">
                    {resume.basics.availabilityBadge}
                  </span>
                )}
              </div>

              {/* Editorial Section Index */}
              <nav aria-label="Portfolio sections" className="hidden lg:flex flex-col gap-2.5 text-sm">
                {[
                  { id: `${containerIdPrefix}-about`, label: '01. Overview' },
                  { id: `${containerIdPrefix}-work`, label: '02. Selected Work' },
                  { id: `${containerIdPrefix}-experience`, label: '03. Experience' },
                  { id: `${containerIdPrefix}-skills`, label: '04. Capabilities' },
                  { id: `${containerIdPrefix}-education`, label: '05. Education' },
                ].map((item) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    className="w-fit font-medium transition-opacity hover:opacity-100 opacity-70"
                    style={{ color: tokens.text }}
                  >
                    {item.label}
                  </a>
                ))}
              </nav>

              {/* Primary Contact & Command Actions */}
              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                {resume.basics.email && (
                  <button
                    type="button"
                    onClick={onCopyEmail}
                    className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-transform duration-150 hover:-translate-y-0.5 whitespace-nowrap shrink-0 cursor-pointer"
                    style={{
                      backgroundColor: tokens.accent,
                      color: tokens.accentText,
                    }}
                  >
                    <Mail className="h-3.5 w-3.5" />
                    Copy Email
                  </button>
                )}
                <button
                  type="button"
                  onClick={onOpenCommand}
                  className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer no-print"
                  style={{
                    backgroundColor: tokens.surface,
                    color: tokens.text,
                    border: `1px solid ${tokens.border}`,
                  }}
                >
                  <Command className="h-3.5 w-3.5" />
                  <span className="font-mono-meta">⌘K</span>
                </button>
              </div>

              {/* Clean Text Social Links */}
              {links.length > 0 && (
                <div
                  className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-4 text-xs font-medium"
                  style={{ borderTop: `1px solid ${tokens.border}` }}
                >
                  {links.map((link) => (
                    <a
                      key={link.label}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
                      style={{ color: tokens.muted }}
                    >
                      {link.label}
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
                  ))}
                </div>
              )}
            </div>
          </aside>

          {/* Scrolling Monograph Right Column */}
          <main className="lg:col-span-8 flex flex-col gap-16">
            {/* Active Skill Filter Banner */}
            {activeSkill && (
              <div
                className="flex items-center justify-between gap-4 rounded-xl px-4 py-3 text-xs"
                style={{
                  backgroundColor: tokens.surface,
                  border: `1px solid ${tokens.accent}`,
                }}
              >
                <span>
                  Filtering portfolio by skill:{' '}
                  <strong style={{ color: tokens.accent }}>{activeSkill}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => onSelectSkill(null)}
                  className="inline-flex items-center gap-1 font-semibold hover:underline cursor-pointer whitespace-nowrap shrink-0"
                  style={{ color: tokens.text }}
                >
                  <X className="h-3.5 w-3.5" />
                  Clear filter
                </button>
              </div>
            )}

            {/* 01. Overview */}
            <motion.section
              id={`${containerIdPrefix}-about`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
            >
              <p className="font-mono-meta text-xs mb-4" style={{ color: tokens.muted }}>
                01. Overview
              </p>
              <p className="font-editorial text-2xl md:text-[28px] leading-[1.42] tracking-tight">
                {resume.basics.summary}
              </p>
            </motion.section>

            {/* 02. Selected Work */}
            {resume.projects.length > 0 && (
              <section
                id={`${containerIdPrefix}-work`}
                className="pt-10"
                style={{ borderTop: `1px solid ${tokens.border}` }}
              >
                <div className="flex items-baseline justify-between gap-4 mb-8">
                  <h2 className="font-editorial text-2xl font-medium tracking-tight">
                    Selected Work
                  </h2>
                  <span className="font-mono-meta text-xs" style={{ color: tokens.muted }}>
                    {filteredProjects.length} of {resume.projects.length} projects
                  </span>
                </div>

                {filteredProjects.length === 0 ? (
                  <p className="text-sm py-6" style={{ color: tokens.muted }}>
                    No projects explicitly match “{activeSkill}”. Click “Clear filter” above to view all work.
                  </p>
                ) : (
                  <div className="flex flex-col divide-y" style={{ borderColor: tokens.border }}>
                    {filteredProjects.map((project, idx) => {
                      const coverSrc = sanitizeUrl(project.coverImage);
                      const liveUrl = sanitizeUrl(project.liveUrl);
                      const repoUrl = sanitizeUrl(project.repoUrl);
                      return (
                        <motion.article
                          key={project.id}
                          initial={{ opacity: 0, y: 10 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true, amount: 0.2 }}
                          transition={{ duration: 0.28, delay: idx * 0.04 }}
                          onClick={() => onSelectProject(project)}
                          className="group py-7 first:pt-0 cursor-pointer transition-colors"
                          style={{ borderColor: tokens.border }}
                        >
                          {coverSrc && (
                            <div
                              className="mb-5 overflow-hidden rounded-xl aspect-[16/9]"
                              style={{
                                backgroundColor: tokens.surfaceMuted,
                                border: `1px solid ${tokens.border}`,
                              }}
                            >
                              <img
                                src={coverSrc}
                                alt={project.name}
                                referrerPolicy="no-referrer"
                                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                              />
                            </div>
                          )}

                          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                            <div className="flex items-baseline gap-3">
                              <span className="font-mono-meta text-xs" style={{ color: tokens.muted }}>
                                {String(idx + 1).padStart(2, '0')}
                              </span>
                              <h3 className="font-editorial text-xl font-medium tracking-tight group-hover:underline underline-offset-4">
                                {project.name}
                              </h3>
                            </div>
                            <span
                              className="inline-flex items-center gap-1 text-xs font-medium whitespace-nowrap shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                              style={{ color: tokens.accent }}
                            >
                              Inspect project
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </span>
                          </div>

                          <p className="mt-2 text-sm leading-relaxed max-w-2xl" style={{ color: tokens.muted }}>
                            {project.tagline || project.description}
                          </p>

                          {(project.techStack.length > 0 || liveUrl || repoUrl) && (
                            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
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
                                <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
                                  {liveUrl && (
                                    <a
                                      href={liveUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      onClick={(e) => e.stopPropagation()}
                                      className="inline-flex items-center gap-1 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
                                      style={{ color: tokens.accent }}
                                    >
                                      <ExternalLink className="h-3.5 w-3.5" />
                                      Live Demo
                                    </a>
                                  )}
                                  {repoUrl && (
                                    <a
                                      href={repoUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      onClick={(e) => e.stopPropagation()}
                                      className="inline-flex items-center gap-1 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
                                      style={{ color: tokens.text }}
                                    >
                                      <Code2 className="h-3.5 w-3.5" />
                                      {isGitHubUrl(repoUrl) ? 'GitHub' : 'Source Code'}
                                    </a>
                                  )}
                                </div>
                              )}
                            </div>
                          )}
                        </motion.article>
                      );
                    })}
                  </div>
                )}
              </section>
            )}

            {/* 03. Experience Timeline */}
            {resume.experience.length > 0 && (
              <section
                id={`${containerIdPrefix}-experience`}
                className="pt-10"
                style={{ borderTop: `1px solid ${tokens.border}` }}
              >
                <div className="flex items-baseline justify-between gap-4 mb-8">
                  <h2 className="font-editorial text-2xl font-medium tracking-tight">
                    Experience
                  </h2>
                  <span className="font-mono-meta text-xs" style={{ color: tokens.muted }}>
                    {filteredExperience.length} roles
                  </span>
                </div>

                {filteredExperience.length === 0 ? (
                  <p className="text-sm py-4" style={{ color: tokens.muted }}>
                    No roles explicitly mention “{activeSkill}”.
                  </p>
                ) : (
                  <div className="flex flex-col gap-10">
                    {filteredExperience.map((exp) => (
                      <div key={exp.id} className="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-6">
                        <div className="md:col-span-3">
                          <p className="font-mono-meta text-xs" style={{ color: tokens.muted }}>
                            {exp.startDate} — {exp.endDate}
                          </p>
                          {exp.location && (
                            <p className="mt-1 text-xs" style={{ color: tokens.muted }}>
                              {exp.location}
                            </p>
                          )}
                        </div>
                        <div className="md:col-span-9">
                          <h3 className="text-base font-semibold tracking-tight">
                            {exp.role}{' '}
                            <span className="font-normal" style={{ color: tokens.muted }}>
                              at {exp.company}
                            </span>
                          </h3>
                          {exp.highlights.length > 0 && (
                            <ul className="mt-3 space-y-2 text-sm leading-relaxed" style={{ color: tokens.muted }}>
                              {exp.highlights.map((bullet, bIdx) => (
                                <li key={bIdx} className="flex gap-2.5">
                                  <span style={{ color: tokens.accent }} aria-hidden="true">
                                    —
                                  </span>
                                  <span>{bullet}</span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* 04. Interactive Capabilities */}
            {resume.skills.length > 0 && (
              <section
                id={`${containerIdPrefix}-skills`}
                className="pt-10"
                style={{ borderTop: `1px solid ${tokens.border}` }}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-6">
                  <h2 className="font-editorial text-2xl font-medium tracking-tight">
                    Capabilities
                  </h2>
                  <span className="text-xs" style={{ color: tokens.muted }}>
                    Select any skill to filter matching work
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {resume.skills.map((group) => (
                    <div key={group.id}>
                      <h3 className="text-xs font-semibold mb-3" style={{ color: tokens.muted }}>
                        {group.category}
                      </h3>
                      <div className="flex flex-wrap gap-1.5">
                        {group.items.map((skill) => {
                          const isSelected = activeSkill === skill;
                          return (
                            <button
                              key={skill}
                              type="button"
                              onClick={() => onSelectSkill(isSelected ? null : skill)}
                              className="rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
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
              </section>
            )}

            {/* 05. Education & Quiet Footer */}
            {resume.education.length > 0 && (
              <section
                id={`${containerIdPrefix}-education`}
                className="pt-10 pb-8"
                style={{ borderTop: `1px solid ${tokens.border}` }}
              >
                <h2 className="font-editorial text-2xl font-medium tracking-tight mb-6">
                  Education
                </h2>
                <div className="flex flex-col gap-4">
                  {resume.education.map((edu) => (
                    <div
                      key={edu.id}
                      className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1"
                    >
                      <div>
                        <p className="text-sm font-semibold">{edu.school}</p>
                        <p className="text-sm" style={{ color: tokens.muted }}>
                          {edu.degree}
                        </p>
                      </div>
                      <span className="font-mono-meta text-xs shrink-0" style={{ color: tokens.muted }}>
                        {edu.year}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {resume.basics.email && (
              <footer
                className="pt-8 pb-4 flex flex-wrap items-center justify-between gap-4 text-xs"
                style={{ borderTop: `1px solid ${tokens.border}`, color: tokens.muted }}
              >
                <span>{resume.basics.fullName}</span>
                <button
                  type="button"
                  onClick={onCopyEmail}
                  className="inline-flex items-center gap-1.5 font-mono-meta hover:underline cursor-pointer"
                  style={{ color: tokens.text }}
                >
                  <Copy className="h-3.5 w-3.5" />
                  {resume.basics.email}
                </button>
              </footer>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};
