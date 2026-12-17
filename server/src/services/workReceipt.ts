import { createHash, generateKeyPairSync, randomUUID, sign, verify, createPrivateKey, createPublicKey } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
const digest = (text:string) => createHash('sha256').update(text).digest('hex');
export type Work = {kind:string;model:string;mode:string;query:string;answer:string;sources:{id:string;text:string}[];latencyMs:number};
export function signWorkReceipt(work:Work, dir=path.resolve(process.cwd(),'.hivemind','identity')) {
  fs.mkdirSync(dir,{recursive:true,mode:0o700});
  const file=path.join(dir,'ed25519.pem');
  if(!fs.existsSync(file)){
    const key=generateKeyPairSync('ed25519').privateKey.export({type:'pkcs8',format:'pem'});
    try{fs.writeFileSync(file,key,{mode:0o600,flag:'wx'});}catch(error){if((error as NodeJS.ErrnoException).code!=='EEXIST')throw error;}
  }
  const key=createPrivateKey(fs.readFileSync(file));
  const publicKey=createPublicKey(key).export({type:'spki',format:'pem'}).toString();
  // Salting prevents straightforward cross-receipt equality checks, not guessing known inputs.
  const id=randomUUID();
  const payload={schema:'darknet.hivemind.receipt.v1',id,createdAt:new Date().toISOString(),kind:work.kind,model:work.model,retrieval:work.mode,queryHash:digest(id+':'+work.query),answerHash:digest(id+':'+work.answer),sources:work.sources.map(s=>({id:s.id,sha256:digest(id+':'+s.text)})),latencyMs:work.latencyMs};
  const signature=sign(null,Buffer.from(JSON.stringify(payload)),key).toString('base64');
  return {payload,publicKey,signature};
}
export function verifyWorkReceipt(receipt:ReturnType<typeof signWorkReceipt>,trustedPublicKey:string):boolean{
  try{return receipt.publicKey===trustedPublicKey&&verify(null,Buffer.from(JSON.stringify(receipt.payload)),createPublicKey(trustedPublicKey),Buffer.from(receipt.signature,'base64'));}catch{return false;}
}
