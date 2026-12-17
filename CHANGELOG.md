# Changelog

## 0.2.0-rc1 — The SEAR edition joins the CETI family (2026-12-17)

- HiveMind returns as **HiveMind // SEAR**, Chamber EMU of the CETI family: the 2025 EMU protocol rebuilt on the CETI substrate.
- New `sear/` edition: Python-stdlib native host (`hivemind.py`, `node.py`, `hub/regula.py`) plus a static browser build (Mya04 Wllama Qwen3.5-0.8B worker, Pyodide execution, secp256k1 regula_core ledger).
- Five-step SEAR trace: EMU retrieval → slot validation → reconstruction → Python execution → signed ledger. Stdout must match the receipt or nothing seals.
- Family graphics: pixel banner, capsule emblem, SEAR trace diagram, live UI screenshot.
- Proof of work: 4 native release tests OK; browser code-core tests pass; browser-sealed ledger verifies under the original CETI Python regula.py; live Factorial 6 build sealed.
- README rewritten for the family: origins, quick start, proof of work, CETI family cross-links, taproot support.
- The 2025 EMU protocol code (`server/`, `web/`, `emus/`, `docs/`) remains in place as the foundation.
