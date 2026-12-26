// Bundled into public/wc.js by build.mjs, and loaded only when a visitor picks WalletConnect.
import {EthereumProvider} from '@walletconnect/ethereum-provider';
import QR from 'qrcode';
export const make=o=>EthereumProvider.init({showQrModal:false,telemetryEnabled:false,...o});
// One SVG path for the dark squares, plus the side length.
export function qr(text){const m=QR.create(text,{errorCorrectionLevel:'M'}).modules,n=m.size;let d='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(m.data[y*n+x])d+=`M${x} ${y}h1v1h-1z`;return{n,d}}
