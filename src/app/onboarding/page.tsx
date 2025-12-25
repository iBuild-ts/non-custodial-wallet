"use client";

import ScreenShell from "@/components/ScreenShell";
import { useWallet } from "@/lib/walletContext";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function OnboardingPage() {
  const w = useWallet();
  const router = useRouter();

  const [mnemonic, setMnemonic] = useState("");
  const [privateKey, setPrivateKey] = useState("");

  useEffect(() => {
    if (w.displayedAddress) router.replace("/dashboard");
  }, [router, w.displayedAddress]);

  return (
    <ScreenShell title="Wallet setup">
      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-xl border bg-white p-4">
          <div className="mb-3 text-base font-semibold">Vault</div>

          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-4 rounded-md border bg-zinc-50 p-3">
              <div className="flex flex-col">
                <div className="text-sm font-medium">Session-only</div>
                <div className="text-xs text-zinc-600">Use sessionStorage (clears on tab close)</div>
              </div>
              <input
                type="checkbox"
                checked={w.vaultStorage === "session"}
                onChange={(e) => w.setVaultStorage(e.target.checked ? "session" : "local")}
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm text-zinc-600">Vault password</label>
              <input
                type="password"
                className="w-full rounded-md border px-3 py-2 text-sm"
                value={w.vaultPassword}
                onChange={(e) => w.setVaultPassword(e.target.value)}
                placeholder="Password"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <button className="rounded-md bg-zinc-900 px-3 py-2 text-sm text-white" onClick={() => void w.createVault()}>
                Create new
              </button>
              <button
                className="rounded-md border px-3 py-2 text-sm"
                onClick={() => void w.unlockLocal()}
                disabled={!w.vaultExists}
              >
                Unlock
              </button>
              <button
                className="rounded-md border px-3 py-2 text-sm"
                onClick={() => w.lockLocal("Local wallet locked")}
                disabled={!w.displayedAddress}
              >
                Lock
              </button>
              <button className="rounded-md border px-3 py-2 text-sm" onClick={w.clearVault}>
                Clear
              </button>
            </div>

            {w.generatedMnemonic ? (
              <div className="rounded-md border bg-zinc-50 p-3">
                <div className="mb-1 text-xs font-semibold text-zinc-700">New mnemonic (shown once)</div>
                <div className="break-words font-mono text-xs">{w.generatedMnemonic}</div>
              </div>
            ) : null}
          </div>
        </section>

        <section className="rounded-xl border bg-white p-4">
          <div className="mb-3 text-base font-semibold">Import</div>
          <div className="grid gap-3 md:grid-cols-2">
            <div className="flex flex-col gap-2">
              <label className="text-sm text-zinc-600">Mnemonic</label>
              <textarea
                className="h-24 w-full resize-none rounded-md border px-3 py-2 text-sm"
                value={mnemonic}
                onChange={(e) => setMnemonic(e.target.value)}
                placeholder="word word word ..."
              />
              <button className="rounded-md border px-3 py-2 text-sm" onClick={() => void w.importMnemonic(mnemonic)}>
                Import
              </button>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm text-zinc-600">Private key</label>
              <textarea
                className="h-24 w-full resize-none rounded-md border px-3 py-2 font-mono text-xs"
                value={privateKey}
                onChange={(e) => setPrivateKey(e.target.value)}
                placeholder="0x..."
              />
              <button className="rounded-md border px-3 py-2 text-sm" onClick={() => void w.importPrivateKey(privateKey)}>
                Import
              </button>
            </div>
          </div>
        </section>
      </div>

      {(w.status || w.error) && (
        <section className="mt-4 rounded-xl border bg-white p-4">
          {w.status ? <div className="text-sm text-emerald-700">{w.status}</div> : null}
          {w.error ? <div className="text-sm text-red-600">{w.error}</div> : null}
        </section>
      )}
    </ScreenShell>
  );
}
