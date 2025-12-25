import { createSmartAccountClient } from "permissionless";
import { toSimpleSmartAccount } from "permissionless/accounts";
import { entryPoint07Address } from "viem/account-abstraction";
import { createPublicClient, http, parseEther, type Hex } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { baseSepolia, polygonAmoy, sepolia, type Chain } from "viem/chains";

export type AaConfig = {
  chainId: number;
  rpcUrl: string;
  bundlerUrl: string;
};

export function getViemChain(chainId: number): Chain {
  switch (chainId) {
    case sepolia.id:
      return sepolia;
    case baseSepolia.id:
      return baseSepolia;
    case polygonAmoy.id:
      return polygonAmoy;
    default:
      throw new Error(`Unsupported chainId for AA: ${chainId}`);
  }
}

export async function getSmartAccountAddress(config: AaConfig, ownerPrivateKey: Hex): Promise<string> {
  const chain = getViemChain(config.chainId);
  const owner = privateKeyToAccount(ownerPrivateKey);
  const publicClient = createPublicClient({ chain, transport: http(config.rpcUrl) });

  const account = await toSimpleSmartAccount({
    client: publicClient,
    owner,
    entryPoint: { address: entryPoint07Address, version: "0.7" },
  });

  return account.address;
}

export async function aaSendNative(
  config: AaConfig,
  ownerPrivateKey: Hex,
  to: Hex,
  amountEth: string,
): Promise<string> {
  const chain = getViemChain(config.chainId);
  const owner = privateKeyToAccount(ownerPrivateKey);
  const publicClient = createPublicClient({ chain, transport: http(config.rpcUrl) });

  const account = await toSimpleSmartAccount({
    client: publicClient,
    owner,
    entryPoint: { address: entryPoint07Address, version: "0.7" },
  });

  const smartAccountClient = createSmartAccountClient({
    account,
    chain,
    bundlerTransport: http(config.bundlerUrl),
  });

  const hash = await smartAccountClient.sendTransaction({
    to,
    value: parseEther(amountEth),
  });

  return hash;
}
