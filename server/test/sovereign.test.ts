import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { signWorkReceipt,verifyWorkReceipt } from '../src/services/workReceipt';
import { cloudPrompt } from '../src/services/semanticFirewall';
import { EmuMemoryLayer } from '../src/services/emuMemoryLayer';

test('receipts are signed, persistent, and detect mutation',()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'hive-key-'));
  try{
    const work={kind:'test',model:'mock',mode:'keyword',query:'private secret',answer:'answer',sources:[],latencyMs:12};
    const receipt=signWorkReceipt(work,dir);
    assert.ok(verifyWorkReceipt(receipt,receipt.publicKey));
    assert.equal(signWorkReceipt(work,dir).publicKey,receipt.publicKey);
    assert.ok(!JSON.stringify(receipt).includes(work.query));
    receipt.payload.latencyMs++;
    assert.ok(!verifyWorkReceipt(receipt,receipt.publicKey));
  }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
test('cloud prompt masks common email and long numeric identifiers',()=>{
  assert.equal(cloudPrompt('Email hello@example.com or 123456789'), 'Email [EMAIL] or [NUMBER]');
});
test('session mount isolation and unrelated retrieval',()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'hive-memory-'));
  try{
    const root=path.join(dir,'emus');fs.mkdirSync(path.join(root,'test.emu'),{recursive:true});fs.writeFileSync(path.join(root,'test.emu','notes.md'),'A zirconium reactor calibration record.');
    const m=new EmuMemoryLayer({emuBasePath:root,storePath:path.join(dir,'memory.json')});
    assert.equal(m.findRelevantBlocks('zirconium',{sessionId:'one'}).length,1);
    m.setSessionMount('one','test',false);
    assert.equal(m.findRelevantBlocks('zirconium',{sessionId:'one'}).length,0);
    assert.equal(m.findRelevantBlocks('zirconium',{sessionId:'two'}).length,1);
    assert.equal(m.findRelevantBlocks('elephant',{sessionId:'two'}).length,0);
    assert.equal(m.findRelevantBlocks('zirconium',{publicOnly:true}).length,0);
  }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
