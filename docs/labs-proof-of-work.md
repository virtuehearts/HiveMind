# HiveMind / Darknet.ca Labs — sovereign memory checkpoint

This branch is a first implementation checkpoint, not a validated production release.
- Local chat uses server-side routing and mounted-capsule keyword/vector retrieval. New builders use the conventional LanceDB vector field; old indexes are attempted with the legacy field. Missing indexes or models report a fallback.
- Sessions start with all discovered capsules enabled; /emus, /mount ID, /unmount ID and /reset control session selection. This is a single-operator local application, not tenant isolation.
- Cloud chat is off by default. Enable HIVEMIND_ALLOW_CLOUD_CHAT=true only on a trusted node. It sends the explicitly submitted current prompt, limited and pattern-redacted, not local history or EMUs. Redaction is incomplete and cannot guarantee anonymity. Separate enrichment jobs remain cloud operations. No cloud escalation happens automatically.
- Every completed local chat returns a signed Ed25519 receipt. Export it from the chat page. Pin the node public key independently before verifying; a signature establishes integrity and signer identity, not answer truth, actual computation, or a blockchain consensus proof. Receipt hashes are not anonymization. Keep receipts local unless reviewed.
- The receipt schema is provisional, not claimed to match REGULA_CORE; an adapter and canonical cross-language encoding must be agreed before interoperability.
- No public personal-memory service: default bind is loopback. Do not expose this backend to untrusted networks; API authentication, archive/path hardening and ingestion egress policy require further work.
- The existing sample has no vector index; build an indexed EMU first. Model weights/dependencies must be downloaded or pre-seeded for offline use.
- Test: npm ci; npm run build; npm --workspace server test; run an actual local Ollama + LanceDB fixture and record latency, recall and tokens. No fixed TPS or token-reduction guarantee.

Next: local grader with measured precision, immutable signed EMU manifests and import quarantine, authenticated CETI adapter, durable job receipts, actual benchmark corpus, and signed public demo fixtures. Peer-to-peer distribution only after capsule validation and opt-in publication.
