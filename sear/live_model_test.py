import json,tempfile
import hivemind as h
results=[]
with tempfile.TemporaryDirectory() as tmp:
    for q,expected in [('Print "SEAR local inference online"','SEAR local inference online\n'),('Add 17 and 25','42\n'),('Repeat "Mya" 3 times','Mya\n'*3)]:
        b=h.build(q,model=True);r=h.run(b,tmp)
        assert b["telemetry"]["output_tokens"]>0,b
        assert r["actual"]==expected,(q,r["actual"],expected)
        assert b["generated_source_tokens"]==0
        results.append({"request":q,"params":b["params"],"actual":r["actual"],"telemetry":b["telemetry"],"event":r["event"]})
    assert h.state(tmp)["verified"]
print(json.dumps(results,indent=2))
