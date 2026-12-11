import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import crypto from 'node:crypto';
import { ResumeDataSchema, sanitizeUrl } from '../src/types/portfolio.ts';
import type { ResumeData } from '../src/types/portfolio.ts';

const MODEL_NAME = 'gemini-4-hydrogen';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server. Add it in Settings > Secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const RESUME_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    basics: {
      type: Type.OBJECT,
      properties: {
        fullName: { type: Type.STRING, description: 'Candidate full name.' },
        headline: { type: Type.STRING, description: 'Crisp role title or positioning headline (e.g., Full-Stack Engineer & UI Builder).' },
        location: { type: Type.STRING, description: 'City, State or Country if present, else empty string.' },
        email: { type: Type.STRING, description: 'Contact email if present, else empty string.' },
        summary: { type: Type.STRING, description: 'Polished 2-3 sentence portfolio bio written in first person based strictly on the resume.' },
        availabilityBadge: { type: Type.STRING, description: 'Short status like Open to opportunities or Available for 2026 roles.' },
        links: {
          type: Type.OBJECT,
          properties: {
            github: { type: Type.STRING },
            linkedin: { type: Type.STRING },
            website: { type: Type.STRING },
            twitter: { type: Type.STRING },
          },
          required: ['github', 'linkedin', 'website', 'twitter'],
        },
      },
      required: ['fullName', 'headline', 'location', 'email', 'summary', 'availabilityBadge', 'links'],
    },
    experience: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          company: { type: Type.STRING },
          role: { type: Type.STRING },
          startDate: { type: Type.STRING },
          endDate: { type: Type.STRING },
          location: { type: Type.STRING },
          highlights: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
        },
        required: ['company', 'role', 'startDate', 'endDate', 'location', 'highlights'],
      },
    },
    projects: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          tagline: { type: Type.STRING, description: 'Concise 6-12 word subtitle summarizing what the project does.' },
          description: { type: Type.STRING, description: 'Clear 2-3 sentence project overview with impact and technical highlights.' },
          techStack: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          liveUrl: { type: Type.STRING },
          repoUrl: { type: Type.STRING },
          featured: { type: Type.BOOLEAN },
        },
        required: ['name', 'tagline', 'description', 'techStack', 'liveUrl', 'repoUrl', 'featured'],
      },
    },
    education: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          school: { type: Type.STRING },
          degree: { type: Type.STRING },
          year: { type: Type.STRING },
        },
        required: ['school', 'degree', 'year'],
      },
    },
    skills: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          category: { type: Type.STRING, description: 'Logical grouping such as Languages, Frameworks, Cloud & Data, Design.' },
          items: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
        },
        required: ['category', 'items'],
      },
    },
  },
  required: ['basics', 'experience', 'projects', 'education', 'skills'],
};

const SYSTEM_INSTRUCTION = `You are a precision resume parser and portfolio copy editor.
Extract every factual detail from the provided resume (PDF or plain text) into the requested JSON schema.
Rules:
1. Never invent companies, degrees, metrics, or URLs that are not in the resume.
2. Write the "summary" in clean, confident first-person prose suitable for a personal portfolio website (2-3 sentences).
3. If the resume has projects, craft a punchy 6-12 word "tagline" for each project and mark the top 1-2 projects as featured: true.
4. Group technical and domain skills cleanly into 2-4 logical categories.
5. For any missing optional URL or field, return an empty string "".
6. Keep bullet highlights crisp, impact-focused, and free of raw PDF line-break artifacts.`;

function normalizeParsedResume(raw: Record<string, unknown>): ResumeData {
  const basicsRaw = (raw.basics as Record<string, unknown>) || {};
  const linksRaw = (basicsRaw.links as Record<string, unknown>) || {};

  const experienceRaw = Array.isArray(raw.experience) ? raw.experience : [];
  const projectsRaw = Array.isArray(raw.projects) ? raw.projects : [];
  const educationRaw = Array.isArray(raw.education) ? raw.education : [];
  const skillsRaw = Array.isArray(raw.skills) ? raw.skills : [];

  const candidate: ResumeData = {
    basics: {
      fullName: String(basicsRaw.fullName || 'Your Name').slice(0, 120),
      headline: String(basicsRaw.headline || 'Builder & Technologist').slice(0, 200),
      location: String(basicsRaw.location || '').slice(0, 120),
      email: String(basicsRaw.email || '').slice(0, 160),
      summary: String(basicsRaw.summary || '').slice(0, 2000),
      availabilityBadge: String(basicsRaw.availabilityBadge || 'Open to opportunities').slice(0, 100),
      avatarUrl: '',
      links: {
        github: sanitizeUrl(String(linksRaw.github || '')),
        linkedin: sanitizeUrl(String(linksRaw.linkedin || '')),
        website: sanitizeUrl(String(linksRaw.website || '')),
        twitter: sanitizeUrl(String(linksRaw.twitter || '')),
      },
    },
    experience: experienceRaw.slice(0, 20).map((item, idx) => {
      const e = (item as Record<string, unknown>) || {};
      const highlights = Array.isArray(e.highlights)
        ? e.highlights.map((h) => String(h).trim().slice(0, 500)).filter(Boolean).slice(0, 12)
        : [];
      return {
        id: `exp-${idx + 1}-${crypto.randomBytes(3).toString('hex')}`,
        company: String(e.company || '').slice(0, 140),
        role: String(e.role || '').slice(0, 140),
        startDate: String(e.startDate || '').slice(0, 60),
        endDate: String(e.endDate || 'Present').slice(0, 60),
        location: String(e.location || '').slice(0, 100),
        highlights,
      };
    }).filter((e) => e.company || e.role),
    projects: projectsRaw.slice(0, 20).map((item, idx) => {
      const p = (item as Record<string, unknown>) || {};
      const techStack = Array.isArray(p.techStack)
        ? p.techStack.map((t) => String(t).trim().slice(0, 60)).filter(Boolean).slice(0, 16)
        : [];
      return {
        id: `proj-${idx + 1}-${crypto.randomBytes(3).toString('hex')}`,
        name: String(p.name || '').slice(0, 140),
        tagline: String(p.tagline || '').slice(0, 220),
        description: String(p.description || '').slice(0, 2000),
        techStack,
        liveUrl: sanitizeUrl(String(p.liveUrl || '')),
        repoUrl: sanitizeUrl(String(p.repoUrl || '')),
        coverImage: '',
        featured: Boolean(p.featured ?? idx < 2),
      };
    }).filter((p) => p.name),
    education: educationRaw.slice(0, 10).map((item, idx) => {
      const ed = (item as Record<string, unknown>) || {};
      return {
        id: `edu-${idx + 1}-${crypto.randomBytes(3).toString('hex')}`,
        school: String(ed.school || '').slice(0, 160),
        degree: String(ed.degree || '').slice(0, 180),
        year: String(ed.year || '').slice(0, 60),
      };
    }).filter((ed) => ed.school || ed.degree),
    skills: skillsRaw.slice(0, 12).map((item, idx) => {
      const s = (item as Record<string, unknown>) || {};
      const items = Array.isArray(s.items)
        ? s.items.map((x) => String(x).trim().slice(0, 60)).filter(Boolean).slice(0, 24)
        : [];
      return {
        id: `skill-${idx + 1}-${crypto.randomBytes(3).toString('hex')}`,
        category: String(s.category || 'Core Skills').slice(0, 80),
        items,
      };
    }).filter((s) => s.items.length > 0),
  };

  return ResumeDataSchema.parse(candidate);
}

export async function parseResumeWithGemini(input: {
  pdfBase64?: string;
  text?: string;
}): Promise<ResumeData> {
  const ai = getGeminiClient();

  const parts: Array<{ inlineData: { mimeType: string; data: string } } | { text: string }> = [];
  if (input.pdfBase64) {
    parts.push({
      inlineData: {
        mimeType: 'application/pdf',
        data: input.pdfBase64,
      },
    });
    parts.push({
      text: 'Parse this PDF resume completely into the structured JSON portfolio schema.',
    });
  } else if (input.text) {
    parts.push({
      text: `Parse the following resume text completely into the structured JSON portfolio schema:\n\n${input.text}`,
    });
  } else {
    throw new Error('Provide either a PDF resume file or pasted resume text.');
  }

  const modelsToTry = [MODEL_NAME, 'gemini-3.1-flash-lite'];
  let lastError: unknown;
  let sawQuotaError = false;

  for (const model of modelsToTry) {
    const maxAttempts = model === 'gemini-3.1-flash-lite' ? 3 : 2;
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: { parts },
          config: {
            systemInstruction: SYSTEM_INSTRUCTION,
            responseMimeType: 'application/json',
            responseSchema: RESUME_RESPONSE_SCHEMA,
            ...(model === MODEL_NAME
              ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
              : {}),
          },
        });

        const rawText = (response.text ?? '').trim();
        if (!rawText) {
          throw new Error('The AI parser returned an empty response. Please try again.');
        }

        const parsedJson = JSON.parse(rawText) as Record<string, unknown>;
        return normalizeParsedResume(parsedJson);
      } catch (err) {
        lastError = err;
        const msg = err instanceof Error ? err.message : String(err);
        if (
          msg.includes('INVALID_ARGUMENT') ||
          msg.includes('API_KEY_INVALID') ||
          msg.includes('PERMISSION_DENIED')
        ) {
          throw err;
        }
        if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) {
          sawQuotaError = true;
          break; // Move directly to fallback model instead of retrying exhausted quota
        }
        if (attempt < maxAttempts - 1) {
          const backoffMs = 800 * (attempt + 1);
          await new Promise((r) => setTimeout(r, backoffMs));
        }
      }
    }
  }

  if (sawQuotaError) {
    const quotaErr = new Error(
      'RESOURCE_EXHAUSTED: Free-tier daily Gemini quota reached on Gemini 4 Flash and fallback model is temporarily busy.'
    );
    quotaErr.name = 'GeminiQuotaError';
    throw quotaErr;
  }

  throw lastError instanceof Error
    ? lastError
    : new Error('Unable to parse resume right now. Please try again.');
}
