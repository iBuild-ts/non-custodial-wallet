import { base64ToBytes, bytesToBase64 } from "./encoding";

export type EncryptedBlobV1 = {
  v: 1;
  saltB64: string;
  ivB64: string;
  cipherB64: string;
};

const encoder = new TextEncoder();
const decoder = new TextDecoder();

async function deriveAesKey(password: string, salt: Uint8Array): Promise<CryptoKey> {
  const saltCopy = new Uint8Array(salt);
  const saltBuffer = new ArrayBuffer(saltCopy.byteLength);
  new Uint8Array(saltBuffer).set(saltCopy);
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveKey"],
  );

  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: saltBuffer,
      iterations: 310_000,
      hash: "SHA-256",
    },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}

export async function encryptJson(password: string, data: unknown): Promise<EncryptedBlobV1> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveAesKey(password, salt);

  const plaintext = encoder.encode(JSON.stringify(data));
  const plaintextBuf = plaintext.buffer.slice(
    plaintext.byteOffset,
    plaintext.byteOffset + plaintext.byteLength,
  );
  const cipherBuf = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, plaintextBuf);
  const cipher = new Uint8Array(cipherBuf);

  return {
    v: 1,
    saltB64: bytesToBase64(salt),
    ivB64: bytesToBase64(iv),
    cipherB64: bytesToBase64(cipher),
  };
}

export async function decryptJson<T>(password: string, blob: EncryptedBlobV1): Promise<T> {
  if (blob.v !== 1) throw new Error("Unsupported vault version");

  const saltBytes = base64ToBytes(blob.saltB64);
  const ivBytes = base64ToBytes(blob.ivB64);
  const cipherBytes = base64ToBytes(blob.cipherB64);

  const salt = new Uint8Array(saltBytes);
  const iv = new Uint8Array(ivBytes);

  const cipherBuffer = new ArrayBuffer(cipherBytes.byteLength);
  new Uint8Array(cipherBuffer).set(cipherBytes);
  const cipher = new Uint8Array(cipherBuffer);

  const key = await deriveAesKey(password, salt);
  const plainBuf = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, cipher);
  const plain = decoder.decode(new Uint8Array(plainBuf));
  return JSON.parse(plain) as T;
}
