import React, { useEffect, useState } from 'react';
import { ArrowRight, Code2, Globe, X } from 'lucide-react';
import type { ResumeData } from '../types/portfolio';
import { sanitizeUrl } from '../types/portfolio';

interface ProjectLinksModalProps {
  open: boolean;
  resume: ResumeData | null;
  onSkip: () => void;
  onSave: (updatedResume: ResumeData) => void;
}

type ProjectLinkDraft = {
  repoUrl: string;
  liveUrl: string;
};

export const ProjectLinksModal: React.FC<ProjectLinksModalProps> = ({
  open,
  resume,
  onSkip,
  onSave,
}) => {
  const [linksById, setLinksById] = useState<Record<string, ProjectLinkDraft>>({});
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !resume) return;
    const initial: Record<string, ProjectLinkDraft> = {};
    for (const project of resume.projects) {
      initial[project.id] = {
        repoUrl: project.repoUrl || '',
        liveUrl: project.liveUrl || '',
      };
    }
    setLinksById(initial);
    setErrorMsg(null);
  }, [open, resume]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onSkip();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onSkip]);

  if (!open || !resume) return null;

  const updateProjectDraft = (
    projectId: string,
    field: keyof ProjectLinkDraft,
    value: string
  ) => {
    setErrorMsg(null);
    setLinksById((prev) => ({
      ...prev,
      [projectId]: {
        repoUrl: prev[projectId]?.repoUrl ?? '',
        liveUrl: prev[projectId]?.liveUrl ?? '',
        [field]: value,
      },
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const updatedProjects = [];
    for (const project of resume.projects) {
      const draft = linksById[project.id];
      if (!draft) {
        updatedProjects.push(project);
        continue;
      }

      const rawRepo = draft.repoUrl.trim();
      const rawLive = draft.liveUrl.trim();

      let nextRepoUrl = project.repoUrl || '';
      if (rawRepo) {
        const sanitized = sanitizeUrl(rawRepo);
        if (!sanitized) {
          setErrorMsg(
            `Please enter a valid GitHub/repository URL for "${project.name}", or leave it blank.`
          );
          return;
        }
        nextRepoUrl = sanitized;
      } else {
        nextRepoUrl = '';
      }

      let nextLiveUrl = project.liveUrl || '';
      if (rawLive) {
        const sanitized = sanitizeUrl(rawLive);
        if (!sanitized) {
          setErrorMsg(
            `Please enter a valid live URL for "${project.name}", or leave it blank.`
          );
          return;
        }
        nextLiveUrl = sanitized;
      } else {
        nextLiveUrl = '';
      }

      updatedProjects.push({
        ...project,
        repoUrl: nextRepoUrl,
        liveUrl: nextLiveUrl,
      });
    }

    onSave({
      ...resume,
      projects: updatedProjects,
    });
  };

  return (
    <div
      onClick={onSkip}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-links-modal-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 md:p-7 shadow-2xl text-slate-900"
      >
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <p className="text-xs font-medium text-blue-600">Optional · Project Links</p>
            <h2
              id="project-links-modal-title"
              className="mt-1 font-editorial text-2xl font-medium tracking-tight text-slate-950"
            >
              Add GitHub or live links for your projects?
            </h2>
            <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">
              We found {resume.projects.length}{' '}
              {resume.projects.length === 1 ? 'project' : 'projects'} in your resume. Add links
              below if you have them—or leave blank / skip to keep everything as it is.
            </p>
          </div>
          <button
            type="button"
            onClick={onSkip}
            aria-label="Skip project links"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="max-h-[52vh] overflow-y-auto space-y-3 pr-1">
            {resume.projects.map((project) => {
              const draft = linksById[project.id] ?? {
                repoUrl: project.repoUrl || '',
                liveUrl: project.liveUrl || '',
              };

              return (
                <div
                  key={project.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3"
                >
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-slate-950 truncate">
                      {project.name}
                    </h3>
                    {project.tagline && (
                      <p className="text-xs text-slate-500 truncate mt-0.5">{project.tagline}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 flex items-center gap-1.5 text-xs font-medium text-slate-700">
                        <Code2 className="h-3.5 w-3.5 text-slate-500" />
                        GitHub / Repo Link
                        <span className="text-slate-400 font-normal">(optional)</span>
                      </label>
                      <input
                        type="text"
                        value={draft.repoUrl}
                        onChange={(e) =>
                          updateProjectDraft(project.id, 'repoUrl', e.target.value)
                        }
                        placeholder="https://github.com/username/repo"
                        maxLength={300}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 flex items-center gap-1.5 text-xs font-medium text-slate-700">
                        <Globe className="h-3.5 w-3.5 text-slate-500" />
                        Live Demo Link
                        <span className="text-slate-400 font-normal">(optional)</span>
                      </label>
                      <input
                        type="text"
                        value={draft.liveUrl}
                        onChange={(e) =>
                          updateProjectDraft(project.id, 'liveUrl', e.target.value)
                        }
                        placeholder="https://your-project.com"
                        maxLength={300}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {errorMsg && (
            <p
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
            >
              {errorMsg}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onSkip}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Skip, keep as is
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-950 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
            >
              Continue to Studio
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
