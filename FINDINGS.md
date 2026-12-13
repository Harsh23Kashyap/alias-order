# Alias Order: findings and limits

One of **729 source-file blocks** changes its retained tuple count when its records are reordered. In block **233**, the original function retains **7 to 10 rows** across the twelve registered orders. The other 728 blocks are count-stable under these orders.

This is a source-version software/property diagnostic, not an estimate of generation quality or proof of an effect on the paper's reported aggregate scores.

| Registered order | Retained count |
|---|---:|
| Original | 9 |
| Reverse | 8 |
| Tuple A to Z | 7 |
| Tuple Z to A | 10 |
| Shuffle 1 | 8 |
| Shuffle 2 | 7 |
| Shuffle 3 | 9 |
| Shuffle 4 | 8 |
| Shuffle 5 | 7 |
| Shuffle 6 | 8 |
| Shuffle 7 | 9 |
| Shuffle 8 | 9 |

## What was frozen and executed

Protocol/input/program freeze **2123751** preceded the first comparison outcome. Source revision **203281f20f8c6ce67ed1f2b28cd3a8fcb09a94ac**, file `roto-gold-test.h5-tuples.txt`, SHA256 `6d7bf2d18dbb66f9f6f58e1a62d630001813464817c853b6992cac481a9253b4`.

Author-style parsing yields 729 blank-line blocks, 721 nonempty and 8 empty, totaling 13,121 tuple rows. An initial preflight count of 721 nonempty blocks was corrected before comparison outcomes; no empty block was dropped. The current source's block count is not asserted to equal a unique-game count or the split counts in the paper/updated README.

Twelve orders per block give **8,748 native function executions** per collection. The baseline is the exact original source segment defining `same_ent`, `trip_match` and `dedup_triples`, executed with the Python 3 compatibility binding `xrange=range`. No learned extractor, generation model or neural checkpoint was run. All prior rows, including discarded rows, participate in the original deduplication decision.

Primary unstable-count fraction: **1/729 = 0.1372%** of all blocks; **1/721 = 0.1387%** of nonempty blocks. This is a finite pinned-file census, so no population confidence interval is presented. Eight empty blocks are retained in the denominator and stable at zero.

## A directional alias

The first asymmetric pair in block 233 is:

- `Warriors | 2 | TEAM-LOSSES`
- `Golden | 2 | TEAM-LOSSES`

Comparing Warriors as the current entity to earlier Golden returns a match; reversing those arguments returns no match. One name takes the original team-alias branch and the other takes its substring branch. The source file has one block with such asymmetry and no block with a detected nontransitive length-two match witness under the registered definition.

This does not establish that a particular summary fact is wrong, that all shortened names should be merged, or that a higher retained count is better. It identifies an order-sensitive bookkeeping property of this exact source version. No author-confirmed correction is claimed.

## Strong control and possible extension

Exact-string equality is order-invariant by construction and was checked for every block/order. It can fail to merge legitimate aliases, so it is an invariance control rather than an accuracy winner.

A source-roster-aware canonicalizer that preserves ambiguity for human review is a possible next study. It has not been evaluated here. No resolver, extraction-quality improvement or aggregate-score correction is invented from this diagnostic.

The present extension is an audit application: choose a registered source excerpt and order, replay every retained/discarded row against its preceding match, inspect the directional pair and export a source-bound review memo. Scientific values stay read-only; personal notes are separate.

## Independent verification and unchanged repeat

The checker imports neither collector nor native functions. It derives the comparison formula separately, verifies **every native pair-decision graph**, regenerates all twelve orders, checks all retained source row IDs and aggregate metrics, and validates asymmetry/nontransitivity witnesses and the exact-string control.

The first result was preserved at **ec29dab**, followed by one unchanged fresh collection. Both scientific JSON files were byte-identical and preserved at **225f27a**. `results/reproduction-proof.json` binds their hashes. Timing and these deterministic repeats do not establish external validity.

The public application projects all 729 block summaries and 16 source excerpts selected using the registered visualization rule. Selection favors the largest observed range and then source position; it is a display selection, not an unbiased subset. All aggregate results remain available.

## Reading and source boundaries

Wiseman, Shieber and Rush, [Challenges in Data-to-Document Generation](https://aclanthology.org/D17-1239/), EMNLP 2017: all 11 conference pages, references, arXiv Appendices A–C and Table 4 read; rendered pages 3 and 8 inspected. The paper already discusses imperfect extraction and semantic/reference errors, and its future work includes semantic constraints. These concepts are not claimed novel.

The author README describes updated cleaned-data results and points to a later improved implementation. This study uses the pinned current tuple comparator; it does not reproduce either learned system or interchange their scores.

Original author code and the full tuple file are acquired on demand by pinned URL/hash, not bundled in this release. The UI includes derived counts and selected factual tuple excerpts, not original article prose. No paid API, GPU, connected Gmail or outreach was used. Hosting and native UI verification are recorded separately from scientific completion.
