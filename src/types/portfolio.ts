import { z } from 'zod';

export type TemplateId = 'editorial' | 'bento' | 'noir';

export type PaletteId = 'paper-ink' | 'slate-cobalt' | 'obsidian-lime' | 'sage-charcoal' | 'midnight-violet';

export interface PaletteConfig {
  id: PaletteId;
  name: string;
  description: string;
  light: {
    bg: string;
    surface: string;
    surfaceMuted: string;
    border: string;
    text: string;
    muted: string;
    accent: string;
    accentText: string;
    spotlight: string;
  };
  dark: {
    bg: string;
    surface: string;
    surfaceMuted: string;
    border: string;
    text: string;
    muted: string;
    accent: string;
    accentText: string;
    spotlight: string;
  };
}

export const CURATED_PALETTES: Record<PaletteId, PaletteConfig> = {
  'slate-cobalt': {
    id: 'slate-cobalt',
    name: 'Nordic Slate & Cobalt',
    description: 'Crisp studio whites paired with electric cobalt focus accents.',
    light: {
      bg: '#F8FAFC',
      surface: '#FFFFFF',
      surfaceMuted: '#F1F5F9',
      border: '#E2E8F0',
      text: '#0F172A',
      muted: '#475569',
      accent: '#2563EB',
      accentText: '#FFFFFF',
      spotlight: 'rgba(37, 99, 235, 0.12)',
    },
    dark: {
      bg: '#090D16',
      surface: '#111827',
      surfaceMuted: '#172033',
      border: '#1F2937',
      text: '#F8FAFC',
      muted: '#94A3B8',
      accent: '#3B82F6',
      accentText: '#FFFFFF',
      spotlight: 'rgba(59, 130, 246, 0.18)',
    },
  },
  'paper-ink': {
    id: 'paper-ink',
    name: 'Gallery Paper & Ink',
    description: 'Monograph white paper, deep charcoal ink, and vermilion accent.',
    light: {
      bg: '#FAFAFA',
      surface: '#FFFFFF',
      surfaceMuted: '#F4F4F5',
      border: '#E4E4E7',
      text: '#111113',
      muted: '#52525B',
      accent: '#D9381E',
      accentText: '#FFFFFF',
      spotlight: 'rgba(217, 56, 30, 0.11)',
    },
    dark: {
      bg: '#0B0B0D',
      surface: '#141417',
      surfaceMuted: '#1C1C21',
      border: '#27272A',
      text: '#FAFAFA',
      muted: '#A1A1AA',
      accent: '#F05A3E',
      accentText: '#FFFFFF',
      spotlight: 'rgba(240, 90, 62, 0.16)',
    },
  },
  'obsidian-lime': {
    id: 'obsidian-lime',
    name: 'Obsidian & Acid Lime',
    description: 'Architectural monochrome surfaces with sharp chartreuse focal highlights.',
    light: {
      bg: '#F7F8F6',
      surface: '#FFFFFF',
      surfaceMuted: '#EFEFEA',
      border: '#E2E4DC',
      text: '#141612',
      muted: '#53584E',
      accent: '#4D7C0F',
      accentText: '#FFFFFF',
      spotlight: 'rgba(77, 124, 15, 0.12)',
    },
    dark: {
      bg: '#070807',
      surface: '#111310',
      surfaceMuted: '#191C17',
      border: '#262B23',
      text: '#F5F7F2',
      muted: '#9BA395',
      accent: '#BEF264',
      accentText: '#0F1506',
      spotlight: 'rgba(190, 242, 100, 0.14)',
    },
  },
  'sage-charcoal': {
    id: 'sage-charcoal',
    name: 'Mineral Sage & Charcoal',
    description: 'Calm botanical stone surfaces with deep forest emerald actions.',
    light: {
      bg: '#F6F8F7',
      surface: '#FFFFFF',
      surfaceMuted: '#EBF0EE',
      border: '#DCE4E0',
      text: '#131D19',
      muted: '#4B5E56',
      accent: '#0F766E',
      accentText: '#FFFFFF',
      spotlight: 'rgba(15, 118, 110, 0.12)',
    },
    dark: {
      bg: '#090F0D',
      surface: '#111B18',
      surfaceMuted: '#182622',
      border: '#22352F',
      text: '#F1F7F5',
      muted: '#92ACA3',
      accent: '#2DD4BF',
      accentText: '#052E2B',
      spotlight: 'rgba(45, 212, 191, 0.15)',
    },
  },
  'midnight-violet': {
    id: 'midnight-violet',
    name: 'Midnight & Studio Indigo',
    description: 'Deep nocturnal navy balanced with crisp editorial indigo.',
    light: {
      bg: '#F8F9FC',
      surface: '#FFFFFF',
      surfaceMuted: '#EEF0F7',
      border: '#E1E5F0',
      text: '#111426',
      muted: '#4E5573',
      accent: '#4F46E5',
      accentText: '#FFFFFF',
      spotlight: 'rgba(79, 70, 229, 0.12)',
    },
    dark: {
      bg: '#080912',
      surface: '#111324',
      surfaceMuted: '#181B33',
      border: '#24294A',
      text: '#F4F5FC',
      muted: '#9AA0C2',
      accent: '#818CF8',
      accentText: '#0B0D21',
      spotlight: 'rgba(129, 140, 248, 0.18)',
    },
  },
};

export const PALETTE_LIST: PaletteConfig[] = Object.values(CURATED_PALETTES);

export const RESERVED_SLUGS = new Set([
  'editor',
  'studio',
  'api',
  'admin',
  'u',
  'create',
  'about',
  'login',
  'signup',
  'dashboard',
  'pricing',
  'assets',
  'src',
  'index',
  'sample',
  'health',
]);

export const SLUG_REGEX = /^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])$/;

export const ResumeLinksSchema = z.object({
  github: z.string().max(300).optional().default(''),
  linkedin: z.string().max(300).optional().default(''),
  website: z.string().max(300).optional().default(''),
  twitter: z.string().max(300).optional().default(''),
});

export const ResumeExperienceSchema = z.object({
  id: z.string().max(80),
  company: z.string().max(140),
  role: z.string().max(140),
  startDate: z.string().max(60),
  endDate: z.string().max(60),
  location: z.string().max(100).optional().default(''),
  highlights: z.array(z.string().max(500)).max(12),
});

export const ResumeProjectSchema = z.object({
  id: z.string().max(80),
  name: z.string().max(140),
  tagline: z.string().max(220),
  description: z.string().max(2000),
  techStack: z.array(z.string().max(60)).max(16),
  liveUrl: z.string().max(300).optional().default(''),
  repoUrl: z.string().max(300).optional().default(''),
  coverImage: z.string().max(400).optional().default(''),
  featured: z.boolean().optional().default(false),
});

export const ResumeEducationSchema = z.object({
  id: z.string().max(80),
  school: z.string().max(160),
  degree: z.string().max(180),
  year: z.string().max(60),
});

export const ResumeSkillGroupSchema = z.object({
  id: z.string().max(80),
  category: z.string().max(80),
  items: z.array(z.string().max(60)).max(24),
});

export const ResumeDataSchema = z.object({
  basics: z.object({
    fullName: z.string().max(120),
    headline: z.string().max(200),
    location: z.string().max(120).optional().default(''),
    email: z.string().max(160).optional().default(''),
    summary: z.string().max(2000),
    availabilityBadge: z.string().max(100).optional().default('Open to opportunities'),
    avatarUrl: z.string().max(400).optional().default(''),
    links: ResumeLinksSchema,
  }),
  experience: z.array(ResumeExperienceSchema).max(20),
  projects: z.array(ResumeProjectSchema).max(20),
  education: z.array(ResumeEducationSchema).max(10),
  skills: z.array(ResumeSkillGroupSchema).max(12),
});

export const PortfolioStyleSchema = z.object({
  templateId: z.enum(['editorial', 'bento', 'noir']),
  paletteId: z.enum(['paper-ink', 'slate-cobalt', 'obsidian-lime', 'sage-charcoal', 'midnight-violet']),
  colorMode: z.enum(['light', 'dark']),
});

export type ResumeData = z.infer<typeof ResumeDataSchema>;
export type PortfolioStyle = z.infer<typeof PortfolioStyleSchema>;

export interface PublishedPortfolioPublic {
  slug: string;
  resume: ResumeData;
  style: PortfolioStyle;
  views: number;
  createdAt: string;
  updatedAt: string;
}

export function sanitizeUrl(rawUrl?: string | null): string {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';

  // Allow root-relative local asset paths (for generated studio images)
  if (trimmed.startsWith('/src/assets/')) {
    return trimmed;
  }

  let candidate = trimmed;
  if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(candidate)) {
    candidate = `https://${candidate}`;
  }

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export function slugifyName(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 36);
}

export const SAMPLE_RESUME: ResumeData = {
  basics: {
    fullName: 'Elena Vance',
    headline: 'Design Engineer & Full-Stack Product Builder',
    location: 'Seattle, WA',
    email: 'elena@vance.studio',
    summary:
      'I build tactile web software at the intersection of distributed systems and interface craft. Over the past 6 years I have led design systems, real-time collaborative canvases, and developer tooling used by 1.8M monthly creators.',
    availabilityBadge: 'Available for Principal / Founding Roles',
    avatarUrl: '/src/assets/images/sample_avatar_1796832190115.jpg',
    links: {
      github: 'https://github.com/elenavance',
      linkedin: 'https://linkedin.com/in/elenavance',
      website: 'https://vance.studio',
      twitter: 'https://x.com/elenavance',
    },
  },
  experience: [
    {
      id: 'exp-1',
      company: 'Linearity Labs',
      role: 'Staff Design Engineer',
      startDate: '2023',
      endDate: 'Present',
      location: 'Seattle, WA',
      highlights: [
        'Architected a multiplayer vector layout engine in TypeScript and WebGL, reducing frame latency from 28ms to 6.4ms on 10,000-node documents.',
        'Unified 48 design-system primitives across 4 product surfaces, cutting front-end bundle size by 34% while achieving WCAG AA compliance.',
        'Mentored 7 product engineers on motion choreography, keyboard-first command palettes, and performance profiling.',
      ],
    },
    {
      id: 'exp-2',
      company: 'Veloce Cloud',
      role: 'Senior Frontend Engineer',
      startDate: '2021',
      endDate: '2023',
      location: 'San Francisco, CA',
      highlights: [
        'Designed and shipped the zero-config deployment dashboard serving 140k weekly developers with real-time edge log streaming.',
        'Built an interactive edge-routing visualizer in React and SVG that lowered deployment misconfiguration tickets by 41%.',
      ],
    },
    {
      id: 'exp-3',
      company: 'Kanso Studio',
      role: 'Product Engineer',
      startDate: '2019',
      endDate: '2021',
      location: 'Remote',
      highlights: [
        'Delivered bespoke interactive editorial sites and e-commerce storefronts for independent architecture and industrial design studios.',
        'Engineered an automated static asset pipeline optimizing Core Web Vitals to 99+ Lighthouse performance across client launches.',
      ],
    },
  ],
  projects: [
    {
      id: 'proj-1',
      name: 'Prism Atelier',
      tagline: 'Browser-native spatial design system & token compiler',
      description:
        'An open-source visual workspace for crafting accessible color systems, optical type scales, and multi-platform CSS/Tailwind tokens. Features live contrast auditing, perceptual OKLCH curves, and instant GitHub PR synchronization.',
      techStack: ['TypeScript', 'React', 'Tailwind CSS', 'WebGL', 'Node.js'],
      liveUrl: 'https://vance.studio/prism',
      repoUrl: 'https://github.com/elenavance/prism-atelier',
      coverImage: '/src/assets/images/sample_project_cover_1796832191335.jpg',
      featured: true,
    },
    {
      id: 'proj-2',
      name: 'PulseDB Inspector',
      tagline: 'Keyboard-driven latency profiler for serverless Postgres',
      description:
        'Zero-install browser companion that turns verbose EXPLAIN ANALYZE outputs into interactive flamegraphs and index recommendations. Used by over 18,000 engineers weekly to diagnose slow production queries.',
      techStack: ['TypeScript', 'PostgreSQL', 'Vite', 'Express', 'D3'],
      liveUrl: 'https://vance.studio/pulsedb',
      repoUrl: 'https://github.com/elenavance/pulsedb',
      coverImage: '',
      featured: true,
    },
    {
      id: 'proj-3',
      name: 'MonoType Press',
      tagline: 'Markdown-to-monograph publishing engine for technical writers',
      description:
        'Transforms plain Markdown manuscripts into print-ready essays and interactive web monographs with margin sidenotes, live code sandboxes, and clean PDF typesetting.',
      techStack: ['React', 'TypeScript', 'Tailwind CSS', 'Cloudflare Workers'],
      liveUrl: 'https://vance.studio/monotype',
      repoUrl: 'https://github.com/elenavance/monotype-press',
      coverImage: '',
      featured: false,
    },
  ],
  education: [
    {
      id: 'edu-1',
      school: 'University of Washington',
      degree: 'B.S. in Computer Science & Human-Centered Design',
      year: '2019',
    },
  ],
  skills: [
    {
      id: 'skill-1',
      category: 'Frontend & Motion',
      items: ['TypeScript', 'React', 'Tailwind CSS', 'WebGL', 'Vite', 'D3'],
    },
    {
      id: 'skill-2',
      category: 'Systems & Backend',
      items: ['Node.js', 'Express', 'PostgreSQL', 'Cloudflare Workers', 'REST APIs'],
    },
    {
      id: 'skill-3',
      category: 'Design Craft',
      items: ['Design Systems', 'Typography', 'Prototyping', 'Accessibility (WCAG)'],
    },
  ],
};

export const SAMPLE_STYLE: PortfolioStyle = {
  templateId: 'editorial',
  paletteId: 'slate-cobalt',
  colorMode: 'light',
};
