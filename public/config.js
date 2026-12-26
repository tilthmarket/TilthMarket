import {tokens} from './tokens.js';
// Logo files in public/icons; a token without one gets Tilth's own icon.
tokens(Object.fromEntries(['NVDA', 'AAPL', 'MSFT', 'GOOGL', 'AMZN', 'META', 'TSLA', 'QQQ', 'SPY', 'USO', 'SPCX', 'USDG'].map(s => [s, `icons/${s.toLowerCase()}.webp`])));
export {CFG} from './cfg.js';
