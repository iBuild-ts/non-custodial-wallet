import { Wallet, type Signer } from "ethers";
import { decryptJson, encryptJson, type EncryptedBlobV1 } from "./crypto";

type VaultMaterialV1 = {
  v: 1;
  mnemonic?: string;
  privateKey?: string;
};

const STORAGE_KEY = "wallet_vault_v1";

export type VaultStorage = "local" | "session";

function getStorage(storage: VaultStorage): Storage {
  if (typeof window === "undefined") throw new Error("Storage is only available in browser");
  return storage === "session" ? window.sessionStorage : window.localStorage;
}

export function hasVault(storage: VaultStorage = "local"): boolean {
  if (typeof window === "undefined") return false;
  return Boolean(getStorage(storage).getItem(STORAGE_KEY));
}

export function clearVault(storage: VaultStorage = "local"): void {
  if (typeof window === "undefined") return;
  getStorage(storage).removeItem(STORAGE_KEY);
}

export async function createAndStoreNewVault(
  password: string,
  storage: VaultStorage = "local",
): Promise<string> {
  const wallet = Wallet.createRandom();
  const mnemonic = wallet.mnemonic?.phrase;
  if (!mnemonic) throw new Error("Failed to generate mnemonic");

  const blob = await encryptJson(password, { v: 1, mnemonic } satisfies VaultMaterialV1);
  if (typeof window !== "undefined") getStorage(storage).setItem(STORAGE_KEY, JSON.stringify(blob));

  return mnemonic;
}

export async function importMnemonicToVault(
  password: string,
  mnemonic: string,
  storage: VaultStorage = "local",
): Promise<void> {
  Wallet.fromPhrase(mnemonic);
  const blob = await encryptJson(password, { v: 1, mnemonic } satisfies VaultMaterialV1);
  if (typeof window !== "undefined") getStorage(storage).setItem(STORAGE_KEY, JSON.stringify(blob));
}

export async function importPrivateKeyToVault(
  password: string,
  privateKey: string,
  storage: VaultStorage = "local",
): Promise<void> {
  new Wallet(privateKey);
  const blob = await encryptJson(password, { v: 1, privateKey } satisfies VaultMaterialV1);
  if (typeof window !== "undefined") getStorage(storage).setItem(STORAGE_KEY, JSON.stringify(blob));
}

export async function unlockVault(password: string, storage: VaultStorage = "local"): Promise<Signer> {
  if (typeof window === "undefined") throw new Error("Vault is only available in browser");
  const raw = getStorage(storage).getItem(STORAGE_KEY);
  if (!raw) throw new Error("No vault found");
  const blob = JSON.parse(raw) as EncryptedBlobV1;
  const material = await decryptJson<VaultMaterialV1>(password, blob);

  if (material.v !== 1) throw new Error("Unsupported vault version");
  if (material.mnemonic) return Wallet.fromPhrase(material.mnemonic);
  if (material.privateKey) return new Wallet(material.privateKey);
  throw new Error("Vault is empty");
}

export async function getOwnerPrivateKey(password: string, storage: VaultStorage = "local"): Promise<string> {
  if (typeof window === "undefined") throw new Error("Vault is only available in browser");
  const raw = getStorage(storage).getItem(STORAGE_KEY);
  if (!raw) throw new Error("No vault found");
  const blob = JSON.parse(raw) as EncryptedBlobV1;
  const material = await decryptJson<VaultMaterialV1>(password, blob);

  if (material.v !== 1) throw new Error("Unsupported vault version");
  if (material.mnemonic) return Wallet.fromPhrase(material.mnemonic).privateKey;
  if (material.privateKey) return new Wallet(material.privateKey).privateKey;
  throw new Error("Vault is empty");
}
