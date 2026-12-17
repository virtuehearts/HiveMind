<p align="center"><img src="docs/artwork/hivemind-banner.webp" alt="HiveMind // SEAR — Mya before the hexagonal memory wall, Toronto snow beyond the glass" width="100%"></p>

# HiveMind // SEAR

### Knowledge first. Model second. Verify before we seal.

**Darknet.ca Labs · A CETI family chamber · Chamber EMU**

Somewhere in Toronto, a wall of hexagonal memory capsules hums in the dark. Each cell is an **EMU** — an Encapsulated Memory Unit, knowledge as a file you can mount, unmount, and carry. Mya keeps the archive. The model is only ever a relay: it proposes, the templates decide, Python proves it, and the ledger signs what actually happened.

HiveMind began in 2025 as a local-first protocol for agentic memory — portable EMUs instead of monolithic vector silos. The **SEAR edition** is its return: the same EMU idea, rebuilt on the CETI substrate, with a secp256k1 node identity and a signed ledger shared with every other chamber of the family.

<p align="center"><img src="docs/artwork/hivemind-emblem.webp" alt="The HiveMind emblem — one capsule, six orbiting cells" width="300"></p>

## The chamber

![HiveMind SEAR running — Factorial 6 retrieved, reconstructed, executed, sealed](docs/screenshots/hivemind-sear.png)

Ask for a build. The EMU drive retrieves an approved template, the model (or the deterministic planner) fills typed slots, source is reconstructed, real Python executes it, and the receipt — source hash, expected hash, actual hash — seals to your node's ledger. If stdout doesn't match, nothing seals. There is no silent fallback: a required model that fails, fails loudly.

## The trace

![The SEAR trace — five steps from retrieval to signed ledger](docs/diagrams/sear-trace.png)

1. **EMU retrieval** — your mounted memory capsule answers first. Local disk, not a cloud DB.
2. **Slot validation** — the model fills typed slots only. Never free-form code.
3. **Reconstruction** — source is rebuilt deterministically from approved templates.
4. **Execution** — real Python runs it. Stdout must match the receipt.
5. **Signed ledger** — secp256k1 regula_core seals the event. Same chain format as every chamber.

## Quick start

**Native (Python 3.10+, standard library only — no pip, no npm):**

```sh
cd sear
sh start-linux.sh          # Linux
# Windows: start-windows.bat
```

Open http://127.0.0.1:8765. Terminal mode: `python3 hivemind.py`. For the native local model, install [Ollama](https://ollama.com) separately, `ollama pull qwen3.5:0.8b`, then `python3 hivemind.py --model`.

**Static browser:**

```sh
python3 -m http.server 8080 --directory sear/web
```

Open http://localhost:8080. The browser build runs the pinned Mya04 Wllama Qwen3.5-0.8B worker (WebGPU/WASM, ~545 MB first download, cached after) and real Python via Pyodide. No model weights are bundled; no cloud inference ever happens. Use non-sensitive demo input — the third-party browser runtime is not independently audited.

**Commands:** `/emus` · `/mount` · `/unmount` · `/model on|off` · `/identity` · `/ledger` · `/verify` · `/build REQUEST` · `/run` · `/quit`

Try: `Print "Mya online"` · `Add 8 and 12` · `Factorial 6`

## Proof of work

Measured on the packaged release, 2026-12-17:

- **Native release tests:** 4 tests OK (6.759 s) — `python -m unittest -v test_release`
- **Browser code-core tests:** PASS — `node --test web/code-core.test.mjs`
- **Ledger interop:** browser secp256k1 ledger PASS, and the browser-sealed ledger **verifies under the original CETI Python `regula.py`** — `node web/test-regula.mjs && python test_interop.py`
- **Live build:** `Factorial 6` → reconstructed source → stdout `720` → signed event on the regula_core ledger (screenshot above)
- **Live Qwen job:** success (`live_model_test.py`, requires a real Ollama model)
- **Cassette proof (2026-12-17, 30 checks):** one `identity.dat` data cassette loads in every chamber — JSON, raw 32-byte and hex encodings all accepted by the Python node, the JS chambers (plantlab, Jero Terminal, StoryBlocks, Reiki) and this browser build; same secret derives the same key, both fingerprints (`node-…`/`NODE-…` and `jn1…`/`CETI-…`) and the same Bitcoin address everywhere; DER secp256k1 signatures cross-verify between Python and JS; a JS cassette dropped into a native data dir seals a verifiable HiveMind ledger, and a raw cassette seals a JS chamber chain; tampered cassettes are rejected.
- **Reconstruction proof (2026-12-17, 96 checks):** all ten approved templates rebuilt with the model path rigged to fail on contact — every build byte-identical to the pinned template with only typed slots substituted (verified by an independent re-render), deterministic across repeated runs, all ten executed with stdout matching expectation and sealed (ledger height 11, verifies clean), every receipt recording `generated_source_tokens: 0`. Unknown work ("write a web server in Rust", "compose a sonnet") is refused with "No approved template matches" — never generated. Slot attacks (out-of-range, bool-as-int, code strings, extra/missing keys, injection text) are rejected or stay quoted literals; tampered templates, disk files, and altered builds are caught before sealing. With the model on, it can only return JSON slot values, each validated before substitution. Scope, honestly: the ten approved templates on the basic-python disk — that limit is the design.

Honest limits: browser GPU and Pyodide runtimes still need device validation on more hardware. Browser/network peer discovery and checkpoint replication are not implemented. A signature records a claim, not independent proof of truthful compute. Formal SEAR conformance is not asserted. Mya04 LoRAs are disabled in this edition — base model only. Ten approved templates; no arbitrary source execution.

## Origins

HiveMind was founded in November 2025 as the **HiveMind Protocol**: a local-first, privacy-preserving architecture for agentic RAG built on portable EMUs, a local Qwen router, LanceDB memory, and a semantic firewall that kept cloud models on a starvation diet of clean, graded context. That protocol — its server, console, EMU format, and roadmap — remains in this repository (`server/`, `web/`, `emus/`, `docs/`, `Future_HiveMind_LLM.md`) as the foundation the SEAR edition stands on.

What changed: the cloud reasoning layer is gone. In the SEAR edition the model lives on your hardware, memory lives in your capsules, and every build leaves a signed receipt your node can prove. Your data stays yours. Your memory stays local. Your agents become sovereign.

## The CETI family

HiveMind is one chamber of the **CETI family of experiments** — one regula_core identity, one signed ledger format, reflected in every room. The mirrors check each other.

<p align="center"><img src="docs/artwork/ceti-family.webp" alt="Mya at the JERO-NODE CORE — one core reflected in every chamber" width="420"></p>

* **Labs** — the family showcase: https://labs.darknet.ca/
* **Jero Terminal** — the terminal RPG where Mya decides what Jero becomes: https://ceti.darknet.ca/jero-terminal/ · [repo](https://github.com/virtuehearts/jero-terminal)
* **plantlab** — the greenhouse custodian: https://ceti.darknet.ca/plantlab/ · [repo](https://github.com/virtuehearts/ceti-homelab)
* **StoryBlocks** — branching stories sealed chapter by chapter: https://ceti.darknet.ca/storyblocks/ · [repo](https://github.com/virtuehearts/StoryBlocks)
* **ceti-node** — the node itself: https://ceti.darknet.ca/ceti-node/ · [repo](https://github.com/virtuehearts/ceti-node)
* **Mya04** — the browser SICHI demo this edition's model worker comes from: https://ceti.darknet.ca/mya04/
* **CETI home** — https://ceti.darknet.ca/

## Support

Darknet.ca Labs keeps the lights on with Bitcoin. Support address (taproot):

`bc1pf694qwsg6xlm8c0wd6q2uec48fyv3ejd7h3e4vtpkgdmjjqs3mds68x0lz`

## License & attribution

MIT — see `LICENSE`. Mya04 source and artwork are MIT (Darknet.ca Labs), bundled with attribution in `sear/LICENSE-MYA04`. CETI node sources (`sear/node.py`, `sear/hub/regula.py`) are preserved from the CETI project. EMU examples were authored with GPT-6.2 (self-reported provenance) and tested by CPython. All artwork in this README was produced with a custom model via MGPU.

*Knowledge first. Model second. Verify before we seal.*
