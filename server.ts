import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import multer from 'multer';
import { parseResumeWithGemini } from './server/gemini.ts';
import { portfolioStore } from './server/store.ts';

const PORT = Number(process.env.PORT) || 3000;
const MAX_PDF_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_TEXT_CHARS = 50_000;

// Lightweight in-memory sliding window rate limiter for AI parsing
const parseHits = new Map<string, number[]>();
const PARSE_WINDOW_MS = 15 * 60 * 1000;
const PARSE_MAX_REQUESTS = 15;

function checkParseRateLimit(ip: string): { allowed: boolean; retryAfterSec?: number } {
  const now = Date.now();
  const timestamps = (parseHits.get(ip) || []).filter((t) => now - t < PARSE_WINDOW_MS);
  if (timestamps.length >= PARSE_MAX_REQUESTS) {
    const oldest = timestamps[0];
    const retryAfterSec = Math.ceil((PARSE_WINDOW_MS - (now - oldest)) / 1000);
    parseHits.set(ip, timestamps);
    return { allowed: false, retryAfterSec };
  }
  timestamps.push(now);
  parseHits.set(ip, timestamps);
  return { allowed: true };
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_PDF_BYTES,
    files: 1,
  },
});

async function createServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Parse uploaded PDF or pasted resume text via server-side Gemini API
  app.post('/api/parse-resume', (req, res, next) => {
    const contentType = req.headers['content-type'] || '';
    if (contentType.includes('multipart/form-data')) {
      upload.single('file')(req, res, (err) => {
        if (err) {
          if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
            res.status(400).json({ error: 'PDF file exceeds the 5 MB size limit.' });
            return;
          }
          res.status(400).json({ error: 'Could not read the uploaded file.' });
          return;
        }
        next();
      });
    } else {
      next();
    }
  }, async (req, res) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    const rate = checkParseRateLimit(clientIp);
    if (!rate.allowed) {
      res.status(429).json({
        error: `Too many resume parses in a short time. Please try again in ${rate.retryAfterSec} seconds.`,
      });
      return;
    }

    try {
      if (req.file) {
        const buf = req.file.buffer;
        const isPdfMagic = buf.length >= 5 && buf.subarray(0, 5).toString('ascii') === '%PDF-';
        if (req.file.mimetype !== 'application/pdf' && !isPdfMagic) {
          res.status(400).json({ error: 'Please upload a valid PDF document (.pdf).' });
          return;
        }
        const pdfBase64 = buf.toString('base64');
        const resume = await parseResumeWithGemini({ pdfBase64 });
        res.json({ resume });
        return;
      }

      const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
      if (!text || text.length < 25) {
        res.status(400).json({ error: 'Please paste at least a short resume (25+ characters) or upload a PDF file.' });
        return;
      }
      if (text.length > MAX_TEXT_CHARS) {
        res.status(400).json({ error: 'Resume text is too long. Please keep it under 50,000 characters.' });
        return;
      }

      const resume = await parseResumeWithGemini({ text });
      res.json({ resume });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to parse resume.';
      if (message.includes('API_KEY_INVALID') || message.includes('PERMISSION_DENIED') || message.includes('GEMINI_API_KEY')) {
        console.warn('Gemini API key configuration required.');
        res.status(500).json({
          error: 'AI parsing service is not configured. Check your Gemini API key in Settings > Secrets.',
        });
        return;
      }
      if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
        console.warn('Gemini API free-tier quota limit reached.');
        res.status(429).json({
          error:
            'Free-tier daily Gemini API quota has been reached. Select a billing-enabled API key in Settings > Secrets for higher limits, or try again after the daily reset.',
        });
        return;
      }
      if (message.includes('UNAVAILABLE') || message.includes('503') || message.includes('high demand')) {
        console.warn('Gemini API temporarily experiencing high demand.');
        res.status(429).json({
          error: 'The AI resume parser is temporarily experiencing high demand. Please wait a few seconds and try again.',
        });
        return;
      }
      if (message.includes('INVALID_ARGUMENT') || message.includes('corrupted') || message.includes('malformed')) {
        console.warn('Uploaded PDF could not be parsed by Gemini.');
        res.status(400).json({
          error: 'This PDF could not be read. Try exporting a fresh PDF or switch to the Paste Text tab.',
        });
        return;
      }
      console.error('Unexpected resume parsing error:', err);
      res.status(500).json({ error: 'Failed to parse resume. Please try again or paste your resume text.' });
    }
  });

  // Check slug availability
  app.get('/api/portfolios/:slug/availability', (req, res) => {
    const slug = String(req.params.slug || '').trim().toLowerCase();
    const check = portfolioStore.validateSlug(slug);
    if (!check.valid) {
      res.json({ available: false, valid: false, reason: check.reason });
      return;
    }
    const available = portfolioStore.isAvailable(slug);
    res.json({
      available,
      valid: true,
      reason: available ? undefined : 'Already claimed — enter its Private Edit Key to update, or try another handle.',
    });
  });

  // Fetch a published portfolio
  app.get('/api/portfolios/:slug', (req, res) => {
    const slug = String(req.params.slug || '').trim().toLowerCase();
    const portfolio = portfolioStore.getPublic(slug);
    if (!portfolio) {
      res.status(404).json({ error: 'Portfolio not found.' });
      return;
    }
    res.json({ portfolio });
  });

  // Increment view counter for a public portfolio
  app.post('/api/portfolios/:slug/view', (req, res) => {
    const slug = String(req.params.slug || '').trim().toLowerCase();
    const views = portfolioStore.incrementViews(slug);
    if (views === null) {
      res.status(404).json({ error: 'Portfolio not found.' });
      return;
    }
    res.json({ views });
  });

  // Publish a new portfolio or update an existing one with Bearer editToken
  app.post('/api/portfolios', (req, res) => {
    const authHeader = req.headers.authorization || '';
    const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const bodyToken = typeof req.body?.editToken === 'string' ? req.body.editToken.trim() : '';
    const editToken = bearerToken || bodyToken || undefined;

    const result = portfolioStore.publishOrUpdate({
      slug: String(req.body?.slug || ''),
      resume: req.body?.resume,
      style: req.body?.style,
      editToken,
    });

    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }

    res.status(result.created ? 201 : 200).json({
      portfolio: result.portfolio,
      created: result.created,
      editToken: result.editToken,
    });
  });

  // Never let unmatched /api routes fall through to SPA index.html
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  // Always return JSON for Express middleware errors on /api routes
  app.use((err: unknown, req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (req.path.startsWith('/api')) {
      console.error('API middleware error:', err);
      const status = typeof (err as { status?: number })?.status === 'number' ? (err as { status: number }).status : 500;
      res.status(status).json({ error: 'Request could not be processed by the server.' });
      return;
    }
    next(err);
  });

  // Frontend serving: Vite middlewares in dev, built dist in production
  const isProd = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(process.cwd(), 'dist');

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distDir));
    app.use((_req, res) => {
      const indexPath = path.resolve(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found. Run npm run build.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FolioCraft server running on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start FolioCraft server:', err);
  process.exit(1);
});
