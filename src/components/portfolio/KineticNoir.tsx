import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowUpRight, Code2, Command, ExternalLink, Mail, MapPin, X } from 'lucide-react';
import type { TemplateProps } from './AtelierEditorial';
import { isGitHubUrl, matchesSkill } from './AtelierEditorial';
import { sanitizeUrl } from '../../types/portfolio';

export const KineticNoir: React.FC<TemplateProps> = ({
  resume,
  tokens,
  activeSkill,
  onSelectSkill,
  onSelectProject,
  onCopyEmail,
  onOpenCommand,
  containerIdPrefix = 'pf',
}) => {
  const filteredExperience = resume.experience.filter((e) =>
    matchesSkill(activeSkill, [e.company, e.role, ...e.highlights])
  );
  const filteredProjects = resume.projects.filter((p) =>
    matchesSkill(activeSkill, [p.name, p.tagline, p.description, ...p.techStack])
  );

  const [selectedExpId, setSelectedExpId] = useState<string>(resume.experience[0]?.id || '');
  const activeExp =
    filteredExperience.find((e) => e.id === selectedExpId) || filteredExperience[0] || null;

  const links = [
    { label: 'GitHub', url: sanitizeUrl(resume.basics.links.github) },
    { label: 'LinkedIn', url: sanitizeUrl(resume.basics.links.linkedin) },
    { label: 'Website', url: sanitizeUrl(resume.basics.links.website) },
    { label: 'Twitter', url: sanitizeUrl(resume.basics.links.twitter) },
  ].filter((l) => Boolean(l.url));

  return (
    <div
      className="min-h-full relative overflow-x-hidden transition-colors duration-200"
      style={{
        backgroundColor: tokens.bg,
        color: tokens.text,
        backgroundImage: `radial-gradient(900px 420px at 50% -80px, ${tokens.spotlight}, transparent 70%)`,
      }}
    >
      {/* Top Studio Header Bar */}
      <header
        className="mx-auto max-w-6xl px-6 md:px-10 py-6 flex items-center justify-between gap-6"
        style={{ borderBottom: `1px solid ${tokens.border}` }}
      >
        <span className="text-sm font-semibold tracking-tight whitespace-nowrap shrink-0">
          {resume.basics.fullName}
        </span>
        <nav className="hidden md:flex items-center gap-7 text-xs font-medium" style={{ color: tokens.muted }}>
          <a href={`#${containerIdPrefix}-work`} className="hover:opacity-100 opacity-80 whitespace-nowrap shrink-0" style={{ color: tokens.text }}>
            Work
          </a>
          <a href={`#${containerIdPrefix}-experience`} className="hover:opacity-100 opacity-80 whitespace-nowrap shrink-0" style={{ color: tokens.text }}>
            Experience
          </a>
          <a href={`#${containerIdPrefix}-skills`} className="hover:opacity-100 opacity-80 whitespace-nowrap shrink-0" style={{ color: tokens.text }}>
            Skills
          </a>
          <a href={`#${containerIdPrefix}-education`} className="hover:opacity-100 opacity-80 whitespace-nowrap shrink-0" style={{ color: tokens.text }}>
            Education
          </a>
        </nav>
        <button
          type="button"
          onClick={onOpenCommand}
          className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-mono-meta cursor-pointer whitespace-nowrap shrink-0 no-print"
          style={{
            backgroundColor: tokens.surface,
            color: tokens.text,
            border: `1px solid ${tokens.border}`,
          }}
        >
          <Command className="h-3.5 w-3.5" />
          ⌘K
        </button>
      </header>

      <div className="mx-auto max-w-6xl px-6 md:px-10 py-14 md:py-20 space-y-20">
        {/* Hero Typographic Statement */}
        <motion.section
          id={`${containerIdPrefix}-about`}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="max-w-4xl"
        >
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs mb-5" style={{ color: tokens.muted }}>
            {resume.basics.location && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                {resume.basics.location}
              </span>
            )}
            {resume.basics.location && resume.basics.availabilityBadge && <span aria-hidden="true">/</span>}
            {resume.basics.availabilityBadge && (
              <span style={{ color: tokens.accent }} className="font-medium">
                {resume.basics.availabilityBadge}
              </span>
            )}
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight leading-[1.06]">
            {resume.basics.headline}
          </h1>

          <p className="mt-6 text-base md:text-lg leading-relaxed max-w-2xl" style={{ color: tokens.muted }}>
            {resume.basics.summary}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            {resume.basics.email && (
              <button
                type="button"
                onClick={onCopyEmail}
                className="inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-xs font-semibold transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer whitespace-nowrap shrink-0"
                style={{ backgroundColor: tokens.accent, color: tokens.accentText }}
              >
                <Mail className="h-3.5 w-3.5" />
                Get in Touch
              </button>
            )}
            <div className="flex flex-wrap items-center gap-5 text-xs font-medium">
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
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              ))}
            </div>
          </div>
        </motion.section>

        {/* Active Skill Filter Bar */}
        {activeSkill && (
          <div
            className="flex items-center justify-between gap-4 rounded-xl px-4 py-3 text-xs"
            style={{ backgroundColor: tokens.surface, border: `1px solid ${tokens.accent}` }}
          >
            <span>
              Filtered by capability: <strong style={{ color: tokens.accent }}>{activeSkill}</strong>
            </span>
            <button
              type="button"
              onClick={() => onSelectSkill(null)}
              className="inline-flex items-center gap-1 font-semibold hover:underline cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              Clear filter
            </button>
          </div>
        )}

        {/* Interactive Company Tab Switcher (Experience) */}
        {resume.experience.length > 0 && (
          <section
            id={`${containerIdPrefix}-experience`}
            className="pt-12"
            style={{ borderTop: `1px solid ${tokens.border}` }}
          >
            <div className="flex items-baseline justify-between gap-4 mb-8">
              <h2 className="text-2xl font-bold tracking-tight">Career Trajectory</h2>
              <span className="font-mono-meta text-xs" style={{ color: tokens.muted }}>
                Select an organization
              </span>
            </div>

            {filteredExperience.length === 0 ? (
              <p className="text-sm" style={{ color: tokens.muted }}>
                No roles explicitly mention “{activeSkill}”.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                <div className="md:col-span-4 flex md:flex-col gap-1.5 overflow-x-auto pb-2 md:pb-0">
                  {filteredExperience.map((exp) => {
                    const isSelected = activeExp?.id === exp.id;
                    return (
                      <button
                        key={exp.id}
                        type="button"
                        onClick={() => setSelectedExpId(exp.id)}
                        className="rounded-xl px-4 py-3 text-left transition-colors cursor-pointer shrink-0"
                        style={{
                          backgroundColor: isSelected ? tokens.surface : 'transparent',
                          border: `1px solid ${isSelected ? tokens.accent : tokens.border}`,
                          color: isSelected ? tokens.text : tokens.muted,
                        }}
                      >
                        <p className="text-sm font-semibold whitespace-nowrap">{exp.company}</p>
                        <p className="font-mono-meta text-[11px] mt-0.5 whitespace-nowrap">
                          {exp.startDate} — {exp.endDate}
                        </p>
                      </button>
                    );
                  })}
                </div>

                <div
                  className="md:col-span-8 rounded-2xl p-6 md:p-8 min-h-[220px]"
                  style={{ backgroundColor: tokens.surface, border: `1px solid ${tokens.border}` }}
                >
                  <AnimatePresence mode="wait">
                    {activeExp && (
                      <motion.div
                        key={activeExp.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.18 }}
                      >
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <h3 className="text-xl font-bold tracking-tight">
                            {activeExp.role}
                          </h3>
                          <span className="font-mono-meta text-xs" style={{ color: tokens.accent }}>
                            {activeExp.startDate} — {activeExp.endDate}
                          </span>
                        </div>
                        <p className="mt-1 text-sm" style={{ color: tokens.muted }}>
                          {activeExp.company}
                          {activeExp.location ? ` · ${activeExp.location}` : ''}
                        </p>
                        <ul className="mt-5 space-y-3 text-sm leading-relaxed" style={{ color: tokens.muted }}>
                          {activeExp.highlights.map((h, i) => (
                            <li key={i} className="flex gap-3">
                              <span style={{ color: tokens.accent }} className="font-mono-meta text-xs pt-0.5">
                                {String(i + 1).padStart(2, '0')}
                              </span>
                              <span>{h}</span>
                            </li>
                          ))}
                        </ul>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            )}
          </section>
        )}

        {/* Staggered Interactive Project Showcase */}
        {resume.projects.length > 0 && (
          <section
            id={`${containerIdPrefix}-work`}
            className="pt-12"
            style={{ borderTop: `1px solid ${tokens.border}` }}
          >
            <div className="flex items-baseline justify-between gap-4 mb-8">
              <h2 className="text-2xl font-bold tracking-tight">Selected Projects</h2>
              <span className="font-mono-meta text-xs" style={{ color: tokens.muted }}>
                Click any card to inspect
              </span>
            </div>

            {filteredProjects.length === 0 ? (
              <p className="text-sm" style={{ color: tokens.muted }}>
                No projects match “{activeSkill}”.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredProjects.map((project, idx) => {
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
                      onClick={() => onSelectProject(project)}
                      className={`group rounded-2xl p-6 md:p-7 flex flex-col justify-between gap-5 cursor-pointer transition-transform duration-200 hover:-translate-y-1 ${
                        idx % 2 === 1 ? 'md:mt-6' : ''
                      }`}
                      style={{
                        backgroundColor: tokens.surface,
                        border: `1px solid ${tokens.border}`,
                      }}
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
                          <div>
                            <span className="font-mono-meta text-xs" style={{ color: tokens.accent }}>
                              Project {String(idx + 1).padStart(2, '0')}
                            </span>
                            <h3 className="mt-1 text-xl font-bold tracking-tight">
                              {project.name}
                            </h3>
                          </div>
                          <ArrowUpRight
                            className="h-5 w-5 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            style={{ color: tokens.accent }}
                          />
                        </div>
                        <p className="mt-2.5 text-sm leading-relaxed" style={{ color: tokens.muted }}>
                          {project.tagline || project.description}
                        </p>
                      </div>

                      {(project.techStack.length > 0 || liveUrl || repoUrl) && (
                        <div
                          className="pt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5"
                          style={{ borderTop: `1px solid ${tokens.border}` }}
                        >
                          {project.techStack.length > 0 ? (
                            <div
                              className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono-meta text-xs"
                              style={{ color: tokens.muted }}
                            >
                              {project.techStack.map((tech, tIdx) => (
                                <React.Fragment key={tech}>
                                  {tIdx > 0 && <span aria-hidden="true">/</span>}
                                  <span>{tech}</span>
                                </React.Fragment>
                              ))}
                            </div>
                          ) : (
                            <span />
                          )}

                          {(liveUrl || repoUrl) && (
                            <div className="flex items-center gap-3 text-xs font-semibold">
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
                                  Live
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
                                  {isGitHubUrl(repoUrl) ? 'GitHub' : 'Code'}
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

        {/* Skills & Education Row */}
        <section
          id={`${containerIdPrefix}-skills`}
          className="pt-12 grid grid-cols-1 md:grid-cols-12 gap-10"
          style={{ borderTop: `1px solid ${tokens.border}` }}
        >
          {resume.skills.length > 0 && (
            <div className="md:col-span-7">
              <h2 className="text-xl font-bold tracking-tight mb-2">Technical Capabilities</h2>
              <p className="text-xs mb-6" style={{ color: tokens.muted }}>
                Select a skill to filter matching projects & roles
              </p>
              <div className="space-y-5">
                {resume.skills.map((group) => (
                  <div key={group.id}>
                    <p className="font-mono-meta text-xs mb-2.5" style={{ color: tokens.muted }}>
                      {group.category}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {group.items.map((skill) => {
                        const isSelected = activeSkill === skill;
                        return (
                          <button
                            key={skill}
                            type="button"
                            onClick={() => onSelectSkill(isSelected ? null : skill)}
                            className="rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
                            style={{
                              backgroundColor: isSelected ? tokens.accent : tokens.surface,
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

          {resume.education.length > 0 && (
            <div id={`${containerIdPrefix}-education`} className="md:col-span-5">
              <h2 className="text-xl font-bold tracking-tight mb-6">Education</h2>
              <div className="space-y-4">
                {resume.education.map((edu) => (
                  <div
                    key={edu.id}
                    className="rounded-xl p-5"
                    style={{ backgroundColor: tokens.surface, border: `1px solid ${tokens.border}` }}
                  >
                    <span className="font-mono-meta text-xs" style={{ color: tokens.accent }}>
                      {edu.year}
                    </span>
                    <p className="mt-1 text-sm font-semibold">{edu.school}</p>
                    <p className="mt-0.5 text-xs" style={{ color: tokens.muted }}>
                      {edu.degree}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
