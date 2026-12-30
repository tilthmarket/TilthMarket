// Everything network-specific lives here. Addresses: docs.morpho.org and docs.robinhood.com/chain.
export const CFG = {
  chainId: 4663,
  chainName: 'Robinhood Chain',
  walletRpc: 'https://rpc.mainnet.chain.robinhood.com',
  explorer: 'https://robinhoodchain.blockscout.com',
  rpc: ['/rpc', '/rpc2'], // main route, then backup; proxied by vercel.json or server.mjs
  api: '/morpho',
  walletConnect: '5590039a84764fce97f383f05983b54f',      // project ID from dashboard.walletconnect.com; public by design, limited to your domains there
  morpho: '0x9D53d5E3bd5E8d4Cbfa6DB1ca238AEA02E651010',
  irm: '0x2BD3d5965B26B51814AC95127B2b80dD6CcC0fa1',
  usdg: '0x5fc5360D0400a0Fd4f2af552ADD042D716F1d168',
  multicall: '0xcA11bde05977b3631167028862bE2a173976CA11',
  vaults: '0x0FBad98595b0186dA120E41f77C102beb49f803c',  // Morpho's vault factory
  uniswap: '0x1f7d7550b1b028f7571e69a784071f0205fd2efa', // Uniswap v3 factory
  maxOfLimit: 85n,        // new loans may use at most this % of the liquidation limit
};
