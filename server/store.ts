import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  PortfolioStyleSchema,
  RESERVED_SLUGS,
  ResumeDataSchema,
  SAMPLE_RESUME,
  SAMPLE_STYLE,
  SLUG_REGEX,
} from '../src/types/portfolio.ts';
import type {
  PortfolioStyle,
  PublishedPortfolioPublic,
  ResumeData,
} from '../src/types/portfolio.ts';

interface StoredPortfolioRecord {
  slug: string;
  resume: ResumeData;
  style: PortfolioStyle;
  views: number;
  editTokenSalt: string;
  editTokenHash: string;
  createdAt: string;
  updatedAt: string;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DATA_FILE = path.resolve(DATA_DIR, 'portfolios.json');

function ensureStorageDir() {
  if (!DATA_FILE.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid storage path configuration.');
  }
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function hashToken(token: string, salt: string): string {
  return crypto.scryptSync(token, salt, 64).toString('hex');
}

function verifyToken(token: string, salt: string, expectedHash: string): boolean {
  const actualBuf = Buffer.from(hashToken(token, salt), 'hex');
  const expectedBuf = Buffer.from(expectedHash, 'hex');
  if (actualBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

class PortfolioStore {
  private records = new Map<string, StoredPortfolioRecord>();

  constructor() {
    this.loadFromDisk();
    this.seedShowcaseIfEmpty();
  }

  private loadFromDisk() {
    ensureStorageDir();
    if (!fs.existsSync(DATA_FILE)) return;
    try {
      const raw = fs.readFileSync(DATA_FILE, 'utf8');
      const parsed = JSON.parse(raw) as Record<string, StoredPortfolioRecord>;
      for (const [slug, record] of Object.entries(parsed)) {
        if (SLUG_REGEX.test(slug) && record && typeof record === 'object') {
          this.records.set(slug, record);
        }
      }
    } catch (err) {
      console.error('Failed to load portfolios store, starting fresh:', err);
    }
  }

  private persistToDisk() {
    ensureStorageDir();
    const obj: Record<string, StoredPortfolioRecord> = {};
    for (const [k, v] of this.records.entries()) {
      obj[k] = v;
    }
    const tmpFile = `${DATA_FILE}.${process.pid}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(obj, null, 2), 'utf8');
    fs.renameSync(tmpFile, DATA_FILE);
  }

  private seedShowcaseIfEmpty() {
    if (!this.records.has('elena-vance')) {
      const salt = crypto.randomBytes(16).toString('hex');
      const randomDemoSecret = crypto.randomBytes(24).toString('hex');
      const now = new Date().toISOString();
      this.records.set('elena-vance', {
        slug: 'elena-vance',
        resume: SAMPLE_RESUME,
        style: SAMPLE_STYLE,
        views: 128,
        editTokenSalt: salt,
        editTokenHash: hashToken(randomDemoSecret, salt),
        createdAt: now,
        updatedAt: now,
      });
      this.persistToDisk();
    }
  }

  public validateSlug(slug: string): { valid: boolean; reason?: string } {
    const clean = slug.trim().toLowerCase();
    if (!SLUG_REGEX.test(clean)) {
      return {
        valid: false,
        reason: 'Use 3 to 40 lowercase letters, numbers, or hyphens (cannot start or end with a hyphen).',
      };
    }
    if (RESERVED_SLUGS.has(clean)) {
      return {
        valid: false,
        reason: `"${clean}" is reserved. Please pick another handle.`,
      };
    }
    return { valid: true };
  }

  public isAvailable(slug: string): boolean {
    const clean = slug.trim().toLowerCase();
    return !this.records.has(clean) && !RESERVED_SLUGS.has(clean);
  }

  public getPublic(slug: string): PublishedPortfolioPublic | null {
    const clean = slug.trim().toLowerCase();
    const rec = this.records.get(clean);
    if (!rec) return null;
    return {
      slug: rec.slug,
      resume: rec.resume,
      style: rec.style,
      views: rec.views,
      createdAt: rec.createdAt,
      updatedAt: rec.updatedAt,
    };
  }

  public incrementViews(slug: string): number | null {
    const clean = slug.trim().toLowerCase();
    const rec = this.records.get(clean);
    if (!rec) return null;
    rec.views += 1;
    this.persistToDisk();
    return rec.views;
  }

  public publishOrUpdate(params: {
    slug: string;
    resume: ResumeData;
    style: PortfolioStyle;
    editToken?: string;
  }): {
    ok: true;
    portfolio: PublishedPortfolioPublic;
    created: boolean;
    editToken?: string;
  } | {
    ok: false;
    status: number;
    error: string;
  } {
    const cleanSlug = params.slug.trim().toLowerCase();
    const slugCheck = this.validateSlug(cleanSlug);
    if (!slugCheck.valid) {
      return { ok: false, status: 400, error: slugCheck.reason || 'Invalid slug.' };
    }

    const parsedResume = ResumeDataSchema.safeParse(params.resume);
    if (!parsedResume.success) {
      return { ok: false, status: 400, error: 'Resume data validation failed. Please check field lengths.' };
    }

    const parsedStyle = PortfolioStyleSchema.safeParse(params.style);
    if (!parsedStyle.success) {
      return { ok: false, status: 400, error: 'Invalid portfolio theme configuration.' };
    }

    const existing = this.records.get(cleanSlug);
    const now = new Date().toISOString();

    if (existing) {
      if (!params.editToken || !verifyToken(params.editToken, existing.editTokenSalt, existing.editTokenHash)) {
        return {
          ok: false,
          status: 401,
          error: 'This URL handle is already claimed. Provide its Private Edit Key to update it, or choose a new handle.',
        };
      }

      existing.resume = parsedResume.data;
      existing.style = parsedStyle.data;
      existing.updatedAt = now;
      this.persistToDisk();

      return {
        ok: true,
        created: false,
        portfolio: {
          slug: existing.slug,
          resume: existing.resume,
          style: existing.style,
          views: existing.views,
          createdAt: existing.createdAt,
          updatedAt: existing.updatedAt,
        },
      };
    }

    const newEditToken = `fc_${crypto.randomBytes(20).toString('hex')}`;
    const salt = crypto.randomBytes(16).toString('hex');
    const newRecord: StoredPortfolioRecord = {
      slug: cleanSlug,
      resume: parsedResume.data,
      style: parsedStyle.data,
      views: 0,
      editTokenSalt: salt,
      editTokenHash: hashToken(newEditToken, salt),
      createdAt: now,
      updatedAt: now,
    };

    this.records.set(cleanSlug, newRecord);
    this.persistToDisk();

    return {
      ok: true,
      created: true,
      editToken: newEditToken,
      portfolio: {
        slug: newRecord.slug,
        resume: newRecord.resume,
        style: newRecord.style,
        views: newRecord.views,
        createdAt: newRecord.createdAt,
        updatedAt: newRecord.updatedAt,
      },
    };
  }
}

export const portfolioStore = new PortfolioStore();
