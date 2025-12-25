import { Contract, type Provider, type Signer } from "ethers";

const ERC20_ABI = [
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)",
  "function balanceOf(address) view returns (uint256)",
  "function transfer(address,uint256) returns (bool)",
];

export function erc20Read(address: string, provider: Provider): Contract {
  return new Contract(address, ERC20_ABI, provider);
}

export function erc20Write(address: string, signer: Signer): Contract {
  return new Contract(address, ERC20_ABI, signer);
}
