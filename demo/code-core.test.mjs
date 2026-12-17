import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {spawnSync} from 'node:child_process';import {validateDisk,retrieve,deterministicPlan,render} from './code-core.mjs';
const disk=validateDisk(JSON.parse(fs.readFileSync(new URL('./disks/basic-python.emu.json',import.meta.url),'utf8')));
const cases=[
  [
    "Build hello world",
    "hello",
    "Hello, world!\n"
  ],
  [
    "Print \"Welcome to Darknet.ca Labs\"",
    "hello",
    "Welcome to Darknet.ca Labs\n"
  ],
  [
    "Display \"Greet and reverse 99 times\"",
    "hello",
    "Greet and reverse 99 times\n"
  ],
  [
    "Greet \"Mya\"",
    "greet",
    "Hello, Mya!\n"
  ],
  [
    "Welcome \"Jero\"",
    "greet",
    "Hello, Jero!\n"
  ],
  [
    "Repeat \"CETI online\" 3 times",
    "repeat",
    "CETI online\nCETI online\nCETI online\n"
  ],
  [
    "Print \"hello\" 2 times",
    "repeat",
    "hello\nhello\n"
  ],
  [
    "Add 8 and 12",
    "add",
    "20\n"
  ],
  [
    "Add -8 and 3",
    "add",
    "-5\n"
  ],
  [
    "Multiply 6 and 9",
    "multiply",
    "54\n"
  ],
  [
    "What is 7 times 8?",
    "multiply",
    "56\n"
  ],
  [
    "Is 17 odd or even?",
    "parity",
    "odd\n"
  ],
  [
    "Is -4 even?",
    "parity",
    "even\n"
  ],
  [
    "Convert 25 Celsius to Fahrenheit",
    "temperature",
    "77.0\n"
  ],
  [
    "Convert -40 Celsius to Fahrenheit",
    "temperature",
    "-40.0\n"
  ],
  [
    "Sum list 4, 7, 9",
    "list_sum",
    "20\n"
  ],
  [
    "Total list -2, 0, 7",
    "list_sum",
    "5\n"
  ],
  [
    "Reverse \"HiveMind\"",
    "reverse",
    "dniMeviH\n"
  ],
  [
    "Reverse \"A🐝B\"",
    "reverse",
    "B🐝A\n"
  ],
  [
    "Factorial 6",
    "factorial",
    "720\n"
  ],
  [
    "Factorial 0",
    "factorial",
    "1\n"
  ],
  [
    "Factorial 18",
    "factorial",
    "6402373705728000\n"
  ]
];

function execute(code,expected){const run=spawnSync('python3',['-I','-c',code],{encoding:'utf8',timeout:3000});assert.equal(run.status,0,run.stderr);assert.equal(run.stdout,expected);}
for(const t of disk.templates)test('stored fixture / '+t.id,()=>{const out=render(t,t.example.parameters);assert.equal(out.stdout,t.example.stdout);execute(out.code,t.example.stdout)});
for(const [query,id,expected] of cases)test('reconstruct / '+query,()=>{const t=retrieve(disk,query)[0].template;assert.equal(t.id,id);const out=render(t,deterministicPlan(t,query));assert.equal(out.stdout,expected);execute(out.code,expected)});
test('quoted code remains data',()=>{const t=disk.templates.find(x=>x.id==='hello');const out=render(t,{message:'"); print("INJECTED") #'});execute(out.code,out.stdout)});
test('reject invalid bounds',()=>{assert.throws(()=>render(disk.templates.find(x=>x.id==='repeat'),{message:'test',count:999}));assert.throws(()=>render(disk.templates.find(x=>x.id==='factorial'),{n:-1}));});
test('reject modified stored source',()=>{const d=structuredClone(disk);d.templates[0].source='import os';assert.throws(()=>validateDisk(d));});
test('reject forged example stdout',()=>{const d=structuredClone(disk);d.templates[0].example.stdout='fake';assert.throws(()=>validateDisk(d));});
test('unknown request has no template',()=>assert.equal(retrieve(disk,'quantum neutrino').length,0));
test('reject model extra slot and code injection',()=>{const t=disk.templates.find(x=>x.id==='add');assert.throws(()=>render(t,{a:1,b:2,code:'import os'}));assert.throws(()=>render(t,{a:'1;import os',b:2}));});
