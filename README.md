# Alias Order

**The same extracted facts can produce a different retained count.** This source-version audit found one affected block among 729 in a pinned released tuple file. Its count ranges from 7 to 10 across twelve registered orders.

[Review desk](https://harsh23kashyap.github.io/alias-order/) · [Findings](FINDINGS.md) · [Protocol](PROTOCOL.md) · [Source paper](https://aclanthology.org/D17-1239/)

The application replays the original matcher’s decisions, shows the preceding source row responsible for a discard, and exports a source-bound review receipt with a separate personal note. It is an audit tool, not a new extractor or evidence that more retained tuples means greater factual accuracy.

## What was actually checked

- Pinned author source revision `203281f20f8c6ce67ed1f2b28cd3a8fcb09a94ac`.
- All 729 author-style file blocks, including 8 empty placeholders, and 13,121 tuple rows.
- Twelve prospectively registered orders; 8,748 original function executions per collection.
- Independent comparison formula, every pair-decision graph, every retained row ID, witnesses, counts and exact-string control.
- One unchanged repeat: both scientific JSON files byte-identical.
- All 729 aggregate rows and 16 registered source excerpts checked against the runtime projection.

The asymmetric pair in block 233 is `Warriors | 2 | TEAM-LOSSES` versus `Golden | 2 | TEAM-LOSSES`. The original function matches the first to the second, but not the reverse. No learned extractor was rerun, no impact on the paper’s aggregate scores was established, and no author-confirmed correction is claimed.

## Reproduce

Python 3.12 or newer and Node are sufficient; there are no Python package dependencies. Original author inputs are not bundled. The acquisition script fetches their exact pinned URLs and rejects a hash mismatch; cache them first if you need to work offline.

```sh
python3 acquire.py
python3 check.py results/first
python3 check.py results/fresh
python3 verify_release.py
node --check website/app.mjs
```

To execute the native author function again without replacing saved evidence:

```sh
python3 collect.py results/replay
python3 check.py results/replay
```

`collect.py` refuses an existing output folder. It executes only the inspected original source segment containing the matcher/deduplicator, supplying `xrange=range` for Python 3 compatibility. The independent checker does not execute or import those functions. Native semantics compare against **all** preceding rows, including already discarded ones; comparing only retained representatives would change the baseline.

To serve the saved application:

```sh
python3 -m http.server 4622 --bind 127.0.0.1 --directory website
```

The first saved result was preserved before the unchanged fresh collection. Input/program freeze is identified by private execution revision `2123751` and its released file hashes in `FREEZE.json`; this curated public repository has a separate history. A receipt also records the full protocol-file SHA so it can be checked without access to private execution history.

## Scope and boundaries

The pinned file’s 729 blank-line blocks are not asserted to be 729 unique games or the paper’s exact split. The author README reports cleaned-data updates; this audit does not interchange updated and original published scores. Exact-string equality is an order-invariance control with lost alias coverage, not an accuracy winner. A canonicalizer is a possible future study, not a measured improvement here.

Original author code and the full original tuple file are fetched on demand and retain their original rights. They are not covered by this project’s own-code license or bundled into the release. The UI includes derived counts and minimal selected factual tuple excerpts, not original article prose. No model training, paid API, connected Gmail or outreach was used.

The UI was inspected locally on desktop, 800px tablet and 320px phone; all sixteen excerpt choices, all twelve orders of the affected case, empty state, notes, an actual downloaded receipt, and real data-outage/Retry behavior were checked. These checks do not constitute a spoken screen-reader, OS reduced-motion, full contrast/axe, 200% zoom or print audit. Hosting requires separate successful workflow/artifact/served-file verification.
