"use client";

import BottomNav from "@/components/BottomNav";
import ScreenShell from "@/components/ScreenShell";
import { useWallet } from "@/lib/walletContext";
import Link from "next/link";
import { useState } from "react";

export default function SendPage() {
  const w = useWallet();
  const [to, setTo] = useState("");
  const [amount, setAmount] = useState("");
  const [tokenTo, setTokenTo] = useState("");
  const [tokenAmount, setTokenAmount] = useState("");

  return (
    <>
      <ScreenShell title="Send">
        {!w.displayedAddress ? (
          <section className="rounded-xl border bg-white p-4">
            <div className="text-sm">
              No wallet unlocked. Go to <Link className="underline" href="/onboarding">Onboarding</Link>.
            </div>
          </section>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            <section className="rounded-xl border bg-white p-4">
              <div className="mb-3 text-base font-semibold">Native</div>
              <div className="flex flex-col gap-2">
                <input
                  className="w-full rounded-md border px-3 py-2 text-sm"
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                  placeholder="Recipient 0x..."
                />
                <input
                  className="w-full rounded-md border px-3 py-2 text-sm"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder={`Amount (${w.selectedChain.nativeSymbol})`}
                />
                <button
                  className="rounded-md bg-zinc-900 px-3 py-2 text-sm text-white"
                  onClick={() => void w.sendNative(to, amount)}
                >
                  Send
                </button>
              </div>
              {w.aaEnabled ? (
                <div className="mt-2 text-xs text-zinc-600">Smart Account mode is ON: native sends go via UserOperation</div>
              ) : null}
            </section>

            <section className="rounded-xl border bg-white p-4">
              <div className="mb-3 text-base font-semibold">ERC-20</div>
              <div className="flex flex-col gap-2">
                <input
                  className="w-full rounded-md border px-3 py-2 text-sm"
                  value={w.tokenAddress}
                  onChange={(e) => w.setTokenAddress(e.target.value)}
                  placeholder="Token address"
                />
                <input
                  className="w-full rounded-md border px-3 py-2 text-sm"
                  value={tokenTo}
                  onChange={(e) => setTokenTo(e.target.value)}
                  placeholder="Recipient 0x..."
                />
                <input
                  className="w-full rounded-md border px-3 py-2 text-sm"
                  value={tokenAmount}
                  onChange={(e) => setTokenAmount(e.target.value)}
                  placeholder="Token amount"
                />
                <button className="rounded-md border px-3 py-2 text-sm" onClick={() => void w.sendErc20(tokenTo, tokenAmount)}>
                  Transfer
                </button>
                {w.aaEnabled ? (
                  <div className="text-xs text-zinc-600">ERC-20 via Smart Account is not implemented in this demo yet.</div>
                ) : null}
              </div>
            </section>
          </div>
        )}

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
