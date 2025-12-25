"use client";

import BottomNav from "@/components/BottomNav";
import ScreenShell from "@/components/ScreenShell";
import { useWallet } from "@/lib/walletContext";
import { isAddress } from "ethers";
import Link from "next/link";
import { useState } from "react";

export default function SettingsPage() {
  const w = useWallet();
  const [newToken, setNewToken] = useState("");

  return (
    <>
      <ScreenShell title="Settings">
        <div className="grid gap-4 md:grid-cols-2">
          <section className="rounded-xl border bg-white p-4">
            <div className="mb-3 text-base font-semibold">Network</div>
            <div className="flex flex-col gap-2">
              <label className="text-sm text-zinc-600">Chain</label>
              <select
                className="w-full rounded-md border px-3 py-2 text-sm"
                value={w.selectedChainId}
                onChange={(e) => w.setSelectedChainId(Number(e.target.value))}
              >
                {w.supportedChains.map((c) => (
                  <option key={c.chainId} value={c.chainId}>
                    {c.name}
                  </option>
                ))}
              </select>

              <label className="text-sm text-zinc-600">RPC URL</label>
              <input
                className="w-full rounded-md border px-3 py-2 text-sm"
                value={w.rpcUrl}
                onChange={(e) => w.setRpcOverride(w.selectedChainId, e.target.value)}
                placeholder="https://..."
              />
            </div>
          </section>

          <section className="rounded-xl border bg-white p-4">
            <div className="mb-3 text-base font-semibold">Security</div>
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between rounded-md border bg-zinc-50 p-3">
                <div className="flex flex-col">
                  <div className="text-sm font-medium">Session-only vault</div>
                  <div className="text-xs text-zinc-600">Use sessionStorage (clears on tab close)</div>
                </div>
                <input
                  type="checkbox"
                  checked={w.vaultStorage === "session"}
                  onChange={(e) => w.setVaultStorage(e.target.checked ? "session" : "local")}
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-sm text-zinc-600">Auto-lock (minutes, 0 disables)</label>
                <input
                  className="w-full rounded-md border px-3 py-2 text-sm"
                  inputMode="numeric"
                  value={String(w.autoLockMinutes)}
                  onChange={(e) => w.setAutoLockMinutes(Number(e.target.value))}
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <Link className="rounded-md border px-3 py-2 text-sm" href="/onboarding">
                  Vault setup
                </Link>
                <button className="rounded-md border px-3 py-2 text-sm" onClick={w.clearVault}>
                  Clear vault
                </button>
              </div>
            </div>
          </section>

          <section className="rounded-xl border bg-white p-4">
            <div className="mb-3 text-base font-semibold">WalletConnect</div>
            <div className="flex flex-col gap-2 text-sm">
              <div className="break-all">Connected: {w.wcSession ? "Yes" : "No"}</div>
              <div className="break-all">Address: <span className="font-mono">{w.wcAddress || "-"}</span></div>
              <div className="flex flex-wrap gap-2">
                <button
                  className="rounded-md bg-zinc-900 px-3 py-2 text-sm text-white"
                  onClick={() => void w.connectWc()}
                  disabled={Boolean(w.wcSession)}
                >
                  Connect
                </button>
                <button className="rounded-md border px-3 py-2 text-sm" onClick={() => void w.disconnectWc()} disabled={!w.wcSession}>
                  Disconnect
                </button>
              </div>
            </div>
          </section>

          <section className="rounded-xl border bg-white p-4">
            <div className="mb-3 text-base font-semibold">Smart Account (ERC-4337)</div>
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between rounded-md border bg-zinc-50 p-3">
                <div className="flex flex-col">
                  <div className="text-sm font-medium">Enable Smart Account</div>
                  <div className="text-xs text-zinc-600">Requires local vault unlocked and a bundler URL</div>
                </div>
                <input
                  type="checkbox"
                  checked={w.aaEnabled}
                  onChange={(e) => w.setAaEnabled(e.target.checked)}
                  disabled={w.activeSigner.kind !== "local"}
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-sm text-zinc-600">Bundler URL</label>
                <input
                  className="w-full rounded-md border px-3 py-2 text-sm"
                  value={w.aaBundlerUrl}
                  onChange={(e) => w.setAaBundlerUrl(e.target.value)}
                  placeholder="https://..."
                />
                <div className="break-all text-xs">
                  Smart account: <span className="font-mono">{w.aaSmartAccountAddress || "-"}</span>
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-xl border bg-white p-4 md:col-span-2">
            <div className="mb-3 text-base font-semibold">Token list (per-chain)</div>
            <div className="flex flex-col gap-3">
              <div className="flex gap-2">
                <input
                  className="w-full rounded-md border px-3 py-2 text-sm"
                  value={newToken}
                  onChange={(e) => setNewToken(e.target.value)}
                  placeholder="0x..."
                />
                <button
                  className="rounded-md border px-3 py-2 text-sm"
                  onClick={() => {
                    const addr = newToken.trim();
                    if (!isAddress(addr)) {
                      return;
                    }
                    w.addTokenToList(addr);
                    setNewToken("");
                  }}
                >
                  Add
                </button>
              </div>

              {w.tokenList.length ? (
                <div className="flex flex-wrap gap-2">
                  {w.tokenList.map((addr) => (
                    <button
                      key={addr}
                      className="rounded-md border px-2 py-1 text-xs"
                      onClick={() => w.removeTokenFromList(addr)}
                    >
                      Remove {addr.slice(0, 6)}…{addr.slice(-4)}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="text-sm text-zinc-600">No tokens saved for this chain yet.</div>
              )}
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
      <BottomNav />
    </>
  );
}
