"use client";

import { type ReactNode } from "react";
import { WalletProvider } from "@/lib/walletContext";

export default function Providers({ children }: { children: ReactNode }) {
  return <WalletProvider>{children}</WalletProvider>;
}
