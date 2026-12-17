// SEAR bounded renderer: imported disks are data, never executable extensions.
const approved = Object.freeze({
 hello:'print({{message}})\n',
 greet:'name = {{name}}\nprint(f"Hello, {name}!")\n',
 repeat:'for _ in range({{count}}):\n    print({{message}})\n',
 add:'a = {{a}}\nb = {{b}}\nprint(a + b)\n'
});
const specs={hello:{message:['string',160]},greet:{name:['string',80]},repeat:{message:['string',160],count:['integer',1,20]},add:{a:['integer',-1000000,1000000],b:['integer',-1000000,1000000]}};
export function validateDisk(disk){
 if(!disk||disk.schema!=='darknet.hivemind.code-emu.v1'||disk.id!=='basic-python'||disk.version!=='1.0.0'||!Array.isArray(disk.templates)||disk.templates.length!==4)throw Error('Unrecognized disk format/version');
 const seen=new Set();
 for(const t of disk.templates){
  if(!Object.hasOwn(approved,t.id)||seen.has(t.id)||t.source!==approved[t.id]||typeof t.title!=='string'||!Array.isArray(t.keywords)||t.keywords.some(k=>typeof k!=='string'||k.length>40))throw Error('Unapproved template');
  seen.add(t.id); render(t,t.example?.parameters||{});
 }
 return disk;
}
const tokens=s=>s.toLowerCase().match(/[a-z]+/g)||[];
export function retrieve(disk,request){
 const words=new Set(tokens(request));
 return disk.templates.map(t=>({template:t,score:t.keywords.filter(k=>words.has(k.toLowerCase())).length+(t.id==='repeat'&&words.has('times')?2:0)+(t.id==='greet'&&words.has('greet')?2:0)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||a.template.id.localeCompare(b.template.id));
}
export function deterministicPlan(t,request){
 const p={...t.example.parameters};const quoted=request.match(/"([^"\r\n]{1,160})"/);
 if(t.id==='hello'||t.id==='repeat'){if(quoted)p.message=quoted[1];}
 if(t.id==='greet'){const name=quoted?.[1]||request.match(/\b(?:greet|welcome)\s+([A-Za-z][A-Za-z -]{0,60}?)(?:[.!?]?$|\s+(?:in|using|with)\b)/i)?.[1];if(name)p.name=name.trim();}
 if(t.id==='repeat'){const n=request.match(/\b(\d+)\s+times\b/i);if(n)p.count=Number(n[1]);}
 if(t.id==='add'){const n=request.match(/(-?\d+)\s*(?:\+|and|plus)\s*(-?\d+)/i);if(n){p.a=Number(n[1]);p.b=Number(n[2]);}}
 return p;
}
export function render(t,p){
 if(!Object.hasOwn(approved,t.id)||t.source!==approved[t.id])throw Error('Template not allowlisted');
 const spec=specs[t.id];if(!p||typeof p!=='object'||Array.isArray(p)||Object.keys(p).length!==Object.keys(spec).length||Object.keys(p).some(k=>!Object.hasOwn(spec,k)))throw Error('Parameter keys mismatch');
 const vals={};
 for(const [k,[type,a,b]] of Object.entries(spec)){
  const v=p[k];if(type==='string'){if(typeof v!=='string'||!v.length||v.length>a||/[\u0000-\u001f\u007f-\u009f\uD800-\uDFFF]/u.test(v))throw Error('Invalid string: '+k);vals[k]=JSON.stringify(v);}
  else{if(!Number.isSafeInteger(v)||v<a||v>b)throw Error('Invalid integer: '+k);vals[k]=String(v);}
 }
 const code=t.source.replace(/\{\{([a-z]+)\}\}/g,(_,k)=>vals[k]);
 const stdout=t.id==='hello'?p.message+'\n':t.id==='greet'?'Hello, '+p.name+'!\n':t.id==='repeat'?(p.message+'\n').repeat(p.count):String(p.a+p.b)+'\n';
 return {code,stdout};
}
