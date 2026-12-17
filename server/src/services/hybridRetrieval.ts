import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import type { EmuMemoryLayer } from './emuMemoryLayer';
import type { MemoryBlock } from '../types';

let embedder: Promise<any> | undefined;
const hash = (s:string) => createHash('sha256').update(s).digest('hex');
export async function retrieveHybrid(memory: EmuMemoryLayer, query:string, sessionId:string, tags:string[] = []) {
  const keyword = memory.findRelevantBlocks(query, {sessionId,tags,limit:8});
  const warnings:string[] = [];
  const vector:MemoryBlock[] = [];
  const mounts = memory.getSessionMounts(sessionId).filter(m => fs.existsSync(path.join(m.path,'lancedb')));
  if (mounts.length) {
    try {
      if (!embedder) embedder = import('@xenova/transformers').then(({pipeline}) => pipeline('feature-extraction','Xenova/all-MiniLM-L6-v2'));
      const model = await embedder;
      const output = await model(query.slice(0,4000), {pooling:'mean',normalize:true});
      const embedding = Array.from(output.data as Iterable<number>);
      const lance = await import('@lancedb/lancedb');
      for (const mount of mounts) {
        try {
          const dir = fs.realpathSync(path.join(mount.path,'lancedb'));
          if (!dir.startsWith(fs.realpathSync(mount.path)+path.sep)) throw new Error('Outside capsule');
          const db = await lance.connect(dir);
          const table = await db.openTable('chunks');
          let rows:any[];
          try { rows = await table.vectorSearch(embedding).column('vector').limit(4).toArray(); }
          catch { rows = await table.vectorSearch(embedding).column('embedding').limit(4).toArray(); }
          for (const row of rows) {
            const text = String(row.text || '');
            const distance = Number(row._distance);
            if (!text || !Number.isFinite(distance) || distance > 1.3) continue;
            vector.push({id:'vec-'+hash(mount.id+':'+String(row.id)+':'+text).slice(0,32),title:mount.name,content:text,summary:text.slice(0,140),source:'emu:'+mount.id,intent:'fact',tags:[],createdAt:mount.lastModified || new Date(0).toISOString(),updatedAt:mount.lastModified || new Date(0).toISOString(),score:1/(1+distance),isPrivate:true});
          }
        } catch { warnings.push('Vector index unavailable for '+mount.id+'; using text fallback.'); }
      }
    } catch { embedder=undefined; warnings.push('Embedding runtime unavailable; using text fallback.'); }
  }
  // Interleave ranked lists and deduplicate by content; bound context.
  vector.sort((a,b)=>b.score-a.score);
  const blocks:MemoryBlock[]=[]; const seen = new Set<string>();
  for(let i=0;i<Math.max(keyword.length,vector.length)&&blocks.length<6;i++){
    for(const item of [vector[i],keyword[i]]) if(item&&!seen.has(hash(item.content))&&blocks.length<6){seen.add(hash(item.content));blocks.push(item);}
  }
  return {blocks, mode:vector.length?(keyword.length?'hybrid':'vector'):'keyword', warnings};
}
