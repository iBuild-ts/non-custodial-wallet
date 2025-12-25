"use client";

import { aaSendNative, getSmartAccountAddress } from "@/lib/accountAbstraction";
import { erc20Read, erc20Write } from "@/lib/erc20";
import { getChain, supportedChains, type SupportedChain } from "@/lib/chains";
import {
  clearVault,
  createAndStoreNewVault,
  getOwnerPrivateKey,
  hasVault,
  importMnemonicToVault,
  importPrivateKeyToVault,
  type VaultStorage,
  unlockVault,
} from "@/lib/vault";
import {
  connectWalletConnect,
  disconnectWalletConnect,
  switchWalletConnectChain,
  type WalletConnectSession,
} from "@/lib/walletconnect";
import { formatEther, formatUnits, isAddress, JsonRpcProvider, parseEther, parseUnits } from "ethers";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

export type ActiveSigner =
  | { kind: "local"; address: string }
  | { kind: "wc"; address: string }
  | { kind: "none" };

export type WalletState = {
  supportedChains: SupportedChain[];
  selectedChainId: number;
  selectedChain: SupportedChain;
  rpcUrl: string;
  setSelectedChainId: (id: number) => void;
  setRpcOverride: (chainId: number, url: string) => void;

  vaultStorage: VaultStorage;
  setVaultStorage: (s: VaultStorage) => void;
  vaultExists: boolean;
  vaultPassword: string;
  setVaultPassword: (p: string) => void;

  generatedMnemonic: string;
  createVault: () => Promise<void>;
  importMnemonic: (mn: string) => Promise<void>;
  importPrivateKey: (pk: string) => Promise<void>;
  unlockLocal: () => Promise<void>;
  lockLocal: (reason?: string) => void;
  clearVault: () => void;

  autoLockMinutes: number;
  setAutoLockMinutes: (n: number) => void;

  wcSession: WalletConnectSession | null;
  wcAddress: string;
  connectWc: () => Promise<void>;
  disconnectWc: () => Promise<void>;

  aaEnabled: boolean;
  setAaEnabled: (b: boolean) => void;
  aaBundlerUrl: string;
  setAaBundlerUrl: (u: string) => void;
  aaSmartAccountAddress: string;

  activeSigner: ActiveSigner;
  displayedAddress: string;

  nativeBalance: string;
  tokenAddress: string;
  setTokenAddress: (a: string) => void;
  tokenSymbol: string;
  tokenBalance: string;

  tokenList: string[];
  addTokenToList: (addr: string) => void;
  removeTokenFromList: (addr: string) => void;

  refreshBalances: () => Promise<void>;
  sendNative: (to: string, amount: string) => Promise<void>;
  sendErc20: (to: string, amount: string) => Promise<void>;

  status: string;
  error: string;
  clearMessages: () => void;
};

const WalletCtx = createContext<WalletState | null>(null);

export function useWallet(): WalletState {
  const current = useContext(WalletCtx);
  if (!current) throw new Error("WalletProvider missing");
  return current;
}

function getTokenListKey(chainId: number): string {
  return `token_list_${chainId}`;
}

export function WalletProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<string>("");
  const [error, setError] = useState<string>("");

  const [selectedChainId, setSelectedChainId] = useState<number>(supportedChains[0]?.chainId ?? 11155111);
  const selectedChain = useMemo(() => getChain(selectedChainId), [selectedChainId]);

  const [rpcOverrides, setRpcOverrides] = useState<Record<number, string>>({});
  const rpcUrl = rpcOverrides[selectedChainId] ?? selectedChain.rpcUrl;

  const readProvider = useMemo(() => {
    if (!rpcUrl) return null;
    try {
      return new JsonRpcProvider(rpcUrl);
    } catch {
      return null;
    }
  }, [rpcUrl]);

  const [vaultStorage, setVaultStorage] = useState<VaultStorage>("local");
  const [vaultExists, setVaultExists] = useState(false);

  const [vaultPassword, setVaultPassword] = useState<string>("");
  const [generatedMnemonic, setGeneratedMnemonic] = useState<string>("");

  const [localAddress, setLocalAddress] = useState<string>("");
  const [localWalletUnlocked, setLocalWalletUnlocked] = useState(false);
  const [localSigner, setLocalSigner] = useState<Awaited<ReturnType<typeof unlockVault>> | null>(null);

  const [autoLockMinutes, setAutoLockMinutes] = useState<number>(5);
  const lastActivityMsRef = useRef<number>(Date.now());

  const [wcSession, setWcSession] = useState<WalletConnectSession | null>(null);
  const [wcAddress, setWcAddress] = useState<string>("");

  const [aaEnabled, setAaEnabled] = useState<boolean>(false);
  const [aaSmartAccountAddress, setAaSmartAccountAddress] = useState<string>("");
  const [aaBundlerUrl, setAaBundlerUrl] = useState<string>(process.env.NEXT_PUBLIC_BUNDLER_URL ?? "");

  const [nativeBalance, setNativeBalance] = useState<string>("-");
  const [tokenAddress, setTokenAddress] = useState<string>("");
  const [tokenSymbol, setTokenSymbol] = useState<string>("");
  const [tokenDecimals, setTokenDecimals] = useState<number | null>(null);
  const [tokenBalance, setTokenBalance] = useState<string>("-");

  const [tokenList, setTokenList] = useState<string[]>([]);

  useEffect(() => {
    setVaultExists(hasVault(vaultStorage));
  }, [vaultStorage]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const raw = window.localStorage.getItem(getTokenListKey(selectedChainId));
    if (!raw) {
      setTokenList([]);
      return;
    }
    try {
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed) && parsed.every((x) => typeof x === "string")) setTokenList(parsed);
      else setTokenList([]);
    } catch {
      setTokenList([]);
    }
  }, [selectedChainId]);

  const clearMessages = useCallback(() => {
    setStatus("");
    setError("");
  }, []);

  const lockLocal = useCallback(
    (reason?: string) => {
      setLocalSigner(null);
      setLocalAddress("");
      setLocalWalletUnlocked(false);
      setAaSmartAccountAddress("");
      if (reason) setStatus(reason);
    },
    [setStatus],
  );

  const markActivity = useCallback(() => {
    lastActivityMsRef.current = Date.now();
  }, []);

  useEffect(() => {
    if (!localWalletUnlocked) return;

    const onAnyActivity = () => markActivity();
    const onVisibility = () => {
      if (document.visibilityState === "hidden") lockLocal("Local wallet auto-locked (tab hidden)");
    };

    window.addEventListener("mousemove", onAnyActivity);
    window.addEventListener("keydown", onAnyActivity);
    window.addEventListener("click", onAnyActivity);
    window.addEventListener("touchstart", onAnyActivity);
    document.addEventListener("visibilitychange", onVisibility);

    const interval = window.setInterval(() => {
      const mins = autoLockMinutes;
      if (!mins || mins <= 0) return;
      if (Date.now() - lastActivityMsRef.current > mins * 60_000) lockLocal("Local wallet auto-locked (idle)");
    }, 1000);

    return () => {
      window.removeEventListener("mousemove", onAnyActivity);
      window.removeEventListener("keydown", onAnyActivity);
      window.removeEventListener("click", onAnyActivity);
      window.removeEventListener("touchstart", onAnyActivity);
      document.removeEventListener("visibilitychange", onVisibility);
      window.clearInterval(interval);
    };
  }, [autoLockMinutes, localWalletUnlocked, lockLocal, markActivity]);

  const activeSigner: ActiveSigner = useMemo(() => {
    if (localWalletUnlocked && localAddress) return { kind: "local", address: localAddress };
    if (wcSession && wcAddress) return { kind: "wc", address: wcAddress };
    return { kind: "none" };
  }, [localWalletUnlocked, localAddress, wcSession, wcAddress]);

  const displayedAddress = useMemo(() => {
    if (aaEnabled && aaSmartAccountAddress) return aaSmartAccountAddress;
    return activeSigner.kind === "none" ? "" : activeSigner.address;
  }, [aaEnabled, aaSmartAccountAddress, activeSigner]);

  useEffect(() => {
    if (!aaEnabled) {
      setAaSmartAccountAddress("");
      return;
    }
    if (!localWalletUnlocked) {
      setAaSmartAccountAddress("");
      return;
    }
    if (!rpcUrl) {
      setAaSmartAccountAddress("");
      return;
    }

    (async () => {
      try {
        setError("");
        const ownerPk = await getOwnerPrivateKey(vaultPassword, vaultStorage);
        const addr = await getSmartAccountAddress(
          { chainId: selectedChainId, rpcUrl, bundlerUrl: aaBundlerUrl },
          ownerPk as `0x${string}`,
        );
        setAaSmartAccountAddress(addr);
      } catch (e) {
        setAaSmartAccountAddress("");
        setError(e instanceof Error ? e.message : String(e));
      }
    })();
  }, [aaBundlerUrl, aaEnabled, localWalletUnlocked, rpcUrl, selectedChainId, vaultPassword, vaultStorage]);

  useEffect(() => {
    if (!wcSession) return;
    if (wcSession.chainId === selectedChainId) return;
    (async () => {
      try {
        await switchWalletConnectChain(wcSession, selectedChain);
        setWcSession({ ...wcSession, chainId: selectedChainId });
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      }
    })();
  }, [selectedChain, selectedChainId, wcSession]);

  const setRpcOverride = useCallback((chainId: number, url: string) => {
    setRpcOverrides((prev) => ({ ...prev, [chainId]: url }));
  }, []);

  const createVault = useCallback(async () => {
    clearMessages();
    try {
      if (!vaultPassword) throw new Error("Set a password");
      const mnemonic = await createAndStoreNewVault(vaultPassword, vaultStorage);
      setGeneratedMnemonic(mnemonic);
      setVaultExists(true);
      setStatus("Vault created");
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, [clearMessages, vaultPassword, vaultStorage]);

  const importMnemonic = useCallback(
    async (mn: string) => {
      clearMessages();
      try {
        if (!vaultPassword) throw new Error("Set a password");
        if (!mn.trim()) throw new Error("Paste a mnemonic");
        await importMnemonicToVault(vaultPassword, mn.trim(), vaultStorage);
        setVaultExists(true);
        setStatus("Mnemonic imported into vault");
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      }
    },
    [clearMessages, vaultPassword, vaultStorage],
  );

  const importPrivateKey = useCallback(
    async (pk: string) => {
      clearMessages();
      try {
        if (!vaultPassword) throw new Error("Set a password");
        if (!pk.trim()) throw new Error("Paste a private key");
        await importPrivateKeyToVault(vaultPassword, pk.trim(), vaultStorage);
        setVaultExists(true);
        setStatus("Private key imported into vault");
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      }
    },
    [clearMessages, vaultPassword, vaultStorage],
  );

  const unlockLocal = useCallback(async () => {
    clearMessages();
    try {
      if (!vaultPassword) throw new Error("Enter vault password");
      const wallet = await unlockVault(vaultPassword, vaultStorage);
      setLocalSigner(wallet);
      setLocalAddress(await wallet.getAddress());
      setLocalWalletUnlocked(true);
      lastActivityMsRef.current = Date.now();
      setStatus("Local wallet unlocked");
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, [clearMessages, vaultPassword, vaultStorage]);

  const clearVaultAction = useCallback(() => {
    clearMessages();
    clearVault(vaultStorage);
    setVaultExists(false);
    setGeneratedMnemonic("");
    lockLocal();
    setStatus("Vault cleared");
  }, [clearMessages, lockLocal, vaultStorage]);

  const connectWc = useCallback(async () => {
    clearMessages();
    try {
      const session = await connectWalletConnect(selectedChainId);
      setWcSession(session);
      const signer = await session.ethersProvider.getSigner();
      setWcAddress(await signer.getAddress());
      setStatus("WalletConnect connected");
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, [clearMessages, selectedChainId]);

  const disconnectWc = useCallback(async () => {
    clearMessages();
    try {
      if (wcSession) await disconnectWalletConnect(wcSession.provider);
      setWcSession(null);
      setWcAddress("");
      setStatus("WalletConnect disconnected");
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, [clearMessages, wcSession]);

  const refreshBalances = useCallback(async () => {
    clearMessages();
    try {
      if (!displayedAddress) return;
      if (!readProvider) throw new Error("Set an RPC URL for this chain");

      const native = await readProvider.getBalance(displayedAddress);
      setNativeBalance(formatEther(native));

      if (tokenAddress && isAddress(tokenAddress)) {
        const token = erc20Read(tokenAddress, readProvider);
        const [sym, dec, bal] = await Promise.all([
          token.symbol() as Promise<string>,
          token.decimals() as Promise<number>,
          token.balanceOf(displayedAddress) as Promise<bigint>,
        ]);
        setTokenSymbol(sym);
        setTokenDecimals(dec);
        setTokenBalance(formatUnits(bal, dec));
      } else {
        setTokenSymbol("");
        setTokenDecimals(null);
        setTokenBalance("-");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, [clearMessages, displayedAddress, readProvider, tokenAddress]);

  useEffect(() => {
    void refreshBalances();
  }, [refreshBalances]);

  const getEoaSigner = useCallback(async () => {
    if (activeSigner.kind === "local") {
      if (!localSigner) throw new Error("Local signer not available");
      if (!readProvider) throw new Error("Set an RPC URL for this chain");
      return localSigner.connect(readProvider);
    }

    if (activeSigner.kind === "wc") {
      if (!wcSession) throw new Error("WalletConnect not connected");
      const net = await wcSession.ethersProvider.getNetwork();
      if (Number(net.chainId) !== selectedChainId) {
        await switchWalletConnectChain(wcSession, selectedChain);
      }
      return wcSession.ethersProvider.getSigner();
    }

    throw new Error("No active signer");
  }, [activeSigner.kind, localSigner, readProvider, selectedChain, selectedChainId, wcSession]);

  const sendNative = useCallback(
    async (to: string, amount: string) => {
      clearMessages();
      try {
        if (!isAddress(to)) throw new Error("Invalid recipient address");
        if (!amount) throw new Error("Enter amount");

        if (aaEnabled) {
          if (!aaBundlerUrl) throw new Error("Set NEXT_PUBLIC_BUNDLER_URL");
          if (!rpcUrl) throw new Error("Set an RPC URL for this chain");
          if (!localWalletUnlocked) throw new Error("Unlock local vault for Smart Account mode");

          const ownerPk = await getOwnerPrivateKey(vaultPassword, vaultStorage);
          const hash = await aaSendNative(
            { chainId: selectedChainId, rpcUrl, bundlerUrl: aaBundlerUrl },
            ownerPk as `0x${string}`,
            to as `0x${string}`,
            amount,
          );
          setStatus(`Sent UserOp tx: ${hash}`);
        } else {
          const signer = await getEoaSigner();
          const tx = await signer.sendTransaction({ to, value: parseEther(amount) });
          setStatus(`Sent tx: ${tx.hash}`);
          await tx.wait();
          setStatus(`Confirmed tx: ${tx.hash}`);
        }

        await refreshBalances();
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      }
    },
    [
      aaBundlerUrl,
      aaEnabled,
      clearMessages,
      getEoaSigner,
      localWalletUnlocked,
      refreshBalances,
      rpcUrl,
      selectedChainId,
      vaultPassword,
      vaultStorage,
    ],
  );

  const sendErc20 = useCallback(
    async (to: string, amount: string) => {
      clearMessages();
      try {
        if (!tokenAddress || !isAddress(tokenAddress)) throw new Error("Set a valid token address");
        if (!isAddress(to)) throw new Error("Invalid recipient address");
        if (!amount) throw new Error("Enter token amount");
        if (aaEnabled) throw new Error("ERC-20 via Smart Account not implemented in this demo yet");

        const signer = await getEoaSigner();

        let decimals = tokenDecimals;
        if (decimals == null) {
          if (!readProvider) throw new Error("Set an RPC URL for this chain");
          const token = erc20Read(tokenAddress, readProvider);
          decimals = (await token.decimals()) as number;
          setTokenDecimals(decimals);
        }

        const scaled = parseUnits(amount, decimals);
        const token = erc20Write(tokenAddress, signer);
        const tx = await token.transfer(to, scaled);
        setStatus(`Sent token tx: ${tx.hash}`);
        await tx.wait();
        setStatus(`Confirmed token tx: ${tx.hash}`);
        await refreshBalances();
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      }
    },
    [
      aaEnabled,
      clearMessages,
      getEoaSigner,
      readProvider,
      refreshBalances,
      tokenAddress,
      tokenDecimals,
    ],
  );

  const addTokenToList = useCallback(
    (addr: string) => {
      const a = addr.trim();
      if (!isAddress(a)) throw new Error("Invalid token address");
      const next = Array.from(new Set([...tokenList, a].map((x) => x.toLowerCase())));
      setTokenList(next);
      if (typeof window !== "undefined") window.localStorage.setItem(getTokenListKey(selectedChainId), JSON.stringify(next));
    },
    [selectedChainId, tokenList],
  );

  const removeTokenFromList = useCallback(
    (addr: string) => {
      const a = addr.trim().toLowerCase();
      const next = tokenList.filter((x) => x.toLowerCase() !== a);
      setTokenList(next);
      if (typeof window !== "undefined") window.localStorage.setItem(getTokenListKey(selectedChainId), JSON.stringify(next));
    },
    [selectedChainId, tokenList],
  );

  const value: WalletState = {
    supportedChains,
    selectedChainId,
    selectedChain,
    rpcUrl,
    setSelectedChainId,
    setRpcOverride,

    vaultStorage,
    setVaultStorage,
    vaultExists,
    vaultPassword,
    setVaultPassword,

    generatedMnemonic,
    createVault,
    importMnemonic,
    importPrivateKey,
    unlockLocal,
    lockLocal,
    clearVault: clearVaultAction,

    autoLockMinutes,
    setAutoLockMinutes,

    wcSession,
    wcAddress,
    connectWc,
    disconnectWc,

    aaEnabled,
    setAaEnabled,
    aaBundlerUrl,
    setAaBundlerUrl,
    aaSmartAccountAddress,

    activeSigner,
    displayedAddress,

    nativeBalance,
    tokenAddress,
    setTokenAddress,
    tokenSymbol,
    tokenBalance,

    tokenList,
    addTokenToList,
    removeTokenFromList,

    refreshBalances,
    sendNative,
    sendErc20,

    status,
    error,
    clearMessages,
  };

  return <WalletCtx.Provider value={value}>{children}</WalletCtx.Provider>;
}
