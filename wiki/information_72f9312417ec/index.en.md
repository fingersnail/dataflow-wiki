---
kb_id: information_72f9312417ec
type: information
project: 数据流小站
section: Architectures and systems
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:40:24Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:40:24Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://arxiv.org/pdf/2406.10774
  related: ["information_a1dbfc67403a","information_688c231f2929","information_39cab41e639b"]
  derived_from: []
  supersedes: []
---

# Quest and Query-Aware KV Page Selection

A KV cache groups keys (K) and values (V) from previous positions into pages. A query scores keys to determine weights for values. Quest estimates which KV cache pages might contain a high-scoring key using the current query and per-page key ranges. It reads summaries before selecting pages for attention. [Tang et al., Quest](https://arxiv.org/pdf/2406.10774)

## Query sign changes selection

P0 holds scalar keys 2 and 5. P1 holds −4 and 1. With one page allowed, a query of 1 gives page maxima 5 and 1. For −1 they become −2 and 4. The smallest key is now most important.

![Double query magnitude. Compare the ranking and selected page.](@asset/quest-page/trace.en.html?instance=quest-page)

## Multidimensional bound

For each dimension take the larger product of the query component with the minimum and maximum key components, then sum. Consider a two-dimensional query (1,1). P0 holds (5,0) and (0,5). Different keys supply the two maxima, so the bound is 5 + 5 = 10 while the best score is only 5. P1 holds (4,4) and (3,3). Its bound and best score are both 8. With a one-page budget, ranking by the bound selects P0 and misses the best key on P1.

A skipped page can be selected again by the next query. A [position bitmap](../information_a1dbfc67403a/index.en.md) can preserve coordinates if retained rows are packed.
