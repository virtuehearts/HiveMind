import json,os,pathlib,subprocess,sys,tempfile,unittest
import hivemind as h
from hub import regula
class Release(unittest.TestCase):
    def test_fixtures(self):
        for t in h.disk()["templates"]:
            with self.subTest(template=t["id"]):
                code,out=h.render(t,t["example"]["parameters"]);p=subprocess.run([sys.executable,"-I","-X","utf8","-c",code],capture_output=True,encoding="utf-8",timeout=5)
                self.assertEqual(p.returncode,0);self.assertEqual(p.stdout,out);self.assertEqual(out,t["example"]["stdout"])
    def test_reconstruction_ledger(self):
        with tempfile.TemporaryDirectory() as tmp:
            for q,out in [('Print "Welcome to Darknet.ca Labs"','Welcome to Darknet.ca Labs\n'),('Repeat "CETI online" 3 times','CETI online\n'*3),('Add -8 and 3','-5\n'),('Multiply 6 and 9','54\n'),('Is 17 odd or even?','odd\n'),('Convert 25 Celsius to Fahrenheit','77.0\n'),('Sum list 4, 7, 9','20\n'),('Reverse "A🐝B"','B🐝A\n'),('Factorial 6','720\n'),('Greet "Mya"','Hello, Mya!\n')]:
                b=h.build(q);r=h.run(b,tmp);self.assertEqual(r["actual"],out);self.assertEqual(b["generated_source_tokens"],0)
            ok,height,err=regula.verify(tmp);self.assertTrue(ok,err);self.assertEqual(height,11)
            first=regula.identity_info(tmp);self.assertEqual(first,regula.identity_info(tmp))
            p=pathlib.Path(tmp)/"ledger.json";events=json.loads(p.read_text());events[-1]["detail"]="tampered";p.write_text(json.dumps(events));self.assertFalse(regula.verify(tmp)[0])
            with self.assertRaises(ValueError):h.run(h.build("Build hello world"),tmp)
    def test_rejections(self):
        with self.assertRaises(ValueError):h.build("unknown neutrino request")
        with self.assertRaises(ValueError):h.build("Build hello world",mounted=False)
        b=h.build('Print "test"');b["code"]="import os"
        with self.assertRaises(ValueError):h.run(b)
    def test_terminal(self):
        with tempfile.TemporaryDirectory() as tmp:
            p=subprocess.run([sys.executable,"-X","utf8",str(h.ROOT/"hivemind.py")],input='/emus\n/build Build hello world\n/run\n/verify\n/quit\n',encoding="utf-8",capture_output=True,env={**os.environ,"HIVEMIND_DATA":tmp},timeout=20)
            self.assertEqual(p.returncode,0,p.stderr);self.assertIn("Hello, world!",p.stdout);self.assertIn("NODE CLOSED",p.stdout);self.assertTrue(regula.verify(tmp)[0])
if __name__=="__main__":unittest.main(verbosity=2)
