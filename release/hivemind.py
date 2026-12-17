"""HiveMind SEAR, stdlib-only native controller and loopback terminal."""
import argparse, hashlib, json, os, pathlib, re, secrets, subprocess, sys, tempfile, threading, time, urllib.request, uuid
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from hub import regula
ROOT=pathlib.Path(__file__).resolve().parent
WEB=ROOT/"web"
DATA=pathlib.Path(os.environ.get("HIVEMIND_DATA",str(pathlib.Path.home()/".hivemind-sear"))).resolve()
MODEL="qwen3.5:0.8b"
LOCK=threading.RLock()
APPROVED=json.loads("{\"hello\":{\"source\":\"print({{message}})\\n\",\"parameters\":{\"message\":{\"type\":\"string\",\"default\":\"Hello, world!\",\"maxLength\":160}},\"example\":{\"parameters\":{\"message\":\"Hello, world!\"},\"stdout\":\"Hello, world!\\n\"},\"keywords\":[\"hello\",\"world\",\"print\",\"message\",\"display\",\"output\"]},\"greet\":{\"source\":\"name = {{name}}\\nprint(f\\\"Hello, {name}!\\\")\\n\",\"parameters\":{\"name\":{\"type\":\"string\",\"default\":\"Mya\",\"maxLength\":80}},\"example\":{\"parameters\":{\"name\":\"Mya\"},\"stdout\":\"Hello, Mya!\\n\"},\"keywords\":[\"greet\",\"greeting\",\"name\",\"welcome\"]},\"repeat\":{\"source\":\"for _ in range({{count}}):\\n    print({{message}})\\n\",\"parameters\":{\"message\":{\"type\":\"string\",\"default\":\"Hello, world!\",\"maxLength\":160},\"count\":{\"type\":\"integer\",\"default\":3,\"min\":1,\"max\":20}},\"example\":{\"parameters\":{\"message\":\"Hello, world!\",\"count\":3},\"stdout\":\"Hello, world!\\nHello, world!\\nHello, world!\\n\"},\"keywords\":[\"repeat\",\"loop\",\"times\",\"count\",\"for\"]},\"add\":{\"source\":\"a = {{a}}\\nb = {{b}}\\nprint(a + b)\\n\",\"parameters\":{\"a\":{\"type\":\"integer\",\"default\":2,\"min\":-1000000,\"max\":1000000},\"b\":{\"type\":\"integer\",\"default\":3,\"min\":-1000000,\"max\":1000000}},\"example\":{\"parameters\":{\"a\":2,\"b\":3},\"stdout\":\"5\\n\"},\"keywords\":[\"add\",\"sum\",\"plus\",\"calculate\",\"addition\"]},\"multiply\":{\"source\":\"a = {{a}}\\nb = {{b}}\\nprint(a * b)\\n\",\"parameters\":{\"a\":{\"type\":\"integer\",\"default\":6,\"min\":-1000000,\"max\":1000000},\"b\":{\"type\":\"integer\",\"default\":7,\"min\":-1000000,\"max\":1000000}},\"example\":{\"parameters\":{\"a\":6,\"b\":7},\"stdout\":\"42\\n\"},\"keywords\":[\"multiply\",\"product\",\"multiplication\",\"times\"]},\"parity\":{\"source\":\"n = {{n}}\\nprint(\\\"even\\\" if n % 2 == 0 else \\\"odd\\\")\\n\",\"parameters\":{\"n\":{\"type\":\"integer\",\"default\":8,\"min\":-1000000,\"max\":1000000}},\"example\":{\"parameters\":{\"n\":8},\"stdout\":\"even\\n\"},\"keywords\":[\"even\",\"odd\",\"parity\"]},\"temperature\":{\"source\":\"celsius = {{celsius}}\\nprint(f\\\"{celsius * 9 / 5 + 32:.1f}\\\")\\n\",\"parameters\":{\"celsius\":{\"type\":\"integer\",\"default\":20,\"min\":-273,\"max\":1000}},\"example\":{\"parameters\":{\"celsius\":20},\"stdout\":\"68.0\\n\"},\"keywords\":[\"celsius\",\"fahrenheit\",\"temperature\",\"convert\"]},\"list_sum\":{\"source\":\"numbers = [{{a}}, {{b}}, {{c}}]\\nprint(sum(numbers))\\n\",\"parameters\":{\"a\":{\"type\":\"integer\",\"default\":1,\"min\":-1000000,\"max\":1000000},\"b\":{\"type\":\"integer\",\"default\":2,\"min\":-1000000,\"max\":1000000},\"c\":{\"type\":\"integer\",\"default\":3,\"min\":-1000000,\"max\":1000000}},\"example\":{\"parameters\":{\"a\":1,\"b\":2,\"c\":3},\"stdout\":\"6\\n\"},\"keywords\":[\"list\",\"total\",\"sum\",\"items\",\"array\"]},\"reverse\":{\"source\":\"text = {{text}}\\nprint(text[::-1])\\n\",\"parameters\":{\"text\":{\"type\":\"string\",\"default\":\"HiveMind\",\"maxLength\":160}},\"example\":{\"parameters\":{\"text\":\"HiveMind\"},\"stdout\":\"dniMeviH\\n\"},\"keywords\":[\"reverse\",\"backwards\",\"backward\",\"string\"]},\"factorial\":{\"source\":\"result = 1\\nfor n in range(2, {{n}} + 1):\\n    result *= n\\nprint(result)\\n\",\"parameters\":{\"n\":{\"type\":\"integer\",\"default\":5,\"min\":0,\"max\":18}},\"example\":{\"parameters\":{\"n\":5},\"stdout\":\"120\\n\"},\"keywords\":[\"factorial\"]}}")

def sha(s):return hashlib.sha256(s.encode("utf-8")).hexdigest()
def disk():
    d=json.loads((WEB/"disks/basic-python.emu.json").read_text(encoding="utf-8"))
    ts=d["templates"]
    if d["id"]!="basic-python" or d["version"]!="1.1.0" or len(ts)!=10 or {t["id"] for t in ts}!=set(APPROVED):raise ValueError("Unapproved disk")
    for t in ts:
        if {k:t[k] for k in ("source","parameters","example","keywords")}!=APPROVED[t["id"]]:raise ValueError("Modified template")
    return d
def retrieve(q):
    text=re.sub(r'"[^"\r\n]*"',' ',q).lower()
    rules=[('factorial',r'\bfactorial\b'),('temperature',r'\b(celsius|fahrenheit)\b'),('parity',r'\b(even|odd|parity)\b'),('reverse',r'\b(reverse|backwards?)\b'),('list_sum',r'\b(list|array|items)\b'),('repeat',r'\b(repeat|loop)\b|\bprint\b.*\b\d+\s+times\b'),('multiply',r'\b(multiply|product|multiplication)\b|\d+\s*(?:\*|times)\s*\d+'),('add',r'\b(add|plus|addition)\b|\d+\s*\+\s*\d+'),('greet',r'\b(greet|greeting|welcome)\b'),('hello',r'\b(hello|print|display|output|message)\b')]
    pref='hello' if re.search(r'\bprint\b',text) and not re.search(r'\b(repeat|loop|times)\b',text) else next((k for k,p in rules if re.search(p,text)),None)
    words=set(re.findall(r'[a-z]+',text))
    hits=sorted([(sum(k in words for k in t["keywords"])+(100 if t["id"]==pref else 0),t["id"],t) for t in disk()["templates"]],key=lambda x:(-x[0],x[1]))
    if not hits or hits[0][0]<=0:raise ValueError("No approved template matches")
    return hits[0][2]
def plan(t,q):
    p=dict(t["example"]["parameters"]);m=re.search(r'"([^"\r\n]{1,160})"',q);plain=re.sub(r'"[^"\r\n]*"',' ',q);nums=[int(x) for x in re.findall(r'-?\d+',plain)];k=t["id"]
    if k in ("hello","repeat") and m:p["message"]=m[1]
    if k=="greet":
        name=m[1] if m else None
        if not name:
            n=re.search(r'\b(?:greet|welcome)\s+([A-Za-z][A-Za-z -]{0,60}?)(?:[.!?]?$|\s+(?:in|using|with)\b)',plain,re.I)
            name=n[1].strip() if n else None
        if name:p["name"]=name
    if k=="repeat" and nums:p["count"]=nums[0]
    if k in ("add","multiply") and len(nums)>=2:p["a"],p["b"]=nums[:2]
    if k=="list_sum" and len(nums)==3:p["a"],p["b"],p["c"]=nums
    if k in ("parity","factorial") and nums:p["n"]=nums[0]
    if k=="temperature" and nums:p["celsius"]=nums[0]
    if k=="reverse" and m:p["text"]=m[1]
    return p
def render(t,p):
    a=APPROVED[t["id"]]
    if t["source"]!=a["source"] or not isinstance(p,dict) or p.keys()!=a["parameters"].keys():raise ValueError("Slot keys or template mismatch")
    values={}
    for k,s in a["parameters"].items():
        v=p[k]
        if s["type"]=="string":
            if not isinstance(v,str) or not 0<len(v)<=s["maxLength"] or any(ord(c)<32 or 127<=ord(c)<=159 or 0xd800<=ord(c)<=0xdfff for c in v):raise ValueError("Invalid string "+k)
            values[k]=json.dumps(v,ensure_ascii=False)
        else:
            if type(v) is not int or not s["min"]<=v<=s["max"]:raise ValueError("Invalid integer "+k)
            values[k]=str(v)
    code=re.sub(r'\{\{([a-z]+)\}\}',lambda m:values[m[1]],a["source"]);k=t["id"]
    if k=="hello":out=p["message"]
    elif k=="greet":out="Hello, "+p["name"]+"!"
    elif k=="repeat":return code,(p["message"]+"\n")*p["count"]
    elif k=="add":out=str(p["a"]+p["b"])
    elif k=="multiply":out=str(p["a"]*p["b"])
    elif k=="parity":out="even" if p["n"]%2==0 else "odd"
    elif k=="temperature":out=f'{p["celsius"]*9/5+32:.1f}'
    elif k=="list_sum":out=str(p["a"]+p["b"]+p["c"])
    elif k=="reverse":out=p["text"][::-1]
    elif k=="factorial":
        import math
        out=str(math.factorial(p["n"]))
    else:raise ValueError("Unknown template")
    return code,out+"\n"
def propose(t,q):
    props={k:{"type":s["type"],**({"minLength":1,"maxLength":s["maxLength"]} if s["type"]=="string" else {"minimum":s["min"],"maximum":s["max"]})} for k,s in t["parameters"].items()}
    body={"model":MODEL,"stream":False,"think":False,"format":{"type":"object","properties":props,"required":list(props),"additionalProperties":False},"options":{"temperature":0,"num_ctx":2048,"num_predict":180},"messages":[{"role":"system","content":"Mya is a local code template relay. Return only JSON slot values, not source. Use the literal requested values. Retrieved source: "+t["source"]+" Default example: "+json.dumps(t["example"]["parameters"])},{"role":"user","content":q}]}
    req=urllib.request.Request("http://127.0.0.1:11434/api/chat",data=json.dumps(body).encode(),headers={"Content-Type":"application/json"})
    with urllib.request.build_opener(urllib.request.ProxyHandler({})).open(req,timeout=180) as response:r=json.loads(response.read(1000000))
    p=json.loads(r["message"]["content"]);render(t,p)
    return p,{"model":r.get("model",MODEL),"prompt_tokens":r.get("prompt_eval_count"),"output_tokens":r.get("eval_count"),"duration_ns":r.get("total_duration")}
def build(q,model=False,mounted=True):
    if not mounted:raise ValueError("EMU ejected")
    if not isinstance(q,str) or not 0<len(q.strip())<=600:raise ValueError("Invalid request")
    t=retrieve(q)
    p,telemetry=propose(t,q) if model else (plan(t,q),{"model":"deterministic","output_tokens":0})
    code,expected=render(t,p)
    return {"template":t["id"],"original":t["source"],"params":p,"code":code,"expected":expected,"telemetry":telemetry,"generated_source_tokens":0}
def run(b,data=DATA):
    t=next(t for t in disk()["templates"] if t["id"]==b["template"]);code,expected=render(t,b["params"])
    if code!=b["code"] or expected!=b["expected"]:raise ValueError("Altered build")
    start=time.monotonic()
    with tempfile.TemporaryDirectory() as tmp:p=subprocess.run([sys.executable,"-I","-X","utf8","-c",code],cwd=tmp,capture_output=True,encoding="utf-8",timeout=5)
    if p.returncode or p.stdout!=expected:raise ValueError("Execution mismatch; not sealed")
    receipt={"schema":"darknet.hivemind.code-work.v1","disk":"basic-python","version":"1.1.0","template":t["id"],"source_sha256":sha(code),"expected_sha256":sha(expected),"actual_sha256":sha(p.stdout),"generated_source_tokens":0,"telemetry":b["telemetry"],"status":"pass","runtime":sys.version.split()[0],"elapsed_ms":round((time.monotonic()-start)*1000)}
    with LOCK:
        data=pathlib.Path(data);data.mkdir(parents=True,exist_ok=True);ledger=data/"ledger.json"
        if ledger.exists():
            old=json.loads(ledger.read_text(encoding="utf-8"))
            if not isinstance(old,list) or not old:raise ValueError("Invalid existing ledger")
        ok,_,err=regula.verify(str(data))
        if not ok:raise ValueError(err)
        w=data/"builds"/uuid.uuid4().hex;w.mkdir(parents=True);(w/"main.py").write_bytes(code.encode());r=w/"receipt.json";r.write_bytes(regula.canonical(receipt));event=regula.record_file(str(data),"code-build",str(r),"HiveMind/"+t["id"])
    return {"actual":p.stdout,"receipt":receipt,"event":event,"source_path":str(w/"main.py")}
def state(data=DATA):
    with LOCK:
        ok,height,error=regula.verify(str(data))
        return {"identity":regula.identity_info(str(data)),"verified":ok,"height":height,"error":error,"ledger":regula._load(str(data))}
def serve(port):
    token=secrets.token_urlsafe(32)
    class H(BaseHTTPRequestHandler):
        def send_data(self,d,typ,status=200):
            self.send_response(status);self.send_header("Content-Type",typ);self.send_header("Content-Length",str(len(d)));self.send_header("Cache-Control","no-store");self.send_header("X-Content-Type-Options","nosniff");self.end_headers();self.wfile.write(d)
        def json(self,d,status=200):self.send_data(json.dumps(d).encode(),"application/json",status)
        def trusted(self):
            host=self.headers.get("Host","");origin=self.headers.get("Origin")
            return host in (f"127.0.0.1:{port}",f"localhost:{port}") and (not origin or origin==f"http://{host}") and self.headers.get("X-HiveMind-Token")==token
        def do_GET(self):
            from urllib.parse import urlsplit,unquote
            path=unquote(urlsplit(self.path).path)
            if self.headers.get("Host") not in (f"127.0.0.1:{port}",f"localhost:{port}"):self.send_error(403);return
            if path=="/api/state":
                if not self.trusted():self.send_error(403);return
                self.json(state());return
            target=(WEB/(path.lstrip("/") or "index.html")).resolve()
            if not target.is_relative_to(WEB) or not target.is_file():self.send_error(404);return
            import mimetypes
            data=target.read_bytes()
            if target==WEB/"index.html":data=data.replace(b'__LOCAL_TOKEN__',token.encode())
            self.send_data(data,"text/javascript" if target.suffix in (".mjs",".js") else mimetypes.guess_type(str(target))[0] or "application/octet-stream")
        def do_POST(self):
            if not self.trusted() or self.path!="/api/build":self.send_error(403);return
            try:
                n=int(self.headers.get("Content-Length","0"))
                if not 0<n<=8192:raise ValueError("Invalid request size")
                q=json.loads(self.rfile.read(n));b=build(q["request"],q.get("model") is True,q.get("mounted") is True);self.json({**b,**run(b)})
            except Exception as e:self.json({"error":str(e)},400)
    s=ThreadingHTTPServer(("127.0.0.1",port),H);print(f"Local node http://127.0.0.1:{port}",flush=True);s.serve_forever()
def terminal(model):
    mounted=True;last=None;print("DARKNET.CA LABS / HIVEMIND / SEAR\nMYA: archive online. /help\n"+state()["identity"]["fingerprint"])
    while True:
        try:q=input("SYSOP> ").strip()
        except (EOFError,KeyboardInterrupt):break
        if q in ("/quit","/exit"):break
        if not q:continue
        try:
            if q=="/help":print("/emus /mount /unmount /model on|off /identity /ledger /verify /build REQUEST /run /quit")
            elif q=="/emus":print("basic-python.emu / "+("mounted" if mounted else "ejected")+" / 10 examples")
            elif q in ("/mount","/mount basic-python.emu","/unmount"):mounted=q!="/unmount";last=None;print("Mounted" if mounted else "Ejected")
            elif q in ("/model on","/model off"):model=q.endswith("on");print("Qwen required" if model else "Deterministic mode")
            elif q=="/identity":print(json.dumps(state()["identity"]))
            elif q=="/ledger":print(json.dumps(state()["ledger"],indent=2))
            elif q=="/verify":print(json.dumps({k:v for k,v in state().items() if k!="ledger"}))
            elif q=="/run":
                if not last:raise ValueError("No build")
                print(json.dumps(run(last),indent=2,ensure_ascii=False))
            else:
                last=None;last=build(q.removeprefix("/build "),model,mounted);print("EMU:",last["template"],"\n"+last["code"]+"Expected:\n"+last["expected"]+"Use /run to execute and seal.")
        except Exception as e:print("ERROR:",e)
    print("NODE CLOSED")
if __name__=="__main__":
    ap=argparse.ArgumentParser(description=__doc__);ap.add_argument("--serve",action="store_true");ap.add_argument("--port",type=int,default=8765);ap.add_argument("--model",action="store_true");ap.add_argument("--build");a=ap.parse_args()
    if a.serve:serve(a.port)
    elif a.build:
        b=build(a.build,a.model);print(json.dumps({**b,**run(b)},indent=2,ensure_ascii=False))
    else:terminal(a.model)
