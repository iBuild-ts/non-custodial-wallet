export type SupportedChain = {
  chainId: number;
  name: string;
  nativeSymbol: string;
  rpcUrl: string;
  blockExplorerUrl?: string;
};

export const sepolia: SupportedChain = {
  chainId: 11155111,
  name: "Ethereum Sepolia",
  nativeSymbol: "ETH",
  rpcUrl: process.env.NEXT_PUBLIC_RPC_URL_SEPOLIA ?? process.env.NEXT_PUBLIC_RPC_URL ?? "",
  blockExplorerUrl: "https://sepolia.etherscan.io",
};

export const baseSepolia: SupportedChain = {
  chainId: 84532,
  name: "Base Sepolia",
  nativeSymbol: "ETH",
  rpcUrl: process.env.NEXT_PUBLIC_RPC_URL_BASE_SEPOLIA ?? "",
  blockExplorerUrl: "https://sepolia.basescan.org",
};

export const polygonAmoy: SupportedChain = {
  chainId: 80002,
  name: "Polygon Amoy",
  nativeSymbol: "MATIC",
  rpcUrl: process.env.NEXT_PUBLIC_RPC_URL_POLYGON_AMOY ?? "",
  blockExplorerUrl: "https://amoy.polygonscan.com",
};

export const supportedChains: SupportedChain[] = [sepolia, baseSepolia, polygonAmoy];

export function getChain(chainId: number): SupportedChain {
  const found = supportedChains.find((c) => c.chainId === chainId);
  if (!found) throw new Error(`Unsupported chainId: ${chainId}`);
  return found;
}
