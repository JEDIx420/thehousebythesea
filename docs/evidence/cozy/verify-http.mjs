// Read-only proof that the served nested static build matches the reviewed artifact.
// node docs/evidence/cozy/verify-http.mjs <URL> <local build directory> <output JSON>
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
const [url,local,output]=process.argv.slice(2);
if(!url||!local||!output)throw Error('Expected URL, local build directory, output JSON');
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const manifest=await fs.readFile(path.join(local,'assets/manifest.json'));
const audio=await fs.readFile(path.join(local,'audio/manifest.json'));
const revision=crypto.createHash('sha256').update(manifest).update(audio).digest('hex').slice(0,16);
const html=await fetch(url).then(async r=>{if(!r.ok)throw Error(`HTML ${r.status}`);return r.text();});
const names=[...html.matchAll(/(?:src|href)="([^\"]+\.(?:js|css))"/g)].map(m=>m[1]);
const resources=[...names.map(n=>({url:new URL(n,url),file:'assets/'+path.basename(n)})),...['assets/atlas.png','assets/atlas.json','assets/manifest.json','audio/manifest.json',...JSON.parse(audio).tracks.map(t=>t.file),'THIRD_PARTY_NOTICES.txt'].map(file=>({url:new URL(`${file}?v=${revision}`,url),file}))];
const results=await Promise.all(resources.map(async({url,file})=>{const response=await fetch(url),bytes=Buffer.from(await response.arrayBuffer()),expected=await fs.readFile(path.join(local,file));return {url:String(url),status:response.status,contentType:response.headers.get('content-type'),bytes:bytes.length,sha256:hash(bytes),expectedSha256:hash(expected),match:response.ok&&bytes.equals(expected)};}));
const proof={checkedAt:new Date().toISOString(),url,revision,frames:JSON.parse(manifest).frames.length,results,pass:results.every(r=>r.match)};
await fs.writeFile(output,JSON.stringify(proof,null,2)+'\n');
console.log(JSON.stringify({pass:proof.pass,frames:proof.frames,resources:results.length,revision}));
if(!proof.pass)process.exitCode=1;
