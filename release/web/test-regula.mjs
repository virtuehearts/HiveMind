import assert from 'node:assert/strict';import {writeFileSync} from 'node:fs';import {identity,append,verifyLedger,sha} from './regula-node.mjs';
const id=await identity(Uint8Array.from({length:32},(_,i)=>i===31?1:0)),events=[];
assert.equal(id.pubkey,'0279be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798');
await append(events,id,'code-build','receipt.json',await sha('test'),4,'interop');assert(await verifyLedger(events,id));writeFileSync('browser-ledger-fixture.json',JSON.stringify(events));events[1].detail='tampered';assert(!(await verifyLedger(events,id)));console.log('Browser secp256k1 ledger PASS');
