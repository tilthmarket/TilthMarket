# Tilth

Borrow USDG against stock tokens, or lend it and earn interest. Tilth is an independent interface to [Morpho](https://docs.morpho.org) on Robinhood Chain (chain ID 4663).

**Live site:** https://www.tilthmarket.xyz

Tilth is not affiliated with Robinhood or Morpho.

## What it does

- **Borrow and lend:** 18 Morpho markets where stock tokens back USDG loans.
- **Earn:** deposits into vaults that Morpho lists, with a warning when little can be withdrawn.
- **Weekend desk:** how far each stock has moved while its on-chain price stands still.
- **Figures as text:** current figures in plain text at [/figures.txt](https://www.tilthmarket.xyz/figures.txt).

## Security

Tilth has no lending contracts of its own. It prepares transactions for Morpho's contracts, and your wallet signs them.

- Approvals cover the amount in front of you, plus 0.1% when a loan is closed. They are never unlimited.
- Every transaction is test-run before the wallet opens.
- New loans stop at 85% of the market's limit.
- Every market's ID is recalculated from its parameters, and mismatches are dropped.

**The Tilth website has not been audited.** The [Security page](https://www.tilthmarket.xyz/security) covers audits, price sources and what can go wrong.

To report a problem, write to tilthmarket@gmail.com. Please do not open a public issue for a security flaw.

## Run it locally

You need Node.js 22.

```
npm install
npm run build
node server.mjs
```

Then open http://localhost:4173. To use another RPC, set `RPC_URL`.

WalletConnect uses the Project ID in `public/cfg.js`. The ID is public and limited to Tilth's own domains, so use your own from dashboard.walletconnect.com, or leave it empty. Browser wallets work without it.

## Tests

```
npm test
python3 test/ui.py
```

`npm test` checks hashing, market IDs, transaction encoding and the maths. `test/ui.py` runs the full flows against a simulated wallet and network. It needs Playwright and the local server running.

## Layout

| Path | Contents |
|---|---|
| `public/` | Pages, styles and browser code. `chain.js` builds the transactions |
| `api/` | Vercel functions that fill pages with current figures |
| `shell/` | HTML for those pages |
| `test/` | Tests |
| `CHANGELOG.md` | What changed, by date |
| `vercel.json` | Routes, proxies, security headers and country limits |
