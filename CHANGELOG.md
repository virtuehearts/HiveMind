# Changelog

## 0.2.0-rc2 — The data cassette (2026-12-17)

- identity.dat is one cassette for the whole family: the native loader
  accepts the JS chambers' JSON cassette, a raw 32-byte secret, or a hex
  secret; the browser chamber gains Save/Load identity.dat. Every
  implementation derives both names for the key (node-/NODE and
  jn1/CETI) plus the Bitcoin address.
- Proven 2026-12-17: 30 cross-chamber checks — same secret, same key,
  signatures cross-verify between Python and JS, a JS cassette seals a
  native HiveMind ledger, a raw cassette seals a JS chamber chain,
  tampered cassettes rejected everywhere.
- Proof of work: 96-check reconstruction proof recorded (byte-identical
  template reconstruction, zero generated source tokens, refusal over
  improvisation).

## 0.2.0-rc1 — The SEAR edition joins the CETI family (2026-12-17)

- HiveMind returns as **HiveMind // SEAR**, Chamber EMU of the CETI family: the 2025 EMU protocol rebuilt on the CETI substrate.
- New `sear/` edition: Python-stdlib native host (`hivemind.py`, `node.py`, `hub/regula.py`) plus a static browser build (Mya04 Wllama Qwen3.5-0.8B worker, Pyodide execution, secp256k1 regula_core ledger).
- Five-step SEAR trace: EMU retrieval → slot validation → reconstruction → Python execution → signed ledger. Stdout must match the receipt or nothing seals.
- Family graphics: pixel banner, capsule emblem, SEAR trace diagram, live UI screenshot.
- Proof of work: 4 native release tests OK; browser code-core tests pass; browser-sealed ledger verifies under the original CETI Python regula.py; live Factorial 6 build sealed.
- README rewritten for the family: origins, quick start, proof of work, CETI family cross-links, taproot support.
- The 2025 EMU protocol code (`server/`, `web/`, `emus/`, `docs/`) remains in place as the foundation.
