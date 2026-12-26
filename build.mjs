// npm install && node build.mjs  ->  public/wc.js. Vercel runs this on every deployment.
import {build} from 'esbuild';
// Tilth draws its own QR code, so Reown's large window library is left out.
const skip={name:'no-appkit',setup(b){b.onResolve({filter:/^@reown\/appkit/},a=>({path:a.path,namespace:'none'}));b.onLoad({filter:/.*/,namespace:'none'},()=>({contents:'module.exports={}'}))}};
await build({entryPoints:['src/wc.js'],outfile:'public/wc.js',bundle:true,minify:true,format:'esm',platform:'browser',target:'es2022',legalComments:'none',define:{global:'globalThis','process.env.NODE_ENV':'"production"','process.env':'{}'},plugins:[skip],logLevel:'info'});
