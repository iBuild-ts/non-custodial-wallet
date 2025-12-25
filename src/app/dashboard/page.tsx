"use client";

import BottomNav from "@/components/BottomNav";
import ScreenShell from "@/components/ScreenShell";
import { useWallet } from "@/lib/walletContext";
import Link from "next/link";
import { useState } from "react";

export default function DashboardPage() {
  const w = useWallet();
  const [copied, setCopied] = useState(false);

  const copyAddress = async () => {
    if (w.displayedAddress) {
      await navigator.clipboard.writeText(w.displayedAddress);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const formatAddress = (addr: string) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  return (
    <>
      <ScreenShell title="Wallet">
        {!w.displayedAddress ? (
          <section className="glass-card p-6">
            <div className="text-center">
              <div className="mb-4 text-5xl">🔐</div>
              <h3 className="mb-2 text-lg font-semibold">No Wallet Connected</h3>
              <p className="mb-6 text-sm text-slate-400">
                Connect your wallet to get started with your next-gen crypto experience
              </p>
              <Link
                className="btn-primary inline-block"
                href="/onboarding"
              >
                Connect Wallet
              </Link>
            </div>
          </section>
        ) : (
          <div className="space-y-6">
            {/* Balance Hero Card */}
            <section className="glass-card balance-card relative overflow-hidden p-8">
              <div className="relative z-10">
                <div className="mb-2 flex items-center gap-2">
                  <div className="h-2 w-2 animate-pulse rounded-full bg-emerald-400"></div>
                  <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
                    Total Balance
                  </span>
                </div>
                <div className="mb-6 flex items-baseline gap-3">
                  <h2 className="text-5xl font-bold gradient-text">
                    {w.nativeBalance}
                  </h2>
                  <span className="text-2xl font-semibold text-slate-300">
                    {w.selectedChain.nativeSymbol}
                  </span>
                </div>

                {/* Address Card */}
                <div
                  onClick={copyAddress}
                  className="group cursor-pointer rounded-2xl bg-white/5 p-4 transition-all hover:bg-white/10"
                >
                  <div className="mb-1 flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-400">Wallet Address</span>
                    <span className="text-xs text-emerald-400 opacity-0 transition-opacity group-hover:opacity-100">
                      {copied ? "✓ Copied!" : "Click to copy"}
                    </span>
                  </div>
                  <div className="font-mono text-sm text-slate-200">
                    {formatAddress(w.displayedAddress)}
                  </div>
                </div>

                {/* Network Badge */}
                <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-purple-500/20 to-pink-500/20 px-4 py-2 backdrop-blur-sm">
                  <div className="h-2 w-2 rounded-full bg-purple-400"></div>
                  <span className="text-xs font-medium text-purple-200">
                    {w.selectedChain.name}
                  </span>
                </div>
              </div>
            </section>

            {/* Quick Actions */}
            <section className="grid grid-cols-2 gap-4">
              <Link href="/send" className="group">
                <div className="glass-card p-6 text-center transition-all hover:scale-105">
                  <div className="mb-3 text-4xl">🚀</div>
                  <h3 className="mb-1 font-semibold">Send</h3>
                  <p className="text-xs text-slate-400">Transfer tokens</p>
                </div>
              </Link>

              <button
                onClick={() => void w.refreshBalances()}
                className="group text-left"
              >
                <div className="glass-card p-6 text-center transition-all hover:scale-105">
                  <div className="mb-3 text-4xl">🔄</div>
                  <h3 className="mb-1 font-semibold">Refresh</h3>
                  <p className="text-xs text-slate-400">Update balance</p>
                </div>
              </button>
            </section>

            {/* Token Portfolio */}
            <section className="glass-card p-6">
              <div className="mb-6 flex items-center justify-between">
                <h3 className="text-lg font-semibold">Token Portfolio</h3>
                <div className="rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 px-3 py-1 text-xs font-medium">
                  ERC-20
                </div>
              </div>

              <div className="space-y-4">
                <input
                  className="w-full"
                  value={w.tokenAddress}
                  onChange={(e) => w.setTokenAddress(e.target.value)}
                  placeholder="Enter token contract address..."
                />

                {w.tokenAddress && (
                  <div className="rounded-xl bg-gradient-to-r from-purple-500/10 to-pink-500/10 p-4 backdrop-blur-sm">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-medium text-slate-400">Token Balance</span>
                      <span className="text-xs font-mono text-slate-300">{w.tokenSymbol}</span>
                    </div>
                    <div className="text-2xl font-bold gradient-text">
                      {w.tokenBalance}
                    </div>
                  </div>
                )}

                {w.tokenList.length > 0 && (
                  <div>
                    <div className="mb-3 text-xs font-medium uppercase tracking-wider text-slate-400">
                      Saved Tokens
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {w.tokenList.map((addr) => (
                        <button
                          key={addr}
                          className={
                            addr.toLowerCase() === w.tokenAddress.toLowerCase()
                              ? "btn-primary px-4 py-2 text-xs"
                              : "btn-secondary px-4 py-2 text-xs"
                          }
                          onClick={() => w.setTokenAddress(addr)}
                        >
                          {formatAddress(addr)}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* Status Messages */}
            {(w.status || w.error) && (
              <section className="glass-card p-5">
                {w.status && (
                  <div className="flex items-center gap-3">
                    <div className="h-2 w-2 animate-pulse rounded-full bg-emerald-400"></div>
                    <span className="text-sm text-emerald-300">{w.status}</span>
                  </div>
                )}
                {w.error && (
                  <div className="flex items-center gap-3">
                    <div className="text-xl">⚠️</div>
                    <span className="text-sm text-red-300">{w.error}</span>
                  </div>
                )}
              </section>
            )}
          </div>
        )}
      </ScreenShell>
      <BottomNav />
    </>
  );
}
