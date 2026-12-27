import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEFAULT_SITE_CONTENT, type ContactMessage, type SiteContent } from './src/data/parsfolioData.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, 'data');
const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const CONTENT_FILE = path.resolve(DATA_DIR, 'site-content.json');
const MESSAGES_FILE = path.resolve(DATA_DIR, 'messages.json');
const ADMIN_FILE = path.resolve(DATA_DIR, 'admin.json');

fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;

type AdminRecord = {
  username: string;
  salt: string;
  hash: string;
  updatedAt: string;
};

type SessionRecord = {
  username: string;
  expiresAt: number;
};

const sessions = new Map<string, SessionRecord>();
const loginAttempts = new Map<string, { count: number; resetAt: number }>();
const messageAttempts = new Map<string, { count: number; resetAt: number }>();

function readJson<T>(filePath: string, fallback: T): T {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    const raw = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJsonAtomic(filePath: string, data: unknown): void {
  const dir = path.dirname(filePath);
  fs.mkdirSync(dir, { recursive: true });
  const tmpPath = `${filePath}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmpPath, filePath);
}

function hashPassword(password: string, saltHex?: string): { salt: string; hash: string } {
  const salt = saltHex ?? crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function safeEqualText(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf-8');
  const bufB = Buffer.from(b, 'utf-8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function safeEqualHex(a: string, b: string): boolean {
  try {
    const bufA = Buffer.from(a, 'hex');
    const bufB = Buffer.from(b, 'hex');
    if (bufA.length !== bufB.length || bufA.length === 0) return false;
    return crypto.timingSafeEqual(bufA, bufB);
  } catch {
    return false;
  }
}

function getEnvAdmin(): { username: string; password: string } | null {
  const password = (process.env.ADMIN_PASSWORD || '').trim();
  if (!password) return null;
  const username = (process.env.ADMIN_USERNAME || 'admin').trim();
  return { username, password };
}

function getStoredAdmin(): AdminRecord | null {
  if (!fs.existsSync(ADMIN_FILE)) return null;
  const rec = readJson<AdminRecord | null>(ADMIN_FILE, null);
  if (!rec || !rec.username || !rec.salt || !rec.hash) return null;
  return rec;
}

function checkRateLimit(
  store: Map<string, { count: number; resetAt: number }>,
  key: string,
  maxCount: number,
  windowMs: number
): boolean {
  const now = Date.now();
  const entry = store.get(key);
  if (!entry || now > entry.resetAt) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxCount) return false;
  entry.count += 1;
  return true;
}

function isSafeStringUrl(value: string, allowMailto: boolean): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;
  if (trimmed.startsWith('#')) return allowMailto;
  try {
    const u = new URL(trimmed);
    if (u.protocol === 'https:' || u.protocol === 'http:') return true;
    if (allowMailto && u.protocol === 'mailto:') return true;
    return false;
  } catch {
    return false;
  }
}

function sanitizeContentTree(value: unknown, keyName = ''): unknown {
  if (typeof value === 'string') {
    const capped = value.slice(0, 6000);
    if (
      keyName === 'heroImage' ||
      keyName === 'siteIcon' ||
      keyName === 'image' ||
      keyName === 'images' ||
      keyName === 'avatar' ||
      keyName === 'icon' ||
      keyName === 'cvUrl'
    ) {
      return isSafeStringUrl(capped, false) ? capped.trim() : '';
    }
    if (keyName === 'cvFileName') {
      return capped.replace(/[\r\n\0/\\]+/g, ' ').trim().slice(0, 140);
    }
    if (keyName === 'href') {
      return isSafeStringUrl(capped, true) ? capped.trim() : '#';
    }
    return capped;
  }
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'boolean') return value;
  if (Array.isArray(value)) {
    return value.slice(0, 200).map((item) => sanitizeContentTree(item, keyName));
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
      out[k] = sanitizeContentTree(v, k);
    }
    return out;
  }
  return '';
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function serializeForScriptTag(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

function injectInitialContentHtml(html: string, content: SiteContent): string {
  let out = html;
  const brandFa = content.siteInfo?.fa?.brand?.trim();
  if (brandFa) {
    const escapedTitle = escapeHtmlAttr(brandFa);
    out = out.replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${escapedTitle}</title>`);
    out = out.replace(
      /<meta\s+property=["']og:title["'][^>]*>/i,
      () => `<meta property="og:title" content="${escapedTitle}" />`
    );
  }
  const rawIcon = typeof content.siteIcon === 'string' ? content.siteIcon.trim() : '';
  const iconTags =
    rawIcon && isSafeStringUrl(rawIcon, false)
      ? `<link rel="icon" href="${escapeHtmlAttr(rawIcon)}" data-pf-favicon="true" />\n    <link rel="apple-touch-icon" href="${escapeHtmlAttr(rawIcon)}" data-pf-favicon="true" />`
      : '';
  const payloadScript = `<script id="pf-initial-content" type="application/json">${serializeForScriptTag(content)}</script>`;
  const injection = [iconTags, payloadScript].filter(Boolean).join('\n    ');
  if (out.includes('</head>')) {
    out = out.replace('</head>', () => `    ${injection}\n  </head>`);
  }
  return out;
}

function getBearerToken(req: Request): string {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) return '';
  return auth.slice(7).trim();
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = getBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const session = sessions.get(token);
  if (!session || Date.now() > session.expiresAt) {
    if (session) sessions.delete(token);
    res.status(401).json({ error: 'Session expired. Please sign in again.' });
    return;
  }
  (req as Request & { adminUser?: string }).adminUser = session.username;
  next();
}

function createSession(username: string): string {
  const now = Date.now();
  for (const [tok, rec] of sessions.entries()) {
    if (now > rec.expiresAt) sessions.delete(tok);
  }
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, { username, expiresAt: now + SESSION_TTL_MS });
  return token;
}

function detectImageExtension(buffer: Buffer, mime: string): string | null {
  if (mime === 'image/png' && buffer.length >= 8) {
    const pngSig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    if (buffer.subarray(0, 8).equals(pngSig)) return 'png';
  }
  if ((mime === 'image/jpeg' || mime === 'image/jpg') && buffer.length >= 3) {
    if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'jpg';
  }
  if (mime === 'image/webp' && buffer.length >= 12) {
    if (
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    ) {
      return 'webp';
    }
  }
  if (mime === 'image/gif' && buffer.length >= 6) {
    const hdr = buffer.subarray(0, 6).toString('ascii');
    if (hdr === 'GIF87a' || hdr === 'GIF89a') return 'gif';
  }
  if ((mime === 'image/x-icon' || mime === 'image/vnd.microsoft.icon') && buffer.length >= 6) {
    if (buffer[0] === 0x00 && buffer[1] === 0x00 && buffer[2] === 0x01 && buffer[3] === 0x00) {
      return 'ico';
    }
  }
  return null;
}

function detectResumeExtension(buffer: Buffer, mime: string): string | null {
  if (mime === 'application/pdf' && buffer.length >= 5) {
    if (buffer.subarray(0, 5).toString('ascii') === '%PDF-') return 'pdf';
    return null;
  }
  return detectImageExtension(buffer, mime);
}

function cleanDownloadFileName(raw: unknown, ext: string): string {
  const base = typeof raw === 'string' ? raw.replace(/[\r\n\0/\\"'<>]+/g, ' ').trim() : '';
  const withoutExt = base.replace(/\.[a-z0-9]{1,8}$/i, '').trim().slice(0, 100);
  return `${withoutExt || 'resume'}.${ext}`;
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Protected: upload validated resume file (PDF, PNG, JPG, WebP; max 8MB)
  // Mounted before the global 6mb JSON parser so other routes keep the tighter limit.
  app.post('/api/admin/upload-resume', requireAdmin, express.json({ limit: '12mb' }), (req, res) => {
    const body = req.body as Record<string, unknown>;
    const dataUrl = typeof body?.dataUrl === 'string' ? body.dataUrl : '';
    const match = /^data:(application\/pdf|image\/(?:png|jpeg|jpg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(
      dataUrl
    );
    if (!match) {
      res.status(400).json({ error: 'Only PDF, PNG, JPG, and WebP resume files are allowed.' });
      return;
    }
    const mime = match[1];
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length === 0 || buffer.length > 8 * 1024 * 1024) {
      res.status(400).json({ error: 'Resume file must be smaller than 8 MB.' });
      return;
    }
    const ext = detectResumeExtension(buffer, mime);
    if (!ext) {
      res.status(400).json({ error: 'Invalid or corrupted resume file.' });
      return;
    }
    const filename = `${crypto.randomUUID()}.${ext}`;
    const targetPath = path.resolve(UPLOADS_DIR, filename);
    if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid upload destination.' });
      return;
    }
    fs.writeFileSync(targetPath, buffer);
    const fileName = cleanDownloadFileName(body?.fileName, ext);
    res.status(201).json({ ok: true, url: `/uploads/${filename}?download=1`, fileName });
  });

  app.use(express.json({ limit: '6mb' }));

  // Safely serve uploaded images and resume files with strict path confinement
  app.get('/uploads/:filename', (req, res) => {
    const name = req.params.filename;
    if (!/^[a-f0-9-]{8,64}\.(png|jpg|webp|gif|ico|pdf)$/.test(name)) {
      res.status(400).end();
      return;
    }
    const resolved = path.resolve(UPLOADS_DIR, name);
    if (!resolved.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(resolved)) {
      res.status(404).end();
      return;
    }
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    const isPdf = name.endsWith('.pdf');
    if (isPdf || req.query.download === '1') {
      const ext = path.extname(name).slice(1) || 'bin';
      res.setHeader('Content-Disposition', `attachment; filename="resume.${ext}"`);
    }
    res.sendFile(resolved);
  });

  // Public: read site content
  app.get('/api/content', (_req, res) => {
    const saved = readJson<SiteContent | null>(CONTENT_FILE, null);
    res.setHeader('Cache-Control', 'no-store');
    res.json(saved ?? DEFAULT_SITE_CONTENT);
  });

  // Public: submit contact form message
  app.post('/api/messages', (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(messageAttempts, ip, 12, 10 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many messages. Please try again later.' });
      return;
    }
    const body = req.body as Record<string, unknown>;
    const name = typeof body?.name === 'string' ? body.name.trim().slice(0, 120) : '';
    const phone = typeof body?.phone === 'string' ? body.phone.trim().slice(0, 32) : '';
    const email = typeof body?.email === 'string' ? body.email.trim().slice(0, 180) : '';
    const subject = typeof body?.subject === 'string' ? body.subject.trim().slice(0, 200) : '';
    const message = typeof body?.message === 'string' ? body.message.trim().slice(0, 4000) : '';

    if (!name || !phone || !message) {
      res.status(400).json({ error: 'Name, phone number, and message are required.' });
      return;
    }
    const normalizedPhone = phone
      .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
      .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
    if (!/^[0-9+\-\s()]{6,32}$/.test(normalizedPhone) || normalizedPhone.replace(/\D/g, '').length < 6) {
      res.status(400).json({ error: 'Please provide a valid phone number.' });
      return;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }

    const messages = readJson<ContactMessage[]>(MESSAGES_FILE, []);
    const newMsg: ContactMessage = {
      id: crypto.randomUUID(),
      name,
      phone,
      email,
      subject,
      message,
      createdAt: new Date().toISOString(),
      read: false,
    };
    messages.unshift(newMsg);
    writeJsonAtomic(MESSAGES_FILE, messages.slice(0, 500));
    res.status(201).json({ ok: true, id: newMsg.id });
  });

  // Public: auth status (never leaks credentials)
  app.get('/api/auth/status', (req, res) => {
    const envAdmin = getEnvAdmin();
    const stored = getStoredAdmin();
    const needsSetup = !envAdmin && !stored;
    const token = getBearerToken(req);
    const session = token ? sessions.get(token) : undefined;
    const authenticated = Boolean(session && Date.now() <= session.expiresAt);
    res.json({
      needsSetup,
      envManaged: Boolean(envAdmin),
      authenticated,
      username: authenticated && session ? session.username : null,
    });
  });

  // One-time first-run admin setup (only allowed when env password is unset AND no hash exists)
  app.post('/api/auth/setup', (req, res) => {
    if (getEnvAdmin() || getStoredAdmin()) {
      res.status(409).json({ error: 'Admin account is already configured.' });
      return;
    }
    const body = req.body as Record<string, unknown>;
    const username = typeof body?.username === 'string' ? body.username.trim().slice(0, 64) : '';
    const password = typeof body?.password === 'string' ? body.password : '';
    if (username.length < 3 || !/^[a-zA-Z0-9._-]+$/.test(username)) {
      res.status(400).json({
        error: 'Username must be at least 3 characters (letters, numbers, ., _, -).',
      });
      return;
    }
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({ error: 'Password must be between 6 and 128 characters.' });
      return;
    }
    const { salt, hash } = hashPassword(password);
    const record: AdminRecord = {
      username,
      salt,
      hash,
      updatedAt: new Date().toISOString(),
    };
    writeJsonAtomic(ADMIN_FILE, record);
    const token = createSession(username);
    res.status(201).json({ ok: true, token, username, envManaged: false });
  });

  // Login with username and password
  app.post('/api/auth/login', (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(loginAttempts, ip, 12, 10 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many login attempts. Please wait a few minutes.' });
      return;
    }
    const body = req.body as Record<string, unknown>;
    const username = typeof body?.username === 'string' ? body.username.trim() : '';
    const password = typeof body?.password === 'string' ? body.password : '';
    if (!username || !password) {
      res.status(400).json({ error: 'Username and password are required.' });
      return;
    }

    const envAdmin = getEnvAdmin();
    if (envAdmin) {
      if (safeEqualText(username, envAdmin.username) && safeEqualText(password, envAdmin.password)) {
        const token = createSession(envAdmin.username);
        res.json({ ok: true, token, username: envAdmin.username, envManaged: true });
        return;
      }
      res.status(401).json({ error: 'Invalid username or password.' });
      return;
    }

    const stored = getStoredAdmin();
    if (!stored) {
      res.status(409).json({ error: 'Admin setup required.' });
      return;
    }
    const candidate = hashPassword(password, stored.salt);
    if (safeEqualText(username, stored.username) && safeEqualHex(candidate.hash, stored.hash)) {
      const token = createSession(stored.username);
      res.json({ ok: true, token, username: stored.username, envManaged: false });
      return;
    }
    res.status(401).json({ error: 'Invalid username or password.' });
  });

  app.post('/api/auth/logout', (req, res) => {
    const token = getBearerToken(req);
    if (token) sessions.delete(token);
    res.json({ ok: true });
  });

  // Protected: update password (only when not env-managed)
  app.post('/api/admin/password', requireAdmin, (req, res) => {
    if (getEnvAdmin()) {
      res.status(400).json({
        error: 'Credentials are managed via environment secrets (ADMIN_USERNAME / ADMIN_PASSWORD).',
      });
      return;
    }
    const stored = getStoredAdmin();
    if (!stored) {
      res.status(404).json({ error: 'Admin record not found.' });
      return;
    }
    const body = req.body as Record<string, unknown>;
    const currentPassword = typeof body?.currentPassword === 'string' ? body.currentPassword : '';
    const newPassword = typeof body?.newPassword === 'string' ? body.newPassword : '';
    const newUsername =
      typeof body?.newUsername === 'string' && body.newUsername.trim()
        ? body.newUsername.trim().slice(0, 64)
        : stored.username;

    const candidate = hashPassword(currentPassword, stored.salt);
    if (!safeEqualHex(candidate.hash, stored.hash)) {
      res.status(401).json({ error: 'Current password is incorrect.' });
      return;
    }
    if (newPassword.length < 6 || newPassword.length > 128) {
      res.status(400).json({ error: 'New password must be between 6 and 128 characters.' });
      return;
    }
    if (!/^[a-zA-Z0-9._-]{3,64}$/.test(newUsername)) {
      res.status(400).json({ error: 'Invalid username format.' });
      return;
    }
    const { salt, hash } = hashPassword(newPassword);
    writeJsonAtomic(ADMIN_FILE, {
      username: newUsername,
      salt,
      hash,
      updatedAt: new Date().toISOString(),
    });
    res.json({ ok: true, username: newUsername });
  });

  // Protected: save full site content
  app.put('/api/admin/content', requireAdmin, (req, res) => {
    const incoming = req.body;
    if (!incoming || typeof incoming !== 'object' || Array.isArray(incoming)) {
      res.status(400).json({ error: 'Invalid content payload.' });
      return;
    }
    const sanitized = sanitizeContentTree(incoming) as SiteContent;
    if (!sanitized.siteInfo?.fa || !sanitized.siteInfo?.en) {
      res.status(400).json({ error: 'Missing required siteInfo fields.' });
      return;
    }
    writeJsonAtomic(CONTENT_FILE, sanitized);
    res.json({ ok: true, content: sanitized });
  });

  // Protected: reset content to default ParsFolio data
  app.post('/api/admin/reset', requireAdmin, (_req, res) => {
    writeJsonAtomic(CONTENT_FILE, DEFAULT_SITE_CONTENT);
    res.json({ ok: true, content: DEFAULT_SITE_CONTENT });
  });

  // Protected: upload validated raster image (PNG, JPG, WebP, GIF; max 4MB)
  app.post('/api/admin/upload', requireAdmin, (req, res) => {
    const body = req.body as Record<string, unknown>;
    const dataUrl = typeof body?.dataUrl === 'string' ? body.dataUrl : '';
    const match = /^data:(image\/(?:png|jpeg|jpg|webp|gif|x-icon|vnd\.microsoft\.icon));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({ error: 'Only PNG, JPG, WebP, GIF, and ICO images are allowed.' });
      return;
    }
    const mime = match[1];
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length === 0 || buffer.length > 4 * 1024 * 1024) {
      res.status(400).json({ error: 'Image must be smaller than 4 MB.' });
      return;
    }
    const ext = detectImageExtension(buffer, mime);
    if (!ext) {
      res.status(400).json({ error: 'Invalid or corrupted image file.' });
      return;
    }
    const filename = `${crypto.randomUUID()}.${ext}`;
    const targetPath = path.resolve(UPLOADS_DIR, filename);
    if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid upload destination.' });
      return;
    }
    fs.writeFileSync(targetPath, buffer);
    res.status(201).json({ ok: true, url: `/uploads/${filename}` });
  });

  // Protected: list messages
  app.get('/api/admin/messages', requireAdmin, (_req, res) => {
    const messages = readJson<ContactMessage[]>(MESSAGES_FILE, []);
    res.json({ messages });
  });

  // Protected: mark message read/unread
  app.patch('/api/admin/messages/:id', requireAdmin, (req, res) => {
    const id = req.params.id;
    const read = Boolean((req.body as Record<string, unknown>)?.read);
    const messages = readJson<ContactMessage[]>(MESSAGES_FILE, []);
    const target = messages.find((m) => m.id === id);
    if (!target) {
      res.status(404).json({ error: 'Message not found.' });
      return;
    }
    target.read = read;
    writeJsonAtomic(MESSAGES_FILE, messages);
    res.json({ ok: true, message: target });
  });

  // Protected: delete message
  app.delete('/api/admin/messages/:id', requireAdmin, (req, res) => {
    const id = req.params.id;
    const messages = readJson<ContactMessage[]>(MESSAGES_FILE, []);
    const next = messages.filter((m) => m.id !== id);
    if (next.length === messages.length) {
      res.status(404).json({ error: 'Message not found.' });
      return;
    }
    writeJsonAtomic(MESSAGES_FILE, next);
    res.json({ ok: true });
  });

  if (IS_PROD) {
    const distDir = path.resolve(__dirname, 'dist');
    const indexHtmlPath = path.join(distDir, 'index.html');
    app.use(express.static(distDir, { index: false }));
    app.get('*', (_req, res) => {
      const saved = readJson<SiteContent | null>(CONTENT_FILE, null) ?? DEFAULT_SITE_CONTENT;
      const rawHtml = fs.readFileSync(indexHtmlPath, 'utf-8');
      const html = injectInitialContentHtml(rawHtml, saved);
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Cache-Control', 'no-store');
      res.send(html);
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    const devIndexPath = path.resolve(__dirname, 'index.html');
    app.use(async (req, res, next) => {
      const pathname = req.path || '/';
      const accept = req.headers.accept || '';
      if (
        req.method !== 'GET' ||
        pathname.startsWith('/api/') ||
        pathname.startsWith('/uploads/') ||
        pathname.startsWith('/@') ||
        pathname.startsWith('/src/') ||
        pathname.startsWith('/assets/') ||
        pathname.startsWith('/node_modules/') ||
        path.extname(pathname) !== '' ||
        (!accept.includes('text/html') && !accept.includes('*/*'))
      ) {
        next();
        return;
      }
      try {
        const saved = readJson<SiteContent | null>(CONTENT_FILE, null) ?? DEFAULT_SITE_CONTENT;
        const rawHtml = fs.readFileSync(devIndexPath, 'utf-8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, rawHtml);
        const html = injectInitialContentHtml(transformed, saved);
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.setHeader('Cache-Control', 'no-store');
        res.status(200).end(html);
      } catch (err) {
        next(err);
      }
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
