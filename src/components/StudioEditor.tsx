import React, { useState } from 'react';
import {
  ArrowLeft,
  Download,
  Globe,
  Maximize2,
  Minimize2,
  Monitor,
  Moon,
  Plus,
  Smartphone,
  Sun,
  Tablet,
  Trash2,
  Upload,
} from 'lucide-react';
import type { PortfolioStyle, ResumeData, TemplateId } from '../types/portfolio';
import { PALETTE_LIST } from '../types/portfolio';
import { PortfolioRenderer } from './portfolio/PortfolioRenderer';

interface StudioEditorProps {
  resume: ResumeData;
  style: PortfolioStyle;
  publishedSlug: string | null;
  onChangeResume: (next: ResumeData) => void;
  onChangeStyle: (next: PortfolioStyle) => void;
  onOpenPublish: () => void;
  onDownloadHtml: () => void;
  onBackHome: () => void;
  onViewLive: (slug: string) => void;
}

type EditorTab = 'basics' | 'experience' | 'projects' | 'skills' | 'education' | 'style';
type ViewportSize = 'desktop' | 'tablet' | 'mobile';

export const StudioEditor: React.FC<StudioEditorProps> = ({
  resume,
  style,
  publishedSlug,
  onChangeResume,
  onChangeStyle,
  onOpenPublish,
  onDownloadHtml,
  onBackHome,
  onViewLive,
}) => {
  const [activeTab, setActiveTab] = useState<EditorTab>('style');
  const [viewport, setViewport] = useState<ViewportSize>('desktop');
  const [fullPreview, setFullPreview] = useState(false);

  const updateBasics = (patch: Partial<ResumeData['basics']>) => {
    onChangeResume({
      ...resume,
      basics: { ...resume.basics, ...patch },
    });
  };

  const updateLinks = (patch: Partial<ResumeData['basics']['links']>) => {
    onChangeResume({
      ...resume,
      basics: {
        ...resume.basics,
        links: { ...resume.basics.links, ...patch },
      },
    });
  };

  const addExperience = () => {
    onChangeResume({
      ...resume,
      experience: [
        {
          id: `exp-${Date.now()}`,
          company: 'New Company',
          role: 'Role Title',
          startDate: '2024',
          endDate: 'Present',
          location: 'Remote',
          highlights: ['Describe a measurable achievement or shipped system.'],
        },
        ...resume.experience,
      ],
    });
  };

  const addProject = () => {
    onChangeResume({
      ...resume,
      projects: [
        {
          id: `proj-${Date.now()}`,
          name: 'New Project',
          tagline: 'Short punchy description of what it solves',
          description: 'Explain the architecture, key challenge, and measurable outcome.',
          techStack: ['TypeScript', 'React'],
          liveUrl: '',
          repoUrl: '',
          coverImage: '',
          featured: true,
        },
        ...resume.projects,
      ],
    });
  };

  const addSkillGroup = () => {
    onChangeResume({
      ...resume,
      skills: [
        ...resume.skills,
        {
          id: `skill-${Date.now()}`,
          category: 'Tools & Platforms',
          items: ['Git', 'Docker'],
        },
      ],
    });
  };

  const addEducation = () => {
    onChangeResume({
      ...resume,
      education: [
        ...resume.education,
        {
          id: `edu-${Date.now()}`,
          school: 'University Name',
          degree: 'B.S. in Computer Science',
          year: '2024',
        },
      ],
    });
  };

  const previewFrameWidth =
    viewport === 'mobile' ? 'max-w-[390px]' : viewport === 'tablet' ? 'max-w-[768px]' : 'max-w-none';

  const tabs: Array<{ id: EditorTab; label: string }> = [
    { id: 'style', label: 'Style' },
    { id: 'basics', label: 'Basics' },
    { id: 'projects', label: 'Projects' },
    { id: 'experience', label: 'Experience' },
    { id: 'skills', label: 'Skills' },
    { id: 'education', label: 'Education' },
  ];

  const templates: Array<{ id: TemplateId; name: string; subtitle: string }> = [
    { id: 'editorial', name: 'Atelier Editorial', subtitle: 'Serif monograph + sticky bio rail' },
    { id: 'bento', name: 'Interactive Bento', subtitle: 'Spotlight cards + glass nav dock' },
    { id: 'noir', name: 'Kinetic Noir', subtitle: 'Dark studio + interactive company tabs' },
  ];

  return (
    <div className="flex h-screen flex-col bg-[#F1F3F5] text-slate-900 overflow-hidden">
      {/* Studio Workspace Top Toolbar */}
      <header className="flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 py-2.5 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-950 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Upload New
          </button>
          <span className="h-4 w-px bg-slate-200" />
          <span className="font-editorial text-base font-semibold text-slate-950 truncate">
            {resume.basics.fullName || 'Untitled Portfolio'}
          </span>
        </div>

        {/* Center Viewport Switcher */}
        <div className="hidden md:flex items-center gap-1 rounded-lg bg-slate-100 p-1">
          {(
            [
              { id: 'desktop', icon: Monitor, label: 'Desktop' },
              { id: 'tablet', icon: Tablet, label: 'Tablet' },
              { id: 'mobile', icon: Smartphone, label: 'Mobile' },
            ] as const
          ).map((vp) => {
            const Icon = vp.icon;
            const active = viewport === vp.id;
            return (
              <button
                key={vp.id}
                type="button"
                onClick={() => setViewport(vp.id)}
                title={vp.label}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span className="hidden lg:inline">{vp.label}</span>
              </button>
            );
          })}
          <span className="h-4 w-px bg-slate-200 mx-0.5" />
          <button
            type="button"
            onClick={() => setFullPreview((v) => !v)}
            title={fullPreview ? 'Show editor panel' : 'Expand full preview'}
            className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-slate-950 cursor-pointer whitespace-nowrap shrink-0"
          >
            {fullPreview ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
            <span className="hidden xl:inline">{fullPreview ? 'Split' : 'Expand'}</span>
          </button>
        </div>

        {/* Right Primary Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {publishedSlug && (
            <button
              type="button"
              onClick={() => onViewLive(publishedSlug)}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Globe className="h-3.5 w-3.5 text-emerald-600" />
              /u/{publishedSlug}
            </button>
          )}
          <button
            type="button"
            onClick={onDownloadHtml}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Download HTML</span>
          </button>
          <button
            type="button"
            onClick={onOpenPublish}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Upload className="h-3.5 w-3.5" />
            {publishedSlug ? 'Update Live Site' : 'Publish Free'}
          </button>
        </div>
      </header>

      {/* Main Split-Screen Studio Workspace */}
      <div className="flex flex-1 min-h-0">
        {/* Left Editor Panel */}
        {!fullPreview && (
          <aside className="w-full md:w-[410px] lg:w-[430px] shrink-0 border-r border-slate-200 bg-white flex flex-col min-h-0">
            {/* Section Tabs */}
            <div className="flex items-center gap-1 overflow-x-auto border-b border-slate-200 px-3 py-2 shrink-0">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    activeTab === tab.id
                      ? 'bg-slate-950 text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Scrollable Editor Form */}
            <div className="flex-1 overflow-y-auto p-5 space-y-6">
              {activeTab === 'style' && (
                <>
                  {/* Creative Template Picker */}
                  <div>
                    <h3 className="text-xs font-semibold text-slate-900 mb-3">
                      Creative Template
                    </h3>
                    <div className="space-y-2">
                      {templates.map((tpl) => {
                        const selected = style.templateId === tpl.id;
                        return (
                          <button
                            key={tpl.id}
                            type="button"
                            onClick={() =>
                              onChangeStyle({
                                ...style,
                                templateId: tpl.id,
                                colorMode: tpl.id === 'noir' ? 'dark' : style.colorMode,
                              })
                            }
                            className={`w-full rounded-xl border p-3.5 text-left transition-colors cursor-pointer ${
                              selected
                                ? 'border-blue-600 bg-blue-50/50'
                                : 'border-slate-200 bg-white hover:border-slate-300'
                            }`}
                          >
                            <p className="text-sm font-semibold text-slate-950">{tpl.name}</p>
                            <p className="text-xs text-slate-500 mt-0.5">{tpl.subtitle}</p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Light / Dark Mode Switch */}
                  <div>
                    <h3 className="text-xs font-semibold text-slate-900 mb-2.5">Appearance Mode</h3>
                    <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
                      <button
                        type="button"
                        onClick={() => onChangeStyle({ ...style, colorMode: 'light' })}
                        className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
                          style.colorMode === 'light'
                            ? 'bg-white text-slate-950 shadow-xs'
                            : 'text-slate-600 hover:text-slate-950'
                        }`}
                      >
                        <Sun className="h-3.5 w-3.5" />
                        Light
                      </button>
                      <button
                        type="button"
                        onClick={() => onChangeStyle({ ...style, colorMode: 'dark' })}
                        className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
                          style.colorMode === 'dark'
                            ? 'bg-slate-900 text-white shadow-xs'
                            : 'text-slate-600 hover:text-slate-950'
                        }`}
                      >
                        <Moon className="h-3.5 w-3.5" />
                        Dark
                      </button>
                    </div>
                  </div>

                  {/* Curated Designer Palettes */}
                  <div>
                    <h3 className="text-xs font-semibold text-slate-900 mb-3">
                      Curated Designer Palette
                    </h3>
                    <div className="space-y-2">
                      {PALETTE_LIST.map((pal) => {
                        const selected = style.paletteId === pal.id;
                        const sample = style.colorMode === 'dark' ? pal.dark : pal.light;
                        return (
                          <button
                            key={pal.id}
                            type="button"
                            onClick={() => onChangeStyle({ ...style, paletteId: pal.id })}
                            className={`w-full flex items-center justify-between gap-3 rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                              selected
                                ? 'border-blue-600 bg-blue-50/40'
                                : 'border-slate-200 bg-white hover:border-slate-300'
                            }`}
                          >
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-slate-950">{pal.name}</p>
                              <p className="text-[11px] text-slate-500 truncate mt-0.5">
                                {pal.description}
                              </p>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <span
                                className="h-5 w-5 rounded-md border border-slate-300/60"
                                style={{ backgroundColor: sample.bg }}
                              />
                              <span
                                className="h-5 w-5 rounded-md border border-slate-300/60"
                                style={{ backgroundColor: sample.text }}
                              />
                              <span
                                className="h-5 w-5 rounded-md"
                                style={{ backgroundColor: sample.accent }}
                              />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}

              {activeTab === 'basics' && (
                <div className="space-y-4">
                  <Field label="Full Name">
                    <input
                      type="text"
                      value={resume.basics.fullName}
                      onChange={(e) => updateBasics({ fullName: e.target.value })}
                      className={inputCls}
                    />
                  </Field>
                  <Field label="Headline / Role">
                    <input
                      type="text"
                      value={resume.basics.headline}
                      onChange={(e) => updateBasics({ headline: e.target.value })}
                      className={inputCls}
                    />
                  </Field>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Location">
                      <input
                        type="text"
                        value={resume.basics.location}
                        onChange={(e) => updateBasics({ location: e.target.value })}
                        className={inputCls}
                      />
                    </Field>
                    <Field label="Email">
                      <input
                        type="email"
                        value={resume.basics.email}
                        onChange={(e) => updateBasics({ email: e.target.value })}
                        className={inputCls}
                      />
                    </Field>
                  </div>
                  <Field label="Availability Note">
                    <input
                      type="text"
                      value={resume.basics.availabilityBadge}
                      onChange={(e) => updateBasics({ availabilityBadge: e.target.value })}
                      placeholder="Open to full-time roles"
                      className={inputCls}
                    />
                  </Field>
                  <Field label="Bio Summary">
                    <textarea
                      rows={4}
                      value={resume.basics.summary}
                      onChange={(e) => updateBasics({ summary: e.target.value })}
                      className={inputCls}
                    />
                  </Field>
                  <Field label="Portrait Image URL (Optional)">
                    <input
                      type="url"
                      value={resume.basics.avatarUrl}
                      onChange={(e) => updateBasics({ avatarUrl: e.target.value })}
                      placeholder="https://... (leave blank for monogram)"
                      className={inputCls}
                    />
                  </Field>
                  <div className="pt-3 border-t border-slate-100 space-y-3">
                    <p className="text-xs font-semibold text-slate-700">Social Links</p>
                    <Field label="GitHub">
                      <input
                        type="url"
                        value={resume.basics.links.github}
                        onChange={(e) => updateLinks({ github: e.target.value })}
                        placeholder="https://github.com/username"
                        className={inputCls}
                      />
                    </Field>
                    <Field label="LinkedIn">
                      <input
                        type="url"
                        value={resume.basics.links.linkedin}
                        onChange={(e) => updateLinks({ linkedin: e.target.value })}
                        placeholder="https://linkedin.com/in/username"
                        className={inputCls}
                      />
                    </Field>
                    <Field label="Personal Website">
                      <input
                        type="url"
                        value={resume.basics.links.website}
                        onChange={(e) => updateLinks({ website: e.target.value })}
                        placeholder="https://yourwebsite.com"
                        className={inputCls}
                      />
                    </Field>
                    <Field label="X / Twitter">
                      <input
                        type="url"
                        value={resume.basics.links.twitter}
                        onChange={(e) => updateLinks({ twitter: e.target.value })}
                        placeholder="https://x.com/username"
                        className={inputCls}
                      />
                    </Field>
                  </div>
                </div>
              )}

              {activeTab === 'projects' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-slate-700">
                      Projects ({resume.projects.length})
                    </p>
                    <button
                      type="button"
                      onClick={addProject}
                      className="inline-flex items-center gap-1 rounded-md bg-slate-950 px-2.5 py-1 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Project
                    </button>
                  </div>

                  {resume.projects.map((proj, idx) => (
                    <div
                      key={proj.id}
                      className="rounded-xl border border-slate-200 p-4 space-y-3 bg-slate-50/40"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono-meta text-xs text-slate-500">
                          Project {idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onChangeResume({
                              ...resume,
                              projects: resume.projects.filter((p) => p.id !== proj.id),
                            })
                          }
                          aria-label="Delete project"
                          className="text-slate-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <Field label="Project Name">
                        <input
                          type="text"
                          value={proj.name}
                          onChange={(e) => {
                            const next = [...resume.projects];
                            next[idx] = { ...proj, name: e.target.value };
                            onChangeResume({ ...resume, projects: next });
                          }}
                          className={inputCls}
                        />
                      </Field>
                      <Field label="Short Tagline">
                        <input
                          type="text"
                          value={proj.tagline}
                          onChange={(e) => {
                            const next = [...resume.projects];
                            next[idx] = { ...proj, tagline: e.target.value };
                            onChangeResume({ ...resume, projects: next });
                          }}
                          className={inputCls}
                        />
                      </Field>
                      <Field label="Detailed Description">
                        <textarea
                          rows={3}
                          value={proj.description}
                          onChange={(e) => {
                            const next = [...resume.projects];
                            next[idx] = { ...proj, description: e.target.value };
                            onChangeResume({ ...resume, projects: next });
                          }}
                          className={inputCls}
                        />
                      </Field>
                      <Field label="Tech Stack (comma separated)">
                        <input
                          type="text"
                          value={proj.techStack.join(', ')}
                          onChange={(e) => {
                            const next = [...resume.projects];
                            next[idx] = {
                              ...proj,
                              techStack: e.target.value
                                .split(',')
                                .map((s) => s.trim())
                                .filter(Boolean),
                            };
                            onChangeResume({ ...resume, projects: next });
                          }}
                          className={inputCls}
                        />
                      </Field>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <Field label="Live Link (Optional)">
                          <input
                            type="url"
                            value={proj.liveUrl}
                            placeholder="https://your-project.com"
                            onChange={(e) => {
                              const next = [...resume.projects];
                              next[idx] = { ...proj, liveUrl: e.target.value };
                              onChangeResume({ ...resume, projects: next });
                            }}
                            className={inputCls}
                          />
                        </Field>
                        <Field label="GitHub / Repo Link (Optional)">
                          <input
                            type="url"
                            value={proj.repoUrl}
                            placeholder="https://github.com/user/repo"
                            onChange={(e) => {
                              const next = [...resume.projects];
                              next[idx] = { ...proj, repoUrl: e.target.value };
                              onChangeResume({ ...resume, projects: next });
                            }}
                            className={inputCls}
                          />
                        </Field>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'experience' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-slate-700">
                      Experience ({resume.experience.length})
                    </p>
                    <button
                      type="button"
                      onClick={addExperience}
                      className="inline-flex items-center gap-1 rounded-md bg-slate-950 px-2.5 py-1 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Role
                    </button>
                  </div>

                  {resume.experience.map((exp, idx) => (
                    <div
                      key={exp.id}
                      className="rounded-xl border border-slate-200 p-4 space-y-3 bg-slate-50/40"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono-meta text-xs text-slate-500">
                          Role {idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onChangeResume({
                              ...resume,
                              experience: resume.experience.filter((x) => x.id !== exp.id),
                            })
                          }
                          aria-label="Delete role"
                          className="text-slate-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <Field label="Company">
                        <input
                          type="text"
                          value={exp.company}
                          onChange={(e) => {
                            const next = [...resume.experience];
                            next[idx] = { ...exp, company: e.target.value };
                            onChangeResume({ ...resume, experience: next });
                          }}
                          className={inputCls}
                        />
                      </Field>
                      <Field label="Role Title">
                        <input
                          type="text"
                          value={exp.role}
                          onChange={(e) => {
                            const next = [...resume.experience];
                            next[idx] = { ...exp, role: e.target.value };
                            onChangeResume({ ...resume, experience: next });
                          }}
                          className={inputCls}
                        />
                      </Field>
                      <div className="grid grid-cols-2 gap-2">
                        <Field label="Start">
                          <input
                            type="text"
                            value={exp.startDate}
                            onChange={(e) => {
                              const next = [...resume.experience];
                              next[idx] = { ...exp, startDate: e.target.value };
                              onChangeResume({ ...resume, experience: next });
                            }}
                            className={inputCls}
                          />
                        </Field>
                        <Field label="End">
                          <input
                            type="text"
                            value={exp.endDate}
                            onChange={(e) => {
                              const next = [...resume.experience];
                              next[idx] = { ...exp, endDate: e.target.value };
                              onChangeResume({ ...resume, experience: next });
                            }}
                            className={inputCls}
                          />
                        </Field>
                      </div>
                      <Field label="Highlights (one per line)">
                        <textarea
                          rows={4}
                          value={exp.highlights.join('\n')}
                          onChange={(e) => {
                            const next = [...resume.experience];
                            next[idx] = {
                              ...exp,
                              highlights: e.target.value
                                .split('\n')
                                .map((l) => l.trim())
                                .filter(Boolean),
                            };
                            onChangeResume({ ...resume, experience: next });
                          }}
                          className={inputCls}
                        />
                      </Field>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'skills' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-slate-700">
                      Skill Groups ({resume.skills.length})
                    </p>
                    <button
                      type="button"
                      onClick={addSkillGroup}
                      className="inline-flex items-center gap-1 rounded-md bg-slate-950 px-2.5 py-1 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Group
                    </button>
                  </div>

                  {resume.skills.map((group, idx) => (
                    <div
                      key={group.id}
                      className="rounded-xl border border-slate-200 p-4 space-y-3 bg-slate-50/40"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono-meta text-xs text-slate-500">
                          Group {idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onChangeResume({
                              ...resume,
                              skills: resume.skills.filter((g) => g.id !== group.id),
                            })
                          }
                          aria-label="Delete skill group"
                          className="text-slate-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <Field label="Category Name">
                        <input
                          type="text"
                          value={group.category}
                          onChange={(e) => {
                            const next = [...resume.skills];
                            next[idx] = { ...group, category: e.target.value };
                            onChangeResume({ ...resume, skills: next });
                          }}
                          className={inputCls}
                        />
                      </Field>
                      <Field label="Skills (comma separated)">
                        <textarea
                          rows={2}
                          value={group.items.join(', ')}
                          onChange={(e) => {
                            const next = [...resume.skills];
                            next[idx] = {
                              ...group,
                              items: e.target.value
                                .split(',')
                                .map((s) => s.trim())
                                .filter(Boolean),
                            };
                            onChangeResume({ ...resume, skills: next });
                          }}
                          className={inputCls}
                        />
                      </Field>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'education' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-slate-700">
                      Education ({resume.education.length})
                    </p>
                    <button
                      type="button"
                      onClick={addEducation}
                      className="inline-flex items-center gap-1 rounded-md bg-slate-950 px-2.5 py-1 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add School
                    </button>
                  </div>

                  {resume.education.map((edu, idx) => (
                    <div
                      key={edu.id}
                      className="rounded-xl border border-slate-200 p-4 space-y-3 bg-slate-50/40"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono-meta text-xs text-slate-500">
                          Entry {idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onChangeResume({
                              ...resume,
                              education: resume.education.filter((e) => e.id !== edu.id),
                            })
                          }
                          aria-label="Delete education entry"
                          className="text-slate-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <Field label="School / Institution">
                        <input
                          type="text"
                          value={edu.school}
                          onChange={(e) => {
                            const next = [...resume.education];
                            next[idx] = { ...edu, school: e.target.value };
                            onChangeResume({ ...resume, education: next });
                          }}
                          className={inputCls}
                        />
                      </Field>
                      <Field label="Degree / Program">
                        <input
                          type="text"
                          value={edu.degree}
                          onChange={(e) => {
                            const next = [...resume.education];
                            next[idx] = { ...edu, degree: e.target.value };
                            onChangeResume({ ...resume, education: next });
                          }}
                          className={inputCls}
                        />
                      </Field>
                      <Field label="Graduation Year">
                        <input
                          type="text"
                          value={edu.year}
                          onChange={(e) => {
                            const next = [...resume.education];
                            next[idx] = { ...edu, year: e.target.value };
                            onChangeResume({ ...resume, education: next });
                          }}
                          className={inputCls}
                        />
                      </Field>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </aside>
        )}

        {/* Right Live Interactive Preview Canvas */}
        <section className="flex-1 min-w-0 min-h-0 p-3 md:p-5 flex justify-center overflow-hidden">
          <div
            className={`w-full ${previewFrameWidth} h-full rounded-2xl border border-slate-300/80 shadow-sm overflow-hidden transition-[max-width] duration-200 bg-white`}
          >
            <PortfolioRenderer
              resume={resume}
              style={style}
              contained
              containerIdPrefix="preview"
              onToggleColorMode={() =>
                onChangeStyle({
                  ...style,
                  colorMode: style.colorMode === 'dark' ? 'light' : 'dark',
                })
              }
            />
          </div>
        </section>
      </div>
    </div>
  );
};

const inputCls =
  'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none';

const Field: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <label className="block space-y-1">
    <span className="block text-[11px] font-semibold text-slate-600">{label}</span>
    {children}
  </label>
);
