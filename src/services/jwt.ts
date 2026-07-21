import CryptoJS from 'crypto-js';

// This app has no backend, so there's no "real" server secret — the app itself
// issues and verifies its own tokens locally, purely so the rest of the app
// (services, screens) can work with a standard JWT + Bearer-token shape
// instead of a raw session flag. It is NOT meant to resist someone reading
// the device's own storage; that's a different threat model than a networked API.
const APP_SECRET = 'finance_app_local_secret_v1';

function base64UrlEncode(str: string): string {
  return CryptoJS.enc.Base64.stringify(CryptoJS.enc.Utf8.parse(str))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function base64UrlDecode(str: string): string {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/');
  return CryptoJS.enc.Base64.parse(padded).toString(CryptoJS.enc.Utf8);
}

export interface JwtPayload {
  sub: string; // user id
  email: string;
  name: string;
  iat: number; // issued-at (seconds)
  exp: number; // expiry (seconds)
}

export function signJwt(payload: Omit<JwtPayload, 'iat' | 'exp'>, expiresInSeconds = 60 * 60 * 24 * 30): string {
  const header = { alg: 'HS256', typ: 'JWT' };
  const now = Math.floor(Date.now() / 1000);
  const fullPayload: JwtPayload = { ...payload, iat: now, exp: now + expiresInSeconds };

  const encodedHeader = base64UrlEncode(JSON.stringify(header));
  const encodedPayload = base64UrlEncode(JSON.stringify(fullPayload));
  const signature = CryptoJS.HmacSHA256(`${encodedHeader}.${encodedPayload}`, APP_SECRET)
    .toString(CryptoJS.enc.Base64)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

  return `${encodedHeader}.${encodedPayload}.${signature}`;
}

export function verifyJwt(token: string): JwtPayload | null {
  try {
    const [encodedHeader, encodedPayload, signature] = token.split('.');
    if (!encodedHeader || !encodedPayload || !signature) return null;

    const expectedSignature = CryptoJS.HmacSHA256(`${encodedHeader}.${encodedPayload}`, APP_SECRET)
      .toString(CryptoJS.enc.Base64)
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');

    if (expectedSignature !== signature) return null;

    const payload: JwtPayload = JSON.parse(base64UrlDecode(encodedPayload));
    if (payload.exp < Math.floor(Date.now() / 1000)) return null; // expired

    return payload;
  } catch {
    return null;
  }
}

export function hashPassword(password: string): string {
  return CryptoJS.SHA256(password).toString(CryptoJS.enc.Hex);
}
