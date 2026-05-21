const SIGNAL_URL = import.meta.env.VITE_SIGNAL_URL || '';
const SIZE_LIMIT = 5 * 1024 * 1024; // 5 MB (encrypted payload)

function code6() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

// ── Crypto helpers ────────────────────────────────────────────────────────────

async function deriveKey(code) {
  const raw = await crypto.subtle.importKey(
    'raw', new TextEncoder().encode(code), 'PBKDF2', false, ['deriveKey'],
  );
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: new TextEncoder().encode('coffer-sync-v1'), iterations: 100000, hash: 'SHA-256' },
    raw,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

async function encrypt(code, plaintext) {
  const key = await deriveKey(code);
  const iv  = crypto.getRandomValues(new Uint8Array(12));
  const ct  = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(plaintext));
  // iv (12 bytes) + ciphertext → base64
  const buf = new Uint8Array(12 + ct.byteLength);
  buf.set(iv, 0);
  buf.set(new Uint8Array(ct), 12);
  let bin = '';
  for (let i = 0; i < buf.length; i++) bin += String.fromCharCode(buf[i]);
  return btoa(bin);
}

async function decrypt(code, b64) {
  const key   = await deriveKey(code);
  const bytes = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
  const plain = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: bytes.slice(0, 12) },
    key,
    bytes.slice(12),
  );
  return new TextDecoder().decode(plain);
}

// ── Public API ────────────────────────────────────────────────────────────────

// Encrypts vault with a key derived from the generated code, uploads to relay.
// Returns the 6-digit code.
export async function sendVault(payload) {
  const code      = code6();
  const encrypted = await encrypt(code, payload);
  if (encrypted.length > SIZE_LIMIT) throw new Error('Vault too large to sync (> 5 MB).');
  const res = await fetch(`${SIGNAL_URL}/sync/${code}`, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain' },
    body: encrypted,
  });
  if (!res.ok) throw new Error(`Upload failed (${res.status}).`);
  return code;
}

// Fetches encrypted blob from relay and decrypts with the code.
// Returns parsed vault bundle.
export async function receiveVault(code) {
  const res = await fetch(`${SIGNAL_URL}/sync/${code}`);
  if (res.status === 404) throw new Error('Code not found or expired.');
  if (!res.ok) throw new Error(`Fetch failed (${res.status}).`);
  const encrypted = await res.text();
  try {
    const plaintext = await decrypt(code, encrypted);
    return JSON.parse(plaintext);
  } catch {
    throw new Error('Decryption failed — wrong code or corrupted data.');
  }
}
