This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

## Demo wallet setup

1. Create an env file:

```bash
cp .env.example .env.local
```

2. Set required env vars:

- **NEXT_PUBLIC_WC_PROJECT_ID**
  - WalletConnect v2 Project ID (Reown Cloud).
- **NEXT_PUBLIC_RPC_URL_SEPOLIA** / **NEXT_PUBLIC_RPC_URL_BASE_SEPOLIA** / **NEXT_PUBLIC_RPC_URL_POLYGON_AMOY**
  - RPC URLs used for read + sending when using the local vault wallet (per-chain).
  - If you only set **NEXT_PUBLIC_RPC_URL**, it is used as a fallback for Sepolia.
- **NEXT_PUBLIC_BUNDLER_URL**
  - ERC-4337 bundler endpoint (required only if you enable Smart Account mode).

3. Run the dev server:

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Wallet features in this demo

- **Local encrypted vault (non-custodial)**
  - Create a new wallet (mnemonic generated in-browser)
  - Import mnemonic or private key
  - Encrypt/decrypt vault using WebCrypto (AES-GCM + PBKDF2)
  - Persist encrypted blob to localStorage
- **WalletConnect**
  - Connect to mobile wallets
  - Sign/send transactions via the connected wallet
- **Balances and transfers**
  - Native balance
  - Optional ERC-20 balance by token address
  - Native send
  - ERC-20 transfer

## Security notes (important)

- This is a **development demo**, not a production wallet.
- For production you should:
  - Use a hardened secure storage strategy (Keychain/Keystore on mobile, extension storage w/ OS-level encryption, etc.).
  - Add phishing-resistant transaction simulation and clear signing previews.
  - Add rate limiting / anti-automation protections for RPC usage.
  - Add comprehensive error handling, telemetry (non-sensitive), and a security review.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
