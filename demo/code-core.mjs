// SEAR bounded reconstruction. Template source and schema are fixed locally, not supplied by a model.
const approved=Object.freeze({
  "hello": "print({{message}})\n",
  "greet": "name = {{name}}\nprint(f\"Hello, {name}!\")\n",
  "repeat": "for _ in range({{count}}):\n    print({{message}})\n",
  "add": "a = {{a}}\nb = {{b}}\nprint(a + b)\n",
  "multiply": "a = {{a}}\nb = {{b}}\nprint(a * b)\n",
  "parity": "n = {{n}}\nprint(\"even\" if n % 2 == 0 else \"odd\")\n",
  "temperature": "celsius = {{celsius}}\nprint(f\"{celsius * 9 / 5 + 32:.1f}\")\n",
  "list_sum": "numbers = [{{a}}, {{b}}, {{c}}]\nprint(sum(numbers))\n",
  "reverse": "text = {{text}}\nprint(text[::-1])\n",
  "factorial": "result = 1\nfor n in range(2, {{n}} + 1):\n    result *= n\nprint(result)\n"
});
const specs={
  "hello": {
    "message": [
      "string",
      160
    ]
  },
  "greet": {
    "name": [
      "string",
      80
    ]
  },
  "repeat": {
    "message": [
      "string",
      160
    ],
    "count": [
      "integer",
      1,
      20
    ]
  },
  "add": {
    "a": [
      "integer",
      -1000000,
      1000000
    ],
    "b": [
      "integer",
      -1000000,
      1000000
    ]
  },
  "multiply": {
    "a": [
      "integer",
      -1000000,
      1000000
    ],
    "b": [
      "integer",
      -1000000,
      1000000
    ]
  },
  "parity": {
    "n": [
      "integer",
      -1000000,
      1000000
    ]
  },
  "temperature": {
    "celsius": [
      "integer",
      -273,
      1000
    ]
  },
  "list_sum": {
    "a": [
      "integer",
      -1000000,
      1000000
    ],
    "b": [
      "integer",
      -1000000,
      1000000
    ],
    "c": [
      "integer",
      -1000000,
      1000000
    ]
  },
  "reverse": {
    "text": [
      "string",
      160
    ]
  },
  "factorial": {
    "n": [
      "integer",
      0,
      18
    ]
  }
};
const defaults={
  "hello": {
    "message": "Hello, world!"
  },
  "greet": {
    "name": "Mya"
  },
  "repeat": {
    "message": "Hello, world!",
    "count": 3
  },
  "add": {
    "a": 2,
    "b": 3
  },
  "multiply": {
    "a": 6,
    "b": 7
  },
  "parity": {
    "n": 8
  },
  "temperature": {
    "celsius": 20
  },
  "list_sum": {
    "a": 1,
    "b": 2,
    "c": 3
  },
  "reverse": {
    "text": "HiveMind"
  },
  "factorial": {
    "n": 5
  }
};
const keywords={
  "hello": [
    "hello",
    "world",
    "print",
    "message",
    "display",
    "output"
  ],
  "greet": [
    "greet",
    "greeting",
    "name",
    "welcome"
  ],
  "repeat": [
    "repeat",
    "loop",
    "times",
    "count",
    "for"
  ],
  "add": [
    "add",
    "sum",
    "plus",
    "calculate",
    "addition"
  ],
  "multiply": [
    "multiply",
    "product",
    "multiplication",
    "times"
  ],
  "parity": [
    "even",
    "odd",
    "parity"
  ],
  "temperature": [
    "celsius",
    "fahrenheit",
    "temperature",
    "convert"
  ],
  "list_sum": [
    "list",
    "total",
    "sum",
    "items",
    "array"
  ],
  "reverse": [
    "reverse",
    "backwards",
    "backward",
    "string"
  ],
  "factorial": [
    "factorial"
  ]
};

export function validateDisk(disk){
 if(!disk||disk.schema!=='darknet.hivemind.code-emu.v1'||disk.id!=='basic-python'||disk.version!=='1.1.0'||!Array.isArray(disk.templates)||disk.templates.length!==10)throw Error('Unrecognized disk format/version');
 const seen=new Set();
 for(const t of disk.templates){
  if(!t||!Object.hasOwn(approved,t.id)||seen.has(t.id)||t.source!==approved[t.id]||typeof t.title!=='string'||JSON.stringify(t.keywords)!==JSON.stringify(keywords[t.id]))throw Error('Unapproved template');
  seen.add(t.id);
  if(JSON.stringify(t.example?.parameters)!==JSON.stringify(defaults[t.id]))throw Error('Unapproved defaults');
  if(render(t,t.example.parameters).stdout!==t.example.stdout)throw Error('Example output mismatch');
 }
 return disk;
}
export function retrieve(disk,request){
 // Literal data must not influence intent classification.
 const intent=request.replace(/"[^"\r\n]*"/g,' ').toLowerCase();
 const words=new Set(intent.match(/[a-z]+/g)||[]);
 const priorities=[
 ['factorial',/\bfactorial\b/],['temperature',/\b(celsius|fahrenheit)\b/],['parity',/\b(even|odd|parity)\b/],['reverse',/\b(reverse|backwards?|backward)\b/],['list_sum',/\b(list|array|items)\b/],['repeat',/\b(repeat|loop)\b|\bprint\b.*\b\d+\s+times\b/],['multiply',/\b(multiply|product|multiplication)\b|\d+\s*(?:\*|times)\s*\d+/],['add',/\b(add|plus|addition)\b|\d+\s*\+\s*\d+/],['greet',/\b(greet|greeting|welcome)\b/],['hello',/\b(hello|print|display|output|message)\b/]
 ];
 // Explicit print takes precedence over generic greeting language unless repetition is explicit.
 const explicitPrint=/\bprint\b/.test(intent)&&!/\b(repeat|loop|times)\b/.test(intent);
 const preferred=explicitPrint?'hello':priorities.find(([,pattern])=>pattern.test(intent))?.[0];
 return disk.templates.map(t=>({template:t,score:keywords[t.id].filter(k=>words.has(k)).length+(t.id===preferred?100:0)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||a.template.id.localeCompare(b.template.id));
}
export function deterministicPlan(t,request){
 const p={...defaults[t.id]};const quoted=request.match(/"([^"\r\n]{1,160})"/);
 const plain=request.replace(/"[^"\r\n]*"/g,' ');
 const nums=(plain.match(/-?\d+/g)||[]).map(Number);
 if(t.id==='hello'||t.id==='repeat'){if(quoted)p.message=quoted[1];}
 if(t.id==='greet'){const name=quoted?.[1]||plain.match(/\b(?:greet|welcome)\s+([A-Za-z][A-Za-z -]{0,60}?)(?:[.!?]?$|\s+(?:in|using|with)\b)/i)?.[1];if(name)p.name=name.trim();}
 if(t.id==='repeat'&&nums.length)p.count=nums[0];
 if((t.id==='add'||t.id==='multiply')&&nums.length>=2){p.a=nums[0];p.b=nums[1];}
 if(t.id==='list_sum'&&nums.length===3){[p.a,p.b,p.c]=nums;}
 if((t.id==='parity'||t.id==='factorial')&&nums.length)p.n=nums[0];
 if(t.id==='temperature'&&nums.length)p.celsius=nums[0];
 if(t.id==='reverse'&&quoted)p.text=quoted[1];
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
 let stdout;
 switch(t.id){
 case 'hello':stdout=p.message;break;
 case 'greet':stdout='Hello, '+p.name+'!';break;
 case 'repeat':return {code,stdout:(p.message+'\n').repeat(p.count)};
 case 'add':stdout=String(p.a+p.b);break;
 case 'multiply':stdout=String(p.a*p.b);break;
 case 'parity':stdout=p.n%2===0?'even':'odd';break;
 case 'temperature':stdout=(p.celsius*9/5+32).toFixed(1);break;
 case 'list_sum':stdout=String(p.a+p.b+p.c);break;
 case 'reverse':stdout=Array.from(p.text).reverse().join('');break;
 case 'factorial':{let n=1n;for(let i=2;i<=p.n;i++)n*=BigInt(i);stdout=String(n);break;}
 }
 return {code,stdout:stdout+'\n'};
}
