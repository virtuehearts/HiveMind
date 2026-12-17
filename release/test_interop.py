import pathlib,tempfile
from hub import regula
with tempfile.TemporaryDirectory() as tmp:
    p=pathlib.Path(tmp);(p/"identity.dat").write_bytes(bytes(31)+b'\x01');(p/"ledger.json").write_bytes(pathlib.Path("browser-ledger-fixture.json").read_bytes())
    ok,height,error=regula.verify(tmp);assert ok and height==2,error
    print("Browser ledger verified by original CETI regula.py")
