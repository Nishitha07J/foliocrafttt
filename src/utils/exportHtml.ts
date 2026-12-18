import type { PortfolioStyle, ResumeData } from '../types/portfolio';
import { CURATED_PALETTES, sanitizeUrl } from '../types/portfolio';

function escapeHtml(input: string): string {
  return String(input ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeJsonForScript(obj: unknown): string {
  return JSON.stringify(obj)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

export function buildStandalonePortfolioHtml(
  resume: ResumeData,
  style: PortfolioStyle
): string {
  const palette = CURATED_PALETTES[style.paletteId] || CURATED_PALETTES['slate-cobalt'];
  const sanitizedProjects = resume.projects.map((p) => ({
    ...p,
    liveUrl: sanitizeUrl(p.liveUrl),
    repoUrl: sanitizeUrl(p.repoUrl),
    coverImage: sanitizeUrl(p.coverImage).startsWith('http') ? sanitizeUrl(p.coverImage) : '',
  }));

  const safeData = {
    basics: {
      fullName: resume.basics.fullName,
      headline: resume.basics.headline,
      location: resume.basics.location,
      email: resume.basics.email,
      summary: resume.basics.summary,
      availabilityBadge: resume.basics.availabilityBadge,
      links: {
        github: sanitizeUrl(resume.basics.links.github),
        linkedin: sanitizeUrl(resume.basics.links.linkedin),
        website: sanitizeUrl(resume.basics.links.website),
        twitter: sanitizeUrl(resume.basics.links.twitter),
      },
    },
    experience: resume.experience,
    projects: sanitizedProjects,
    education: resume.education,
    skills: resume.skills,
  };

  const title = escapeHtml(`${resume.basics.fullName} — ${resume.basics.headline}`);
  const desc = escapeHtml(resume.basics.summary.slice(0, 160));
  const payloadJson = safeJsonForScript({
    data: safeData,
    templateId: style.templateId,
    initialMode: style.colorMode,
    palette: {
      light: palette.light,
      dark: palette.dark,
    },
  });

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
  <meta name="description" content="${desc}" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400..700&family=IBM+Plex+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    :root {
      --bg: ${palette.light.bg};
      --surface: ${palette.light.surface};
      --surface-muted: ${palette.light.surfaceMuted};
      --border: ${palette.light.border};
      --text: ${palette.light.text};
      --muted: ${palette.light.muted};
      --accent: ${palette.light.accent};
      --accent-text: ${palette.light.accentText};
      --spotlight: ${palette.light.spotlight};
    }
    * { box-sizing: border-box; }
    html { scroll-behavior: smooth; }
    body {
      margin: 0;
      font-family: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.6;
      -webkit-font-smoothing: antialiased;
      transition: background-color 180ms ease, color 180ms ease;
    }
    .font-serif { font-family: "Fraunces", Georgia, serif; }
    .font-mono { font-family: "IBM Plex Mono", ui-monospace, monospace; font-variant-numeric: tabular-nums; }
    .progress-bar { position: fixed; top: 0; left: 0; height: 2px; width: 0%; background: var(--accent); z-index: 60; transition: width 80ms linear; }
    .container { max-width: 1120px; margin: 0 auto; padding: 48px 24px 96px; }
    .topbar { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding-bottom: 24px; border-bottom: 1px solid var(--border); margin-bottom: 48px; }
    .btn { display: inline-flex; align-items: center; gap: 6px; padding: 9px 14px; border-radius: 9px; font-size: 13px; font-weight: 600; cursor: pointer; border: 1px solid var(--border); background: var(--surface); color: var(--text); text-decoration: none; transition: transform 150ms ease, border-color 150ms ease; }
    .btn:hover { transform: translateY(-1px); }
    .btn-primary { background: var(--accent); color: var(--accent-text); border-color: var(--accent); }
    .grid-editorial { display: grid; grid-template-columns: 1fr; gap: 48px; }
    @media (min-width: 960px) { .grid-editorial { grid-template-columns: 320px 1fr; gap: 64px; } .sticky-rail { position: sticky; top: 40px; align-self: start; } }
    .grid-bento { display: grid; grid-template-columns: repeat(12, 1fr); gap: 16px; }
    .col-12 { grid-column: span 12; }
    .col-8 { grid-column: span 12; }
    .col-7 { grid-column: span 12; }
    .col-6 { grid-column: span 12; }
    .col-5 { grid-column: span 12; }
    .col-4 { grid-column: span 12; }
    @media (min-width: 768px) {
      .col-8 { grid-column: span 8; }
      .col-7 { grid-column: span 7; }
      .col-6 { grid-column: span 6; }
      .col-5 { grid-column: span 5; }
      .col-4 { grid-column: span 4; }
    }
    .card { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 26px; position: relative; overflow: hidden; transition: transform 180ms ease, border-color 180ms ease; }
    .card.clickable { cursor: pointer; }
    .card.clickable:hover { transform: translateY(-2px); border-color: var(--accent); }
    .section { margin-top: 48px; padding-top: 36px; border-top: 1px solid var(--border); }
    .muted { color: var(--muted); }
    .accent { color: var(--accent); }
    .skill-btn { border: 1px solid var(--border); background: var(--surface-muted); color: var(--text); border-radius: 7px; padding: 6px 11px; font-size: 12px; font-weight: 500; cursor: pointer; transition: all 140ms ease; }
    .skill-btn.active { background: var(--accent); color: var(--accent-text); border-color: var(--accent); }
    .filter-banner { display: flex; align-items: center; justify-content: space-between; padding: 12px 16px; border: 1px solid var(--accent); border-radius: 12px; background: var(--surface); font-size: 13px; margin-bottom: 24px; }
    .modal-backdrop { position: fixed; inset: 0; background: rgba(0, 0, 0, 0.56); backdrop-filter: blur(4px); display: none; align-items: center; justify-content: center; padding: 20px; z-index: 80; }
    .modal-backdrop.open { display: flex; }
    .modal-card { width: 100%; max-width: 640px; max-height: 85vh; overflow-y: auto; background: var(--surface); border: 1px solid var(--border); border-radius: 18px; padding: 28px; }
    .toast { position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%); background: var(--text); color: var(--bg); padding: 10px 16px; border-radius: 10px; font-size: 13px; font-weight: 600; display: none; z-index: 90; }
    .toast.show { display: block; }
    .project-row { padding: 24px 0; border-bottom: 1px solid var(--border); cursor: pointer; }
    .project-row:hover h3 { text-decoration: underline; text-underline-offset: 4px; }
    .exp-tab { width: 100%; text-align: left; padding: 12px 14px; border-radius: 12px; border: 1px solid var(--border); background: transparent; color: var(--muted); cursor: pointer; margin-bottom: 8px; }
    .exp-tab.active { background: var(--surface); color: var(--text); border-color: var(--accent); }
    @media print { .no-print { display: none !important; } }
  </style>
</head>
<body>
  <div class="progress-bar no-print" id="progressBar"></div>
  <div id="app"></div>
  <div class="modal-backdrop no-print" id="projectModal" role="dialog" aria-modal="true">
    <div class="modal-card" id="projectModalBody"></div>
  </div>
  <div class="toast no-print" id="toast"></div>

  <script>
    (function () {
      const CONFIG = ${payloadJson};
      let mode = CONFIG.initialMode || 'light';
      let activeSkill = null;
      let activeExpIdx = 0;

      function applyTheme() {
        const t = CONFIG.palette[mode] || CONFIG.palette.light;
        const root = document.documentElement.style;
        root.setProperty('--bg', t.bg);
        root.setProperty('--surface', t.surface);
        root.setProperty('--surface-muted', t.surfaceMuted);
        root.setProperty('--border', t.border);
        root.setProperty('--text', t.text);
        root.setProperty('--muted', t.muted);
        root.setProperty('--accent', t.accent);
        root.setProperty('--accent-text', t.accentText);
        root.setProperty('--spotlight', t.spotlight);
      }

      function el(tag, attrs, children) {
        const node = document.createElement(tag);
        if (attrs) {
          for (const [k, v] of Object.entries(attrs)) {
            if (k === 'className') node.className = v;
            else if (k === 'style' && typeof v === 'object') Object.assign(node.style, v);
            else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
            else if (v !== undefined && v !== null) node.setAttribute(k, String(v));
          }
        }
        if (children !== undefined && children !== null) {
          const list = Array.isArray(children) ? children : [children];
          for (const child of list) {
            if (child === null || child === undefined || child === false) continue;
            node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
          }
        }
        return node;
      }

      function showToast(msg) {
        const toast = document.getElementById('toast');
        toast.textContent = msg;
        toast.classList.add('show');
        clearTimeout(window.__toastTimer);
        window.__toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
      }

      function copyEmail() {
        const email = CONFIG.data.basics.email;
        if (!email) return;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(email).then(() => showToast('Copied ' + email)).catch(() => showToast(email));
        } else {
          showToast(email);
        }
      }

      function matchesSkill(texts) {
        if (!activeSkill) return true;
        const needle = activeSkill.toLowerCase();
        return texts.some((t) => String(t || '').toLowerCase().includes(needle));
      }

      function openProjectModal(project) {
        const backdrop = document.getElementById('projectModal');
        const body = document.getElementById('projectModalBody');
        body.innerHTML = '';
        const header = el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px' } }, [
          el('div', null, [
            el('div', { className: 'font-mono accent', style: { fontSize: '12px' } }, 'Project Details'),
            el('h2', { className: 'font-serif', style: { margin: '6px 0 4px', fontSize: '28px', lineHeight: '1.15' } }, project.name),
            project.tagline ? el('p', { className: 'muted', style: { margin: 0, fontSize: '14px' } }, project.tagline) : null
          ]),
          el('button', { className: 'btn', type: 'button', onClick: () => backdrop.classList.remove('open') }, 'Close')
        ]);
        body.appendChild(header);
        body.appendChild(el('p', { className: 'muted', style: { marginTop: '20px', fontSize: '15px' } }, project.description));
        if (project.techStack && project.techStack.length) {
          const stackWrap = el('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '20px' } },
            project.techStack.map((tech) =>
              el('button', {
                type: 'button',
                className: 'skill-btn',
                onClick: () => {
                  activeSkill = tech;
                  backdrop.classList.remove('open');
                  render();
                }
              }, tech)
            )
          );
          body.appendChild(stackWrap);
        }
        const repoLabel = project.repoUrl && /github\.com/i.test(project.repoUrl) ? 'View on GitHub ↗' : 'View Source ↗';
        const actions = el('div', { style: { display: 'flex', gap: '10px', marginTop: '24px', paddingTop: '20px', borderTop: '1px solid var(--border)', flexWrap: 'wrap' } }, [
          project.liveUrl ? el('a', { className: 'btn btn-primary', href: project.liveUrl, target: '_blank', rel: 'noopener noreferrer' }, 'Visit Live Project ↗') : null,
          project.repoUrl ? el('a', { className: 'btn', href: project.repoUrl, target: '_blank', rel: 'noopener noreferrer' }, repoLabel) : null
        ]);
        if (actions.childNodes.length) body.appendChild(actions);
        backdrop.classList.add('open');
      }

      function renderProjectCardLinks(p) {
        if (!p.liveUrl && !p.repoUrl) return null;
        const repoText = p.repoUrl && /github\.com/i.test(p.repoUrl) ? 'GitHub ↗' : 'Source ↗';
        return el('div', { style: { display: 'flex', gap: '12px', alignItems: 'center', fontSize: '12px', fontWeight: 600 } }, [
          p.liveUrl ? el('a', {
            href: p.liveUrl,
            target: '_blank',
            rel: 'noopener noreferrer',
            className: 'accent',
            style: { textDecoration: 'none' },
            onClick: (e) => e.stopPropagation()
          }, 'Live ↗') : null,
          p.repoUrl ? el('a', {
            href: p.repoUrl,
            target: '_blank',
            rel: 'noopener noreferrer',
            style: { color: 'var(--text)', textDecoration: 'none' },
            onClick: (e) => e.stopPropagation()
          }, repoText) : null
        ]);
      }

      document.getElementById('projectModal').addEventListener('click', (e) => {
        if (e.target.id === 'projectModal') e.target.classList.remove('open');
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') document.getElementById('projectModal').classList.remove('open');
      });

      function renderSkillsSection() {
        if (!CONFIG.data.skills.length) return null;
        return el('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' } },
          CONFIG.data.skills.map((group) =>
            el('div', null, [
              el('div', { className: 'muted', style: { fontSize: '12px', fontWeight: 600, marginBottom: '10px' } }, group.category),
              el('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '6px' } },
                group.items.map((skill) =>
                  el('button', {
                    type: 'button',
                    className: 'skill-btn' + (activeSkill === skill ? ' active' : ''),
                    onClick: () => {
                      activeSkill = activeSkill === skill ? null : skill;
                      render();
                    }
                  }, skill)
                )
              )
            ])
          )
        );
      }

      function renderLinks() {
        const entries = [
          ['GitHub', CONFIG.data.basics.links.github],
          ['LinkedIn', CONFIG.data.basics.links.linkedin],
          ['Website', CONFIG.data.basics.links.website],
          ['X', CONFIG.data.basics.links.twitter]
        ].filter(([, url]) => Boolean(url));
        return el('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '14px', fontSize: '13px', fontWeight: 500 } },
          entries.map(([label, url]) =>
            el('a', { href: url, target: '_blank', rel: 'noopener noreferrer', className: 'muted', style: { textDecoration: 'none' } }, label + ' ↗')
          )
        );
      }

      function render() {
        applyTheme();
        const app = document.getElementById('app');
        app.innerHTML = '';
        const b = CONFIG.data.basics;
        const projects = CONFIG.data.projects.filter((p) => matchesSkill([p.name, p.tagline, p.description, ...(p.techStack || [])]));
        const experience = CONFIG.data.experience.filter((x) => matchesSkill([x.company, x.role, ...(x.highlights || [])]));

        const container = el('div', { className: 'container' });

        // Top Bar
        container.appendChild(
          el('div', { className: 'topbar' }, [
            el('strong', { className: CONFIG.templateId === 'editorial' ? 'font-serif' : '', style: { fontSize: '18px' } }, b.fullName),
            el('div', { className: 'no-print', style: { display: 'flex', gap: '8px', flexWrap: 'wrap' } }, [
              b.email ? el('button', { type: 'button', className: 'btn btn-primary', onClick: copyEmail }, 'Copy Email') : null,
              el('button', { type: 'button', className: 'btn', onClick: () => { mode = mode === 'dark' ? 'light' : 'dark'; render(); } }, mode === 'dark' ? 'Light Mode' : 'Dark Mode'),
              el('button', { type: 'button', className: 'btn', onClick: () => window.print() }, 'Save PDF')
            ])
          ])
        );

        if (activeSkill) {
          container.appendChild(
            el('div', { className: 'filter-banner' }, [
              el('span', null, ['Filtering portfolio by skill: ', el('strong', { className: 'accent' }, activeSkill)]),
              el('button', { type: 'button', className: 'btn', onClick: () => { activeSkill = null; render(); } }, 'Clear filter')
            ])
          );
        }

        if (CONFIG.templateId === 'bento') {
          const grid = el('div', { className: 'grid-bento' });
          grid.appendChild(
            el('div', { className: 'card col-8' }, [
              b.availabilityBadge ? el('div', { className: 'accent', style: { fontSize: '12px', fontWeight: 600, marginBottom: '10px' } }, b.availabilityBadge) : null,
              el('h1', { style: { margin: 0, fontSize: 'clamp(32px, 4vw, 48px)', lineHeight: '1.08', letterSpacing: '-0.02em' } }, b.fullName),
              el('p', { className: 'muted', style: { fontSize: '17px', margin: '10px 0 14px', fontWeight: 500 } }, b.headline),
              el('p', { className: 'muted', style: { margin: '0 0 20px', fontSize: '15px' } }, b.summary),
              renderLinks()
            ])
          );
          grid.appendChild(
            el('div', { className: 'card col-4', style: { display: 'flex', flexDirection: 'column', justifyContent: 'space-between' } }, [
              el('div', null, [
                el('div', { className: 'font-mono muted', style: { fontSize: '12px' } }, 'Location'),
                el('div', { style: { fontSize: '16px', fontWeight: 600, marginTop: '4px' } }, b.location || 'Remote / Global')
              ]),
              el('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', paddingTop: '18px', borderTop: '1px solid var(--border)' } }, [
                el('div', null, [el('div', { className: 'font-mono', style: { fontSize: '20px', fontWeight: 700 } }, String(CONFIG.data.projects.length)), el('div', { className: 'muted', style: { fontSize: '11px' } }, 'Projects')]),
                el('div', null, [el('div', { className: 'font-mono', style: { fontSize: '20px', fontWeight: 700 } }, String(CONFIG.data.experience.length)), el('div', { className: 'muted', style: { fontSize: '11px' } }, 'Roles')]),
                el('div', null, [el('div', { className: 'font-mono', style: { fontSize: '20px', fontWeight: 700 } }, String(CONFIG.data.skills.reduce((a, g) => a + g.items.length, 0))), el('div', { className: 'muted', style: { fontSize: '11px' } }, 'Skills')])
              ])
            ])
          );
          projects.forEach((p, idx) => {
            grid.appendChild(
              el('div', { className: 'card clickable ' + (idx === 0 && projects.length > 1 ? 'col-7' : idx === 1 ? 'col-5' : 'col-6'), onClick: () => openProjectModal(p) }, [
                el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' } }, [
                  el('h3', { style: { margin: 0, fontSize: '20px' } }, p.name),
                  el('span', { className: 'accent' }, '↗')
                ]),
                el('p', { className: 'muted', style: { fontSize: '14px', margin: '10px 0 16px' } }, p.tagline || p.description),
                el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' } }, [
                  el('div', { className: 'font-mono muted', style: { fontSize: '12px' } }, (p.techStack || []).join(' · ')),
                  renderProjectCardLinks(p)
                ])
              ])
            );
          });
          if (CONFIG.data.skills.length) {
            grid.appendChild(el('div', { className: 'card col-5' }, [
              el('h3', { style: { margin: '0 0 14px', fontSize: '17px' } }, 'Interactive Skills'),
              renderSkillsSection()
            ]));
          }
          if (experience.length) {
            grid.appendChild(el('div', { className: 'card col-7' }, [
              el('h3', { style: { margin: '0 0 14px', fontSize: '17px' } }, 'Experience'),
              ...experience.map((exp) =>
                el('div', { style: { padding: '14px 0', borderBottom: '1px solid var(--border)' } }, [
                  el('div', { style: { fontWeight: 600, fontSize: '15px' } }, exp.role + ' — ' + exp.company),
                  el('div', { className: 'font-mono muted', style: { fontSize: '12px', marginTop: '2px' } }, exp.startDate + ' — ' + exp.endDate),
                  el('ul', { className: 'muted', style: { margin: '8px 0 0', paddingLeft: '18px', fontSize: '13px' } },
                    (exp.highlights || []).map((h) => el('li', { style: { marginBottom: '4px' } }, h))
                  )
                ])
              )
            ]));
          }
          container.appendChild(grid);
        } else if (CONFIG.templateId === 'noir') {
          container.appendChild(
            el('section', { style: { maxWidth: '820px' } }, [
              el('div', { className: 'muted', style: { fontSize: '13px', marginBottom: '14px' } }, [b.location, b.availabilityBadge].filter(Boolean).join(' / ')),
              el('h1', { style: { margin: 0, fontSize: 'clamp(36px, 5vw, 60px)', lineHeight: '1.05', letterSpacing: '-0.03em' } }, b.headline),
              el('p', { className: 'muted', style: { fontSize: '17px', margin: '20px 0 24px', maxWidth: '640px' } }, b.summary),
              renderLinks()
            ])
          );
          if (experience.length) {
            const safeIdx = Math.min(activeExpIdx, experience.length - 1);
            const activeExp = experience[safeIdx];
            container.appendChild(
              el('section', { className: 'section' }, [
                el('h2', { style: { margin: '0 0 24px', fontSize: '24px' } }, 'Career Trajectory'),
                el('div', { className: 'grid-bento' }, [
                  el('div', { className: 'col-4' },
                    experience.map((exp, i) =>
                      el('button', {
                        type: 'button',
                        className: 'exp-tab' + (i === safeIdx ? ' active' : ''),
                        onClick: () => { activeExpIdx = i; render(); }
                      }, [
                        el('div', { style: { fontWeight: 600, fontSize: '14px' } }, exp.company),
                        el('div', { className: 'font-mono', style: { fontSize: '11px', marginTop: '2px' } }, exp.startDate + ' — ' + exp.endDate)
                      ])
                    )
                  ),
                  el('div', { className: 'card col-8' }, [
                    el('h3', { style: { margin: 0, fontSize: '20px' } }, activeExp.role),
                    el('div', { className: 'muted', style: { fontSize: '13px', marginTop: '4px' } }, activeExp.company + ' · ' + activeExp.startDate + ' — ' + activeExp.endDate),
                    el('ul', { className: 'muted', style: { marginTop: '16px', paddingLeft: '18px', fontSize: '14px' } },
                      (activeExp.highlights || []).map((h) => el('li', { style: { marginBottom: '8px' } }, h))
                    )
                  ])
                ])
              ])
            );
          }
          if (projects.length) {
            container.appendChild(
              el('section', { className: 'section' }, [
                el('h2', { style: { margin: '0 0 24px', fontSize: '24px' } }, 'Selected Projects'),
                el('div', { className: 'grid-bento' },
                  projects.map((p, idx) =>
                    el('div', { className: 'card clickable col-6', onClick: () => openProjectModal(p) }, [
                      el('div', { className: 'font-mono accent', style: { fontSize: '12px' } }, 'Project 0' + (idx + 1)),
                      el('h3', { style: { margin: '6px 0 8px', fontSize: '20px' } }, p.name),
                      el('p', { className: 'muted', style: { fontSize: '14px', margin: '0 0 16px' } }, p.tagline || p.description),
                      el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' } }, [
                        el('div', { className: 'font-mono muted', style: { fontSize: '12px' } }, (p.techStack || []).join(' / ')),
                        renderProjectCardLinks(p)
                      ])
                    ])
                  )
                )
              ])
            );
          }
          if (CONFIG.data.skills.length) {
            container.appendChild(el('section', { className: 'section' }, [
              el('h2', { style: { margin: '0 0 18px', fontSize: '22px' } }, 'Capabilities'),
              renderSkillsSection()
            ]));
          }
        } else {
          // Atelier Editorial
          const layout = el('div', { className: 'grid-editorial' });
          layout.appendChild(
            el('aside', { className: 'sticky-rail' }, [
              el('h1', { className: 'font-serif', style: { margin: 0, fontSize: '36px', lineHeight: '1.1' } }, b.fullName),
              el('p', { className: 'muted', style: { marginTop: '8px', fontSize: '15px' } }, b.headline),
              el('p', { className: 'muted', style: { fontSize: '13px', marginTop: '12px' } }, [b.location, b.availabilityBadge].filter(Boolean).join(' · ')),
              el('div', { style: { marginTop: '24px' } }, renderLinks())
            ])
          );
          const right = el('main');
          right.appendChild(el('p', { className: 'font-serif', style: { margin: 0, fontSize: 'clamp(22px, 2.5vw, 28px)', lineHeight: '1.42' } }, b.summary));
          if (projects.length) {
            right.appendChild(
              el('section', { className: 'section' }, [
                el('h2', { className: 'font-serif', style: { margin: '0 0 16px', fontSize: '26px' } }, 'Selected Work'),
                ...projects.map((p, idx) =>
                  el('div', { className: 'project-row', onClick: () => openProjectModal(p) }, [
                    el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '12px' } }, [
                      el('h3', { className: 'font-serif', style: { margin: 0, fontSize: '21px' } }, String(idx + 1).padStart(2, '0') + '. ' + p.name),
                      el('span', { className: 'accent', style: { fontSize: '13px', fontWeight: 600 } }, 'Inspect ↗')
                    ]),
                    el('p', { className: 'muted', style: { fontSize: '14px', margin: '8px 0' } }, p.tagline || p.description),
                    el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' } }, [
                      el('div', { className: 'font-mono muted', style: { fontSize: '12px' } }, (p.techStack || []).join(' · ')),
                      renderProjectCardLinks(p)
                    ])
                  ])
                )
              ])
            );
          }
          if (experience.length) {
            right.appendChild(
              el('section', { className: 'section' }, [
                el('h2', { className: 'font-serif', style: { margin: '0 0 24px', fontSize: '26px' } }, 'Experience'),
                ...experience.map((exp) =>
                  el('div', { style: { marginBottom: '28px' } }, [
                    el('div', { className: 'font-mono muted', style: { fontSize: '12px' } }, exp.startDate + ' — ' + exp.endDate),
                    el('h3', { style: { margin: '4px 0 8px', fontSize: '16px' } }, exp.role + ' at ' + exp.company),
                    el('ul', { className: 'muted', style: { margin: 0, paddingLeft: '18px', fontSize: '14px' } },
                      (exp.highlights || []).map((h) => el('li', { style: { marginBottom: '6px' } }, h))
                    )
                  ])
                )
              ])
            );
          }
          if (CONFIG.data.skills.length) {
            right.appendChild(el('section', { className: 'section' }, [
              el('h2', { className: 'font-serif', style: { margin: '0 0 18px', fontSize: '26px' } }, 'Capabilities'),
              renderSkillsSection()
            ]));
          }
          layout.appendChild(right);
          container.appendChild(layout);
        }

        if (CONFIG.data.education.length) {
          container.appendChild(
            el('section', { className: 'section' }, [
              el('h2', { className: CONFIG.templateId === 'editorial' ? 'font-serif' : '', style: { margin: '0 0 16px', fontSize: '22px' } }, 'Education'),
              ...CONFIG.data.education.map((edu) =>
                el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '12px', marginBottom: '10px' } }, [
                  el('div', null, [
                    el('strong', { style: { fontSize: '15px' } }, edu.school),
                    el('div', { className: 'muted', style: { fontSize: '13px' } }, edu.degree)
                  ]),
                  el('span', { className: 'font-mono muted', style: { fontSize: '12px' } }, edu.year)
                ])
              )
            ])
          );
        }

        app.appendChild(container);
      }

      window.addEventListener('scroll', () => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const pct = max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0;
        document.getElementById('progressBar').style.width = pct + '%';
      }, { passive: true });

      render();
    })();
  </script>
</body>
</html>`;
}
