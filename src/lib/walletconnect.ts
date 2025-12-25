import EthereumProvider from "@walletconnect/ethereum-provider";
import { BrowserProvider } from "ethers";
import { getChain, supportedChains, type SupportedChain } from "./chains";

export type WalletConnectSession = {
  provider: EthereumProvider;
  ethersProvider: BrowserProvider;
  chainId: number;
};

export async function connectWalletConnect(chainId: number): Promise<WalletConnectSession> {
  const projectId = process.env.NEXT_PUBLIC_WC_PROJECT_ID;
  if (!projectId) throw new Error("Missing NEXT_PUBLIC_WC_PROJECT_ID");

  const chain = getChain(chainId);
  const rpcMap = supportedChains
    .filter((c) => Boolean(c.rpcUrl))
    .reduce<Record<number, string>>((acc, c) => {
      acc[c.chainId] = c.rpcUrl;
      return acc;
    }, {});

  const provider = await EthereumProvider.init({
    projectId,
    showQrModal: true,
    chains: [chain.chainId],
    optionalChains: [],
    rpcMap: Object.keys(rpcMap).length ? rpcMap : undefined,
    methods: [
      "eth_sendTransaction",
      "personal_sign",
      "eth_sign",
      "eth_signTypedData",
      "eth_signTypedData_v4",
    ],
    events: ["accountsChanged", "chainChanged", "disconnect"],
  });

  await provider.enable();
  const ethersProvider = new BrowserProvider(provider);
  return { provider, ethersProvider, chainId: chain.chainId };
}

export async function switchWalletConnectChain(session: WalletConnectSession, chain: SupportedChain): Promise<void> {
  await session.provider.request({
    method: "wallet_switchEthereumChain",
    params: [{ chainId: `0x${chain.chainId.toString(16)}` }],
  });
}

export async function disconnectWalletConnect(provider: EthereumProvider): Promise<void> {
  await provider.disconnect();
}
