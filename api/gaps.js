// The weekend figures as data, for the app and anyone else.
import {gaps} from './_gaps.js';
export default async function handler(q,s){s.setHeader('content-type','application/json');try{const g=await gaps();s.setHeader('cache-control','public, max-age=60, s-maxage=600, stale-while-revalidate=86400');s.end(JSON.stringify(g))}catch(e){console.error('gaps:',e.message);s.statusCode=503;s.setHeader('cache-control','no-store');s.end('{"error":"not available"}')}}
