import {
  DEFAULT_SITE_CONTENT,
  type ContactMessage,
  type SiteContent,
} from './src/data/parsfolioData.ts';

interface KVPutOptions {
  expirationTtl?: number;
  metadata?: Record<string, unknown>;
}

interface KVGetWithMetadataResult<T, M> {
  value: T | null;
  metadata: M | null;
}

interface WorkerKVNamespace {
  get(key: string, type: 'text'): Promise<string | null>;
  get(key: string, type: 'arrayBuffer'): Promise<ArrayBuffer | null>;
  getWithMetadata<M = Record<string, unknown>>(
    key: string,
    type: 'arrayBuffer'
  ): Promise<KVGetWithMetadataResult<ArrayBuffer, M>>;
  put(key: string, value: string | ArrayBuffer | Uint8Array, options?: KVPutOptions): Promise<void>;
  delete(key: string): Promise<void>;
}

interface WorkerAssetFetcher {
  fetch(input: Request | string): Promise<Response>;
}

interface Env {
  ASSETS: WorkerAssetFetcher;
  SITE_DATA?: WorkerKVNamespace;
  ADMIN_USERNAME?: string;
  ADMIN_PASSWORD?: string;
}

interface AdminRecord {
  username: string;
  salt: string;
  hash: string;
  updatedAt: string;
}

interface SessionRecord {
  username: string;
  expiresAt: number;
}

const KEY_CONTENT = 'site-content';
const KEY_MESSAGES = 'messages';
const KEY_ADMIN = 'admin';
const SESSION_PREFIX = 'session:';
const UPLOAD_PREFIX = 'upload:';
const SESSION_TTL_SECONDS = 12 * 60 * 60;
const SESSION_TTL_MS = SESSION_TTL_SECONDS * 1000;
const PBKDF2_ITERATIONS = 100_000;

const loginAttempts = new Map<string, { count: number; resetAt: number }>();
const messageAttempts = new Map<string, { count: number; resetAt: number }>();

const textEncoder = new TextEncoder();

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

function bytesToHex(bytes: Uint8Array): string {
  let out = '';
  for (let i = 0; i < bytes.length; i += 1) {
    out += bytes[i].toString(16).padStart(2, '0');
  }
  return out;
}

function hexToBytes(hex: string): Uint8Array<ArrayBuffer> | null {
  if (!hex || hex.length % 2 !== 0 || !/^[a-f0-9]+$/i.test(hex)) return null;
  const out = new Uint8Array(new ArrayBuffer(hex.length / 2));
  for (let i = 0; i < out.length; i += 1) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function constantTimeEqualBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length || a.length === 0) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

async function sha256Bytes(input: string): Promise<Uint8Array> {
  const digest = await crypto.subtle.digest('SHA-256', textEncoder.encode(input));
  return new Uint8Array(digest);
}

async function sha256Hex(input: string): Promise<string> {
  return bytesToHex(await sha256Bytes(input));
}

async function safeEqualText(a: string, b: string): Promise<boolean> {
  const [digestA, digestB] = await Promise.all([sha256Bytes(a), sha256Bytes(b)]);
  return constantTimeEqualBytes(digestA, digestB);
}

async function hashPassword(
  password: string,
  saltHex?: string
): Promise<{ salt: string; hash: string }> {
  const saltBytes = saltHex
    ? hexToBytes(saltHex)
    : crypto.getRandomValues(new Uint8Array(new ArrayBuffer(16)));
  if (!saltBytes || saltBytes.length < 16) {
    throw new Error('Invalid password salt.');
  }
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    textEncoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const derived = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBytes,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );
  return {
    salt: bytesToHex(saltBytes),
    hash: bytesToHex(new Uint8Array(derived)),
  };
}

function getEnvAdmin(env: Env): { username: string; password: string } | null {
  const password = (env.ADMIN_PASSWORD || '').trim();
  if (!password) return null;
  const username = (env.ADMIN_USERNAME || 'admin').trim();
  return { username, password };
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

function getClientIp(request: Request): string {
  return request.headers.get('cf-connecting-ip') || 'unknown';
}

function getBearerToken(request: Request): string {
  const auth = request.headers.get('authorization') || '';
  if (!auth.startsWith('Bearer ')) return '';
  return auth.slice(7).trim();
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

async function readJsonBody(
  request: Request,
  maxBytes: number
): Promise<{ ok: true; body: Record<string, unknown> } | { ok: false; response: Response }> {
  const contentLength = Number(request.headers.get('content-length') || '0');
  if (contentLength > maxBytes) {
    return { ok: false, response: jsonResponse({ error: 'Payload too large.' }, 413) };
  }
  const raw = await request.text();
  if (raw.length > maxBytes) {
    return { ok: false, response: jsonResponse({ error: 'Payload too large.' }, 413) };
  }
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, response: jsonResponse({ error: 'Invalid JSON payload.' }, 400) };
    }
    return { ok: true, body: parsed as Record<string, unknown> };
  } catch {
    return { ok: false, response: jsonResponse({ error: 'Malformed JSON body.' }, 400) };
  }
}

async function readKVJson<T>(kv: WorkerKVNamespace, key: string, fallback: T): Promise<T> {
  try {
    const raw = await kv.get(key, 'text');
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function getStoredAdmin(kv: WorkerKVNamespace): Promise<AdminRecord | null> {
  const rec = await readKVJson<AdminRecord | null>(kv, KEY_ADMIN, null);
  if (!rec || !rec.username || !rec.salt || !rec.hash) return null;
  return rec;
}

async function createSession(kv: WorkerKVNamespace, username: string): Promise<string> {
  const tokenBytes = crypto.getRandomValues(new Uint8Array(32));
  const token = bytesToHex(tokenBytes);
  const tokenHash = await sha256Hex(token);
  const record: SessionRecord = {
    username,
    expiresAt: Date.now() + SESSION_TTL_MS,
  };
  await kv.put(`${SESSION_PREFIX}${tokenHash}`, JSON.stringify(record), {
    expirationTtl: SESSION_TTL_SECONDS,
  });
  return token;
}

async function getSession(
  kv: WorkerKVNamespace,
  request: Request
): Promise<{ tokenHash: string; session: SessionRecord } | null> {
  const token = getBearerToken(request);
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  const tokenHash = await sha256Hex(token);
  const session = await readKVJson<SessionRecord | null>(kv, `${SESSION_PREFIX}${tokenHash}`, null);
  if (!session || Date.now() > session.expiresAt) {
    if (session) await kv.delete(`${SESSION_PREFIX}${tokenHash}`);
    return null;
  }
  return { tokenHash, session };
}

async function requireAdmin(
  kv: WorkerKVNamespace,
  request: Request
): Promise<{ username: string } | Response> {
  const found = await getSession(kv, request);
  if (!found) {
    return jsonResponse({ error: 'Authentication required.' }, 401);
  }
  return { username: found.session.username };
}

function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

function detectImageType(
  bytes: Uint8Array,
  mime: string
): { ext: string; contentType: string } | null {
  if (mime === 'image/png' && bytes.length >= 8) {
    const pngSig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
    if (pngSig.every((v, i) => bytes[i] === v)) {
      return { ext: 'png', contentType: 'image/png' };
    }
  }
  if ((mime === 'image/jpeg' || mime === 'image/jpg') && bytes.length >= 3) {
    if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
      return { ext: 'jpg', contentType: 'image/jpeg' };
    }
  }
  if (mime === 'image/webp' && bytes.length >= 12) {
    const riff =
      bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46;
    const webp =
      bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50;
    if (riff && webp) {
      return { ext: 'webp', contentType: 'image/webp' };
    }
  }
  if (mime === 'image/gif' && bytes.length >= 6) {
    const isGif =
      bytes[0] === 0x47 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x38 &&
      (bytes[4] === 0x37 || bytes[4] === 0x39) &&
      bytes[5] === 0x61;
    if (isGif) {
      return { ext: 'gif', contentType: 'image/gif' };
    }
  }
  if ((mime === 'image/x-icon' || mime === 'image/vnd.microsoft.icon') && bytes.length >= 6) {
    if (bytes[0] === 0x00 && bytes[1] === 0x00 && bytes[2] === 0x01 && bytes[3] === 0x00) {
      return { ext: 'ico', contentType: 'image/x-icon' };
    }
  }
  return null;
}

function detectResumeType(
  bytes: Uint8Array,
  mime: string
): { ext: string; contentType: string } | null {
  if (mime === 'application/pdf' && bytes.length >= 5) {
    const isPdf =
      bytes[0] === 0x25 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x44 &&
      bytes[3] === 0x46 &&
      bytes[4] === 0x2d;
    return isPdf ? { ext: 'pdf', contentType: 'application/pdf' } : null;
  }
  return detectImageType(bytes, mime);
}

function cleanDownloadFileName(raw: unknown, ext: string): string {
  const base = typeof raw === 'string' ? raw.replace(/[\r\n\0/\\"'<>]+/g, ' ').trim() : '';
  const withoutExt = base.replace(/\.[a-z0-9]{1,8}$/i, '').trim().slice(0, 100);
  return `${withoutExt || 'resume'}.${ext}`;
}

function missingKVResponse(): Response {
  return jsonResponse(
    {
      error:
        'فضای ذخیره‌سازی SITE_DATA (KV Namespace) در تنظیمات Cloudflare Worker متصل نشده است.',
    },
    503
  );
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const { pathname } = url;
    const method = request.method.toUpperCase();

    // Serve uploaded images and resume files stored in KV with strict filename validation
    if (method === 'GET' && pathname.startsWith('/uploads/')) {
      if (!env.SITE_DATA) return new Response(null, { status: 404 });
      const filename = pathname.slice('/uploads/'.length);
      if (!/^[a-f0-9-]{8,64}\.(png|jpg|webp|gif|ico|pdf)$/.test(filename)) {
        return new Response(null, { status: 400 });
      }
      const result = await env.SITE_DATA.getWithMetadata<{ contentType?: string }>(
        `${UPLOAD_PREFIX}${filename}`,
        'arrayBuffer'
      );
      if (!result.value) {
        return new Response(null, { status: 404 });
      }
      const isPdf = filename.endsWith('.pdf');
      const fallbackMime = isPdf
        ? 'application/pdf'
        : filename.endsWith('.png')
        ? 'image/png'
        : filename.endsWith('.jpg')
        ? 'image/jpeg'
        : filename.endsWith('.webp')
        ? 'image/webp'
        : filename.endsWith('.ico')
        ? 'image/x-icon'
        : 'image/gif';
      const headers: Record<string, string> = {
        'Content-Type': result.metadata?.contentType || fallbackMime,
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'public, max-age=31536000, immutable',
      };
      if (isPdf || url.searchParams.get('download') === '1') {
        const ext = filename.split('.').pop() || 'bin';
        headers['Content-Disposition'] = `attachment; filename="resume.${ext}"`;
      }
      return new Response(result.value, { status: 200, headers });
    }

    // Public: read site content
    if (pathname === '/api/content' && method === 'GET') {
      if (!env.SITE_DATA) return jsonResponse(DEFAULT_SITE_CONTENT);
      const saved = await readKVJson<SiteContent | null>(env.SITE_DATA, KEY_CONTENT, null);
      return jsonResponse(saved ?? DEFAULT_SITE_CONTENT);
    }

    // Public: submit contact form message
    if (pathname === '/api/messages' && method === 'POST') {
      if (!env.SITE_DATA) return missingKVResponse();
      if (!checkRateLimit(messageAttempts, getClientIp(request), 12, 10 * 60 * 1000)) {
        return jsonResponse({ error: 'Too many messages. Please try again later.' }, 429);
      }
      const parsed = await readJsonBody(request, 32 * 1024);
      if (!parsed.ok) return parsed.response;
      const body = parsed.body;
      const name = typeof body.name === 'string' ? body.name.trim().slice(0, 120) : '';
      const phone = typeof body.phone === 'string' ? body.phone.trim().slice(0, 32) : '';
      const email = typeof body.email === 'string' ? body.email.trim().slice(0, 180) : '';
      const subject = typeof body.subject === 'string' ? body.subject.trim().slice(0, 200) : '';
      const message = typeof body.message === 'string' ? body.message.trim().slice(0, 4000) : '';

      if (!name || !phone || !message) {
        return jsonResponse({ error: 'Name, phone number, and message are required.' }, 400);
      }
      const normalizedPhone = phone
        .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
        .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
      if (!/^[0-9+\-\s()]{6,32}$/.test(normalizedPhone) || normalizedPhone.replace(/\D/g, '').length < 6) {
        return jsonResponse({ error: 'Please provide a valid phone number.' }, 400);
      }
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return jsonResponse({ error: 'Please provide a valid email address.' }, 400);
      }

      const messages = await readKVJson<ContactMessage[]>(env.SITE_DATA, KEY_MESSAGES, []);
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
      await env.SITE_DATA.put(KEY_MESSAGES, JSON.stringify(messages.slice(0, 500)));
      return jsonResponse({ ok: true, id: newMsg.id }, 201);
    }

    // Public: auth status
    if (pathname === '/api/auth/status' && method === 'GET') {
      if (!env.SITE_DATA) return missingKVResponse();
      const envAdmin = getEnvAdmin(env);
      const stored = await getStoredAdmin(env.SITE_DATA);
      const needsSetup = !envAdmin && !stored;
      const active = await getSession(env.SITE_DATA, request);
      return jsonResponse({
        needsSetup,
        envManaged: Boolean(envAdmin),
        authenticated: Boolean(active),
        username: active ? active.session.username : null,
      });
    }

    // One-time first-run admin setup
    if (pathname === '/api/auth/setup' && method === 'POST') {
      if (!env.SITE_DATA) return missingKVResponse();
      if (getEnvAdmin(env) || (await getStoredAdmin(env.SITE_DATA))) {
        return jsonResponse({ error: 'Admin account is already configured.' }, 409);
      }
      const parsed = await readJsonBody(request, 16 * 1024);
      if (!parsed.ok) return parsed.response;
      const username =
        typeof parsed.body.username === 'string' ? parsed.body.username.trim().slice(0, 64) : '';
      const password = typeof parsed.body.password === 'string' ? parsed.body.password : '';
      if (username.length < 3 || !/^[a-zA-Z0-9._-]+$/.test(username)) {
        return jsonResponse(
          { error: 'Username must be at least 3 characters (letters, numbers, ., _, -).' },
          400
        );
      }
      if (password.length < 6 || password.length > 128) {
        return jsonResponse({ error: 'Password must be between 6 and 128 characters.' }, 400);
      }
      const { salt, hash } = await hashPassword(password);
      const record: AdminRecord = {
        username,
        salt,
        hash,
        updatedAt: new Date().toISOString(),
      };
      await env.SITE_DATA.put(KEY_ADMIN, JSON.stringify(record));
      const token = await createSession(env.SITE_DATA, username);
      return jsonResponse({ ok: true, token, username, envManaged: false }, 201);
    }

    // Login with username and password
    if (pathname === '/api/auth/login' && method === 'POST') {
      if (!env.SITE_DATA) return missingKVResponse();
      if (!checkRateLimit(loginAttempts, getClientIp(request), 12, 10 * 60 * 1000)) {
        return jsonResponse({ error: 'Too many login attempts. Please wait a few minutes.' }, 429);
      }
      const parsed = await readJsonBody(request, 16 * 1024);
      if (!parsed.ok) return parsed.response;
      const username = typeof parsed.body.username === 'string' ? parsed.body.username.trim() : '';
      const password = typeof parsed.body.password === 'string' ? parsed.body.password : '';
      if (!username || !password) {
        return jsonResponse({ error: 'Username and password are required.' }, 400);
      }

      const envAdmin = getEnvAdmin(env);
      if (envAdmin) {
        const [userOk, passOk] = await Promise.all([
          safeEqualText(username, envAdmin.username),
          safeEqualText(password, envAdmin.password),
        ]);
        if (userOk && passOk) {
          const token = await createSession(env.SITE_DATA, envAdmin.username);
          return jsonResponse({ ok: true, token, username: envAdmin.username, envManaged: true });
        }
        return jsonResponse({ error: 'Invalid username or password.' }, 401);
      }

      const stored = await getStoredAdmin(env.SITE_DATA);
      if (!stored) {
        return jsonResponse({ error: 'Admin setup required.' }, 409);
      }
      const candidate = await hashPassword(password, stored.salt);
      const storedHashBytes = hexToBytes(stored.hash);
      const candidateHashBytes = hexToBytes(candidate.hash);
      const userOk = await safeEqualText(username, stored.username);
      const passOk = Boolean(
        storedHashBytes && candidateHashBytes && constantTimeEqualBytes(candidateHashBytes, storedHashBytes)
      );
      if (userOk && passOk) {
        const token = await createSession(env.SITE_DATA, stored.username);
        return jsonResponse({ ok: true, token, username: stored.username, envManaged: false });
      }
      return jsonResponse({ error: 'Invalid username or password.' }, 401);
    }

    // Logout
    if (pathname === '/api/auth/logout' && method === 'POST') {
      if (env.SITE_DATA) {
        const token = getBearerToken(request);
        if (token && /^[a-f0-9]{64}$/.test(token)) {
          const tokenHash = await sha256Hex(token);
          await env.SITE_DATA.delete(`${SESSION_PREFIX}${tokenHash}`);
        }
      }
      return jsonResponse({ ok: true });
    }

    // All /api/admin/* endpoints require KV and valid Bearer session
    if (pathname.startsWith('/api/admin/')) {
      if (!env.SITE_DATA) return missingKVResponse();
      const authResult = await requireAdmin(env.SITE_DATA, request);
      if (authResult instanceof Response) return authResult;

      if (pathname === '/api/admin/password' && method === 'POST') {
        if (getEnvAdmin(env)) {
          return jsonResponse(
            {
              error:
                'Credentials are managed via Cloudflare secrets (ADMIN_USERNAME / ADMIN_PASSWORD).',
            },
            400
          );
        }
        const stored = await getStoredAdmin(env.SITE_DATA);
        if (!stored) {
          return jsonResponse({ error: 'Admin record not found.' }, 404);
        }
        const parsed = await readJsonBody(request, 16 * 1024);
        if (!parsed.ok) return parsed.response;
        const currentPassword =
          typeof parsed.body.currentPassword === 'string' ? parsed.body.currentPassword : '';
        const newPassword =
          typeof parsed.body.newPassword === 'string' ? parsed.body.newPassword : '';
        const newUsername =
          typeof parsed.body.newUsername === 'string' && parsed.body.newUsername.trim()
            ? parsed.body.newUsername.trim().slice(0, 64)
            : stored.username;

        const candidate = await hashPassword(currentPassword, stored.salt);
        const storedHashBytes = hexToBytes(stored.hash);
        const candidateHashBytes = hexToBytes(candidate.hash);
        if (
          !storedHashBytes ||
          !candidateHashBytes ||
          !constantTimeEqualBytes(candidateHashBytes, storedHashBytes)
        ) {
          return jsonResponse({ error: 'Current password is incorrect.' }, 401);
        }
        if (newPassword.length < 6 || newPassword.length > 128) {
          return jsonResponse({ error: 'New password must be between 6 and 128 characters.' }, 400);
        }
        if (!/^[a-zA-Z0-9._-]{3,64}$/.test(newUsername)) {
          return jsonResponse({ error: 'Invalid username format.' }, 400);
        }
        const { salt, hash } = await hashPassword(newPassword);
        const updated: AdminRecord = {
          username: newUsername,
          salt,
          hash,
          updatedAt: new Date().toISOString(),
        };
        await env.SITE_DATA.put(KEY_ADMIN, JSON.stringify(updated));
        return jsonResponse({ ok: true, username: newUsername });
      }

      if (pathname === '/api/admin/content' && method === 'PUT') {
        const parsed = await readJsonBody(request, 512 * 1024);
        if (!parsed.ok) return parsed.response;
        const sanitized = sanitizeContentTree(parsed.body) as SiteContent;
        if (!sanitized.siteInfo?.fa || !sanitized.siteInfo?.en) {
          return jsonResponse({ error: 'Missing required siteInfo fields.' }, 400);
        }
        await env.SITE_DATA.put(KEY_CONTENT, JSON.stringify(sanitized));
        return jsonResponse({ ok: true, content: sanitized });
      }

      if (pathname === '/api/admin/reset' && method === 'POST') {
        await env.SITE_DATA.put(KEY_CONTENT, JSON.stringify(DEFAULT_SITE_CONTENT));
        return jsonResponse({ ok: true, content: DEFAULT_SITE_CONTENT });
      }

      if (pathname === '/api/admin/upload' && method === 'POST') {
        const parsed = await readJsonBody(request, 6 * 1024 * 1024);
        if (!parsed.ok) return parsed.response;
        const dataUrl = typeof parsed.body.dataUrl === 'string' ? parsed.body.dataUrl : '';
        const match = /^data:(image\/(?:png|jpeg|jpg|webp|gif|x-icon|vnd\.microsoft\.icon));base64,([A-Za-z0-9+/=]+)$/.exec(
          dataUrl
        );
        if (!match) {
          return jsonResponse({ error: 'Only PNG, JPG, WebP, GIF, and ICO images are allowed.' }, 400);
        }
        let bytes: Uint8Array;
        try {
          bytes = base64ToBytes(match[2]);
        } catch {
          return jsonResponse({ error: 'Invalid base64 image data.' }, 400);
        }
        if (bytes.length === 0 || bytes.length > 4 * 1024 * 1024) {
          return jsonResponse({ error: 'Image must be smaller than 4 MB.' }, 400);
        }
        const detected = detectImageType(bytes, match[1]);
        if (!detected) {
          return jsonResponse({ error: 'Invalid or corrupted image file.' }, 400);
        }
        const filename = `${crypto.randomUUID()}.${detected.ext}`;
        await env.SITE_DATA.put(`${UPLOAD_PREFIX}${filename}`, bytes, {
          metadata: { contentType: detected.contentType },
        });
        return jsonResponse({ ok: true, url: `/uploads/${filename}` }, 201);
      }

      if (pathname === '/api/admin/upload-resume' && method === 'POST') {
        const parsed = await readJsonBody(request, 12 * 1024 * 1024);
        if (!parsed.ok) return parsed.response;
        const dataUrl = typeof parsed.body.dataUrl === 'string' ? parsed.body.dataUrl : '';
        const match = /^data:(application\/pdf|image\/(?:png|jpeg|jpg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(
          dataUrl
        );
        if (!match) {
          return jsonResponse(
            { error: 'Only PDF, PNG, JPG, and WebP resume files are allowed.' },
            400
          );
        }
        let bytes: Uint8Array;
        try {
          bytes = base64ToBytes(match[2]);
        } catch {
          return jsonResponse({ error: 'Invalid base64 resume data.' }, 400);
        }
        if (bytes.length === 0 || bytes.length > 8 * 1024 * 1024) {
          return jsonResponse({ error: 'Resume file must be smaller than 8 MB.' }, 400);
        }
        const detected = detectResumeType(bytes, match[1]);
        if (!detected) {
          return jsonResponse({ error: 'Invalid or corrupted resume file.' }, 400);
        }
        const filename = `${crypto.randomUUID()}.${detected.ext}`;
        await env.SITE_DATA.put(`${UPLOAD_PREFIX}${filename}`, bytes, {
          metadata: { contentType: detected.contentType },
        });
        const fileName = cleanDownloadFileName(parsed.body.fileName, detected.ext);
        return jsonResponse({ ok: true, url: `/uploads/${filename}?download=1`, fileName }, 201);
      }

      if (pathname === '/api/admin/messages' && method === 'GET') {
        const messages = await readKVJson<ContactMessage[]>(env.SITE_DATA, KEY_MESSAGES, []);
        return jsonResponse({ messages });
      }

      if (pathname.startsWith('/api/admin/messages/')) {
        const id = pathname.slice('/api/admin/messages/'.length);
        if (!id || id.includes('/')) {
          return jsonResponse({ error: 'Invalid message ID.' }, 400);
        }
        if (method === 'PATCH') {
          const parsed = await readJsonBody(request, 8 * 1024);
          if (!parsed.ok) return parsed.response;
          const read = Boolean(parsed.body.read);
          const messages = await readKVJson<ContactMessage[]>(env.SITE_DATA, KEY_MESSAGES, []);
          const target = messages.find((m) => m.id === id);
          if (!target) return jsonResponse({ error: 'Message not found.' }, 404);
          target.read = read;
          await env.SITE_DATA.put(KEY_MESSAGES, JSON.stringify(messages));
          return jsonResponse({ ok: true, message: target });
        }
        if (method === 'DELETE') {
          const messages = await readKVJson<ContactMessage[]>(env.SITE_DATA, KEY_MESSAGES, []);
          const next = messages.filter((m) => m.id !== id);
          if (next.length === messages.length) {
            return jsonResponse({ error: 'Message not found.' }, 404);
          }
          await env.SITE_DATA.put(KEY_MESSAGES, JSON.stringify(next));
          return jsonResponse({ ok: true });
        }
      }

      return jsonResponse({ error: 'Not found.' }, 404);
    }

    if (pathname.startsWith('/api/')) {
      return jsonResponse({ error: 'Not found.' }, 404);
    }

    // Serve static frontend assets and SPA fallback with initial CMS data injected into HTML
    const assetRes = await env.ASSETS.fetch(request);
    const contentType = assetRes.headers.get('content-type') || '';
    if (
      method === 'GET' &&
      assetRes.ok &&
      contentType.includes('text/html') &&
      env.SITE_DATA
    ) {
      const saved = (await readKVJson<SiteContent | null>(env.SITE_DATA, KEY_CONTENT, null)) ?? DEFAULT_SITE_CONTENT;
      const rawHtml = await assetRes.text();
      const html = injectInitialContentHtml(rawHtml, saved);
      const headers = new Headers(assetRes.headers);
      headers.set('Content-Type', 'text/html; charset=utf-8');
      headers.set('Cache-Control', 'no-store');
      headers.set('X-Content-Type-Options', 'nosniff');
      return new Response(html, { status: assetRes.status, headers });
    }
    return assetRes;
  },
};
