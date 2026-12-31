// Run node scripts/version-assets.mjs before committing changes to CSS or JS.
import {readFileSync, writeFileSync, readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
const root = new URL('../',import.meta.url);
for (const name of readdirSync(root).filter(n=>n.endsWith('.html'))) {
  const path = new URL(name,root);
  const src = readFileSync(path,'utf8');
  const output = src.replace(/((?:href|src)=")([\w./-]+\.(?:css|js))(?:\?v=[\w-]+)?"/g, (match,start,asset)=>{
    const version = createHash('sha256').update(readFileSync(new URL(asset,root))).digest('hex').slice(0,12);
    return start + asset + '?v=' + version + '"';
  });
  if(output!==src) writeFileSync(path,output);
}
