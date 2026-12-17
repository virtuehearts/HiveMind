const toHex=b=>Array.from(b,x=>x.toString(16).padStart(2,'0')).join('');
const unhex=s=>Uint8Array.from(s.match(/../g)||[],x=>parseInt(x,16));
const enc=new TextEncoder(), digest=async b=>new Uint8Array(await crypto.subtle.digest('SHA-256',b)), double=async b=>digest(await digest(b));
const sorted=x=>Array.isArray(x)?x.map(sorted):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,sorted(x[k])])):x;
export const canonical=x=>JSON.stringify(sorted(x));
/* ---- secp256k1 (ported from Mya03: ECDSA on secp256k1 over double-SHA-256,
   DER-encoded, RFC 6979 deterministic nonce, low-S) ---- */
const SECP = {
  p: 0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEFFFFFC2Fn,
  n: 0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141n,
  gx: 0x79BE667EF9DCBBAC55A06295CE870B07029BFCDB2DCE28D959F2815B16F81798n,
  gy: 0x483ADA7726A3C4655DA4FBFC0E1108A8FD17B448A68554199C47D08FFB10D4B8n,
};
const _modInv = (a, m) => {
  let [old, cur] = [((a % m) + m) % m, m];
  let [x, y] = [1n, 0n];
  while (cur !== 0n) { const q = old / cur; [old, cur] = [cur, old - q * cur]; [x, y] = [y, x - q * y]; }
  return ((x % m) + m) % m;
};
const _modPow = (b, e, m) => { let r = 1n; b %= m; while (e) { if (e & 1n) r = r * b % m; b = b * b % m; e >>= 1n; } return r; };
const _secpAdd = (p, q) => {
  if (!p) return q; if (!q) return p;
  const [x1, y1] = p, [x2, y2] = q;
  if (x1 === x2 && y1 !== y2) return null;
  const lam = p === q
    ? (3n * x1 * x1) * _modInv(2n * y1, SECP.p) % SECP.p
    : (y2 - y1) * _modInv((x2 - x1 + SECP.p) % SECP.p, SECP.p) % SECP.p;
  const x3 = (((lam * lam - x1 - x2) % SECP.p) + SECP.p) % SECP.p;
  const y3 = (((lam * (x1 - x3) - y1) % SECP.p) + SECP.p) % SECP.p;
  return [x3, y3];
};
const _secpMul = (k, point = [SECP.gx, SECP.gy]) => {
  let result = null, addend = point;
  while (k) { if (k & 1n) result = _secpAdd(result, addend); addend = _secpAdd(addend, addend); k >>= 1n; }
  return result;
};
const _hexPad = (n, len) => n.toString(16).padStart(len, "0");
const secpPubkeyHex = secretBytes => {
  let k = BigInt("0x" + toHex(secretBytes)) % SECP.n;
  if (k === 0n) k = 1n;
  const [x, y] = _secpMul(k);
  return (y & 1n ? "03" : "02") + _hexPad(x, 64);
};
const _secpParsePub = hex => {
  const prefix = String(hex).slice(0, 2), x = BigInt("0x" + String(hex).slice(2));
  let y = _modPow((x * x * x + 7n) % SECP.p, (SECP.p + 1n) / 4n, SECP.p);
  if ((prefix === "03") !== ((y & 1n) === 1n)) y = SECP.p - y;
  return [x, y];
};
const _hmac = async (keyBytes, data) => {
  const key = await crypto.subtle.importKey("raw", keyBytes, {name: "HMAC", hash: "SHA-256"}, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", key, data));
};
const _derEncode = (r, s) => {
  const intBytes = n => {
    let b = [], v = n;
    while (v > 0n) { b.unshift(Number(v & 0xffn)); v >>= 8n; }
    if (!b.length) b = [0];
    if (b[0] & 0x80) b.unshift(0);
    return b;
  };
  const rb = intBytes(r), sb = intBytes(s);
  const body = [0x02, rb.length, ...rb, 0x02, sb.length, ...sb];
  return new Uint8Array([0x30, body.length, ...body]);
};
const _derParse = sigHex => {
  const b = unhex(sigHex);
  if (b[0] !== 0x30) throw new Error("bad DER");
  let i = 2, len = b[1];
  if (len & 0x80) { const n = len & 0x7f; len = 0; for (let j = 0; j < n; j++) len = (len << 8) | b[2 + j]; i = 2 + n; }
  if (b[i] !== 0x02) throw new Error("bad DER");
  const rl = b[i + 1], r = BigInt("0x" + toHex(b.slice(i + 2, i + 2 + rl))); i += 2 + rl;
  const sl = b[i + 1], s = BigInt("0x" + toHex(b.slice(i + 2, i + 2 + sl)));
  return [r, s];
};
const secpSignDigest = async (secretBytes, digestBytes) => {
  let k0 = BigInt("0x" + toHex(secretBytes)) % SECP.n;
  if (k0 === 0n) throw new Error("invalid secret");
  const z1 = BigInt("0x" + toHex(digestBytes)) % SECP.n;
  const bx = new Uint8Array([...unhex(_hexPad(k0, 64)), ...unhex(_hexPad(z1, 64))]);
  let v = new Uint8Array(32).fill(1), k = new Uint8Array(32).fill(0);
  k = await _hmac(k, new Uint8Array([...v, 0, ...bx])); v = await _hmac(k, v);
  k = await _hmac(k, new Uint8Array([...v, 1, ...bx])); v = await _hmac(k, v);
  let kk;
  for (;;) {
    v = await _hmac(k, v); kk = BigInt("0x" + toHex(v));
    if (kk >= 1n && kk < SECP.n) break;
    k = await _hmac(k, new Uint8Array([...v, 0])); v = await _hmac(k, v);
  }
  const [rx] = _secpMul(kk);
  const r = rx % SECP.n;
  if (r === 0n) throw new Error("degenerate nonce");
  const z = BigInt("0x" + toHex(digestBytes));
  let s = (_modInv(kk, SECP.n) * (z + r * k0)) % SECP.n;
  if (s === 0n) throw new Error("degenerate signature");
  if (s > SECP.n / 2n) s = SECP.n - s;
  return toHex(_derEncode(r, s));
};
const secpVerifyDigest = async (pubkeyHex, digestBytes, sigHex) => {
  try {
    const [r, s] = _derParse(sigHex);
    if (r < 1n || r >= SECP.n || s < 1n || s >= SECP.n) return false;
    const z = BigInt("0x" + toHex(digestBytes)) % SECP.n;
    const w = _modInv(s, SECP.n);
    const pt = _secpAdd(_secpMul((z * w) % SECP.n), _secpMul((r * w) % SECP.n, _secpParsePub(pubkeyHex)));
    if (!pt) return false;
    return (pt[0] % SECP.n) === r;
  } catch { return false; }
};

export const sha=async s=>toHex(await digest(typeof s==='string'?enc.encode(s):s));
export const hex=toHex,fromHex=unhex;
function ripemd160(msg){
 const r1=[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,7,4,13,1,10,6,15,3,12,0,9,5,2,14,11,8,3,10,14,4,9,15,8,1,2,7,0,6,13,11,5,12,1,9,11,10,0,8,12,4,13,3,7,15,14,5,6,2,4,0,5,9,7,12,2,10,14,1,3,8,11,6,15,13];
 const r2=[5,14,7,0,9,2,11,4,13,6,15,8,1,10,3,12,6,11,3,7,0,13,5,10,14,15,8,12,4,9,1,2,15,5,1,3,7,14,6,9,11,8,12,2,10,0,4,13,8,6,4,1,3,11,15,0,5,12,2,13,9,7,10,14,12,15,10,4,1,5,8,7,6,2,13,14,0,3,9,11];
 const s1=[11,14,15,12,5,8,7,9,11,13,14,15,6,7,9,8,7,6,8,13,11,9,7,15,7,12,15,9,11,7,13,12,11,13,6,7,14,9,13,15,14,8,13,6,5,12,7,5,11,12,14,15,14,15,9,8,9,14,5,6,8,6,5,12,9,15,5,11,6,8,13,12,5,12,13,14,11,8,5,6];
 const s2=[8,9,9,11,13,15,15,5,7,7,8,11,14,14,12,6,9,13,15,7,12,8,9,11,7,7,12,7,6,15,13,11,9,7,15,11,8,6,6,14,12,13,5,14,13,13,7,5,15,5,8,11,14,14,6,14,6,9,12,9,12,5,15,8,8,5,12,9,12,5,14,6,8,13,6,5,15,13,11,11];
 const rol=(x,n)=>(x<<n)|(x>>>(32-n));
 const f=(j,x,y,z)=>j<16?x^y^z:j<32?(x&y)|(~x&z):j<48?(x|~y)^z:j<64?(x&z)|(y&~z):x^(y|~z);
 const K1=[0,0x5a827999,0x6ed9eba1,0x8f1bbcdc,0xa953fd4e],K2=[0x50a28be6,0x5c4dd124,0x6d703ef3,0x7a6d76e9,0];
 const ml=msg.length,padLen=((ml+9+63)>>6<<6),buf=new Uint8Array(padLen);buf.set(msg);buf[ml]=0x80;
 const dv=new DataView(buf.buffer);dv.setUint32(padLen-8,(ml*8)>>>0,true);dv.setUint32(padLen-4,Math.floor(ml/0x20000000),true);
 let h0=0x67452301,h1=0xefcdab89,h2=0x98badcfe,h3=0x10325476,h4=0xc3d2e1f0;
 for(let off=0;off<padLen;off+=64){
  const X=[];for(let i=0;i<16;i++)X[i]=dv.getUint32(off+i*4,true);
  let[a1,b1,c1,d1,e1]=[h0,h1,h2,h3,h4],[a2,b2,c2,d2,e2]=[h0,h1,h2,h3,h4];
  for(let j=0;j<80;j++){
   let t=(rol((a1+f(j,b1,c1,d1)+X[r1[j]]+K1[j>>4])|0,s1[j])+e1)|0;a1=e1;e1=d1;d1=rol(c1,10);c1=b1;b1=t;
   t=(rol((a2+f(79-j,b2,c2,d2)+X[r2[j]]+K2[j>>4])|0,s2[j])+e2)|0;a2=e2;e2=d2;d2=rol(c2,10);c2=b2;b2=t;
  }
  const t=(h1+c1+d2)|0;h1=(h2+d1+e2)|0;h2=(h3+e1+a2)|0;h3=(h4+a1+b2)|0;h4=(h0+b1+c2)|0;h0=t;
 }
 const out=new Uint8Array(20),od=new DataView(out.buffer);[h0,h1,h2,h3,h4].forEach((x,i)=>od.setUint32(i*4,x>>>0,true));return out;
}
const _uncompressedHex=raw=>{const[x,y]=_secpMul(BigInt('0x'+toHex(raw))%SECP.n);return '04'+_hexPad(x,64)+_hexPad(y,64)};
const _base58check=async payload=>{const full=new Uint8Array([...payload,...(await double(payload)).slice(0,4)]);const B58='123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';let n=BigInt('0x'+toHex(full)),out='';while(n>0n){out=B58[Number(n%58n)]+out;n/=58n}let z=0;while(z<full.length&&full[z]===0)z++;return '1'.repeat(z)+out};
export async function identity(raw){
 if(raw.length!==32||BigInt('0x'+toHex(raw))===0n||BigInt('0x'+toHex(raw))>=SECP.n)throw Error('Invalid key');
 const pubkey=secpPubkeyHex(raw),h=await sha(unhex(pubkey));
 const uncomp=_uncompressedHex(raw),h160=toHex(ripemd160(unhex(uncomp))),fp=h160.slice(0,12).toUpperCase();
 const btc=await _base58check(new Uint8Array([0,...ripemd160(await digest(unhex(pubkey)))]));
 return {secret:raw,pubkey,node_id:'node-'+h.slice(0,12),fingerprint:'NODE-'+h.slice(0,16).toUpperCase().match(/.{1,4}/g).join('-'),jn1_id:'jn1'+h160,ceti_fingerprint:'CETI-'+fp.slice(0,4)+'-'+fp.slice(4,8)+'-'+fp.slice(8,12),btc_address:btc,public_uncompressed:uncomp};
}
/* One cassette, every chamber: JSON cassette, raw 32-byte secret, or hex. */
export async function identityFromCassette(input){
 let bytes=null;
 if(input instanceof ArrayBuffer)bytes=new Uint8Array(input);
 else if(ArrayBuffer.isView(input))bytes=new Uint8Array(input.buffer,input.byteOffset,input.byteLength);
 if(bytes&&bytes.length===32)return identity(bytes.slice());
 const text=(bytes?new TextDecoder().decode(bytes):String(input)).trim();
 if(/^[0-9a-fA-F]{64}$/.test(text))return identity(unhex(text));
 let d;try{d=JSON.parse(text)}catch{throw Error('identity.dat: not a cassette')}
 if(!d||typeof d.secret!=='string')throw Error('identity.dat: missing secret');
 const id=await identity(unhex(d.secret));
 if(d.node_id&&d.node_id!==id.jn1_id)throw Error('identity.dat: node_id does not match secret');
 if(d.hive_id&&d.hive_id!==id.node_id)throw Error('identity.dat: hive_id does not match secret');
 if(d.public&&d.public!==id.public_uncompressed)throw Error('identity.dat: public key does not match secret');
 return id;
}
export function cassetteDict(id){return{scheme:'ECDSA-SHA256d-DER-secp256k1',secret:toHex(id.secret),public:id.public_uncompressed,node_id:id.jn1_id,prefix:'CETI',fingerprint:id.ceti_fingerprint,hive_id:id.node_id,hive_fingerprint:id.fingerprint}}
export async function verifyLedger(events,id){
 let prev='0'.repeat(64);if(!Array.isArray(events))return false;
 for(let i=0;i<events.length;i++){const {signature,event_hash,...body}=events[i];if(body.index!==i||body.node_id!==id.node_id||body.prev_hash!==prev||!await secpVerifyDigest(id.pubkey,await double(enc.encode(canonical(body))),signature)||toHex(await double(enc.encode(canonical({...body,signature}))))!==event_hash)return false;prev=event_hash}return true;
}
export async function append(events,id,kind,path,sha256,size,detail){
 if(!await verifyLedger(events,id))throw Error('Invalid ledger');
 async function add(body){const signature=await secpSignDigest(id.secret,await double(enc.encode(canonical(body))));const e={...body,signature};e.event_hash=toHex(await double(enc.encode(canonical(e))));events.push(e);return e}
 if(!events.length)await add({index:0,prev_hash:'0'.repeat(64),kind:'genesis',path:'',sha256:'',size:0,created_at:Math.floor(Date.now()/1000),node_id:id.node_id});
 return add({index:events.length,prev_hash:events.at(-1).event_hash,kind,path,sha256,size,detail,created_at:Math.floor(Date.now()/1000),node_id:id.node_id});
}
