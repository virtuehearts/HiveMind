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
export async function identity(raw){
 if(raw.length!==32||BigInt('0x'+toHex(raw))===0n||BigInt('0x'+toHex(raw))>=SECP.n)throw Error('Invalid key');
 const pubkey=secpPubkeyHex(raw),h=await sha(unhex(pubkey));
 return {secret:raw,pubkey,node_id:'node-'+h.slice(0,12),fingerprint:'NODE-'+h.slice(0,16).toUpperCase().match(/.{1,4}/g).join('-')};
}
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
