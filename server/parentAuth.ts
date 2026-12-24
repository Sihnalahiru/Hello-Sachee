import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, 'data');
const AUTH_FILE = path.join(DATA_DIR, 'parentAuth.json');

const SESSION_TTL_MS = 1000 * 60 * 60 * 4; // 4 hours

interface StoredParentAuth {
  username: string;
  salt: string;
  passwordHash: string;
  updatedAt: number;
}

interface SessionEntry {
  username: string;
  expiresAt: number;
}

const activeSessions = new Map<string, SessionEntry>();

function hashPassword(password: string, saltHex: string): string {
  const derived = crypto.scryptSync(password, saltHex, 64);
  return derived.toString('hex');
}

function safeCompareStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function safeCompareHex(aHex: string, bHex: string): boolean {
  try {
    const bufA = Buffer.from(aHex, 'hex');
    const bufB = Buffer.from(bHex, 'hex');
    if (bufA.length === 0 || bufA.length !== bufB.length) return false;
    return crypto.timingSafeEqual(bufA, bufB);
  } catch {
    return false;
  }
}

function getEnvOverride(): { username: string; password: string } | null {
  const username = (process.env.PARENT_USERNAME || '').trim();
  const password = process.env.PARENT_PASSWORD || '';
  if (username.length >= 2 && password.length >= 6) {
    return { username, password };
  }
  return null;
}

function readStoredAuth(): StoredParentAuth | null {
  try {
    if (!fs.existsSync(AUTH_FILE)) return null;
    const raw = fs.readFileSync(AUTH_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoredParentAuth>;
    if (
      typeof parsed.username === 'string' &&
      typeof parsed.salt === 'string' &&
      typeof parsed.passwordHash === 'string'
    ) {
      return {
        username: parsed.username,
        salt: parsed.salt,
        passwordHash: parsed.passwordHash,
        updatedAt: Number(parsed.updatedAt) || Date.now(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

function writeStoredAuth(username: string, password: string): StoredParentAuth {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const salt = crypto.randomBytes(16).toString('hex');
  const passwordHash = hashPassword(password, salt);
  const record: StoredParentAuth = {
    username: username.trim(),
    salt,
    passwordHash,
    updatedAt: Date.now(),
  };
  fs.writeFileSync(AUTH_FILE, JSON.stringify(record, null, 2), { encoding: 'utf8', mode: 0o600 });
  return record;
}

function cleanupExpiredSessions(): void {
  const now = Date.now();
  for (const [token, entry] of activeSessions.entries()) {
    if (entry.expiresAt <= now) {
      activeSessions.delete(token);
    }
  }
}

function createSessionToken(username: string): { token: string; expiresAt: number } {
  cleanupExpiredSessions();
  const token = crypto.randomBytes(32).toString('base64url');
  const expiresAt = Date.now() + SESSION_TTL_MS;
  activeSessions.set(token, { username, expiresAt });
  return { token, expiresAt };
}

export function getParentAuthStatus(): { configured: boolean; envOverride: boolean; usernameHint?: string } {
  const envCreds = getEnvOverride();
  if (envCreds) {
    return {
      configured: true,
      envOverride: true,
      usernameHint: `${envCreds.username.slice(0, 2)}***`,
    };
  }
  const stored = readStoredAuth();
  if (stored) {
    return {
      configured: true,
      envOverride: false,
      usernameHint: `${stored.username.slice(0, 2)}***`,
    };
  }
  return { configured: false, envOverride: false };
}

export function setupParentCredentials(username: string, password: string): { ok: boolean; error?: string; token?: string; expiresAt?: number; username?: string } {
  const envCreds = getEnvOverride();
  if (envCreds) {
    return { ok: false, error: 'Parent credentials are managed via server environment variables.' };
  }
  if (readStoredAuth()) {
    return { ok: false, error: 'Parent account is already configured. Please sign in.' };
  }
  const cleanUser = username.trim();
  const record = writeStoredAuth(cleanUser, password);
  const session = createSessionToken(record.username);
  return { ok: true, token: session.token, expiresAt: session.expiresAt, username: record.username };
}

export function verifyParentLogin(username: string, password: string): { ok: boolean; error?: string; token?: string; expiresAt?: number; username?: string } {
  const cleanUser = username.trim();
  const envCreds = getEnvOverride();
  if (envCreds) {
    const userOk = safeCompareStrings(cleanUser.toLowerCase(), envCreds.username.toLowerCase());
    const salt = crypto.randomBytes(16).toString('hex');
    const providedHash = hashPassword(password, salt);
    const expectedHash = hashPassword(envCreds.password, salt);
    const passOk = safeCompareHex(providedHash, expectedHash);
    if (!userOk || !passOk) {
      return { ok: false, error: 'Invalid parent username or password.' };
    }
    const session = createSessionToken(envCreds.username);
    return { ok: true, token: session.token, expiresAt: session.expiresAt, username: envCreds.username };
  }

  const stored = readStoredAuth();
  if (!stored) {
    return { ok: false, error: 'Parent account is not set up yet.' };
  }
  const userOk = safeCompareStrings(cleanUser.toLowerCase(), stored.username.toLowerCase());
  const computedHash = hashPassword(password, stored.salt);
  const passOk = safeCompareHex(computedHash, stored.passwordHash);
  if (!userOk || !passOk) {
    return { ok: false, error: 'Invalid parent username or password.' };
  }
  const session = createSessionToken(stored.username);
  return { ok: true, token: session.token, expiresAt: session.expiresAt, username: stored.username };
}

export function validateBearerSession(authHeader?: string): SessionEntry | null {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  if (!token) return null;
  cleanupExpiredSessions();
  const entry = activeSessions.get(token);
  if (!entry) return null;
  if (entry.expiresAt <= Date.now()) {
    activeSessions.delete(token);
    return null;
  }
  return entry;
}

export function revokeBearerSession(authHeader?: string): void {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return;
  const token = authHeader.slice(7).trim();
  if (token) activeSessions.delete(token);
}

export function changeParentCredentials(
  authHeader: string | undefined,
  currentPassword: string,
  newUsername: string | undefined,
  newPassword: string,
): { ok: boolean; error?: string; username?: string } {
  const session = validateBearerSession(authHeader);
  if (!session) {
    return { ok: false, error: 'Parent session expired. Please sign in again.' };
  }
  if (getEnvOverride()) {
    return { ok: false, error: 'Parent credentials are locked by environment variables.' };
  }
  const stored = readStoredAuth();
  if (!stored) {
    return { ok: false, error: 'Parent account is not configured.' };
  }
  const checkHash = hashPassword(currentPassword, stored.salt);
  if (!safeCompareHex(checkHash, stored.passwordHash)) {
    return { ok: false, error: 'Current password is incorrect.' };
  }
  const targetUser = (newUsername || stored.username).trim() || stored.username;
  const updated = writeStoredAuth(targetUser, newPassword);
  // Invalidate all other tokens except current by clearing and requiring fresh or keeping session updated
  const currentToken = authHeader?.slice(7).trim();
  activeSessions.clear();
  if (currentToken) {
    activeSessions.set(currentToken, {
      username: updated.username,
      expiresAt: Date.now() + SESSION_TTL_MS,
    });
  }
  return { ok: true, username: updated.username };
}
