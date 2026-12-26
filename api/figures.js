// Every main figure as plain text: /figures.txt, and /llms.txt for AI tools.
import {all,text} from './_words.js';
import {stamp} from '../public/sources.js';
export default async function handler(q,s){s.setHeader('content-type','text/plain; charset=utf-8');try{const l=await all();if(!l.length)throw Error('no plots');const t=text(l,stamp(new Date()));s.setHeader('cache-control','public, max-age=0, s-maxage=120, stale-while-revalidate=3600');s.end(t)}catch(e){console.error('figures:',e.message);s.statusCode=503;s.setHeader('cache-control','no-store');s.end('The figures could not be read right now. Try again in a minute.\n')}}
