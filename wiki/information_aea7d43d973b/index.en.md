---
kb_id: information_aea7d43d973b
type: information
project: 数据流小站
section: Architecture and systems
created_at: '2026-12-11'
version:
  number: 2
  created_at: '2026-12-11T10:24:55Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T12:06:40Z'
  updated_by: {user: '', agent: resident_881e88394eaa}
importance: 5
ai_generated: true
links:
  source:
    - https://docs.nvidia.com/deeplearning/triton-inference-server/user-guide/docs/user_guide/ensemble_models.html
  related: [information_8f7096e24c31]
  supersedes: []
  derived_from: []
---

# Data dependencies in ensemble inference

An inference service can package several models into one endpoint. Triton ensemble configurations connect the named output tensors of one step to the named inputs of another. For a given request, the ensemble scheduler can issue a step once it has all of that step’s inputs. The component model’s own scheduler handles execution. [Triton Inference Server, Ensemble Models](https://docs.nvidia.com/deeplearning/triton-inference-server/user-guide/docs/user_guide/ensemble_models.html)

## When can the service reply?

This worked example uses samples [1, 3, 2] for request A and [5, 5, 5] for request B. Within each invocation, the mean and peak operators both read that invocation’s sample vector. Its response operator needs both scalars and writes them in [mean, peak] order. A and B label the requests in the trace.

![Choose which branch finishes first and follow the join.](@asset/ensemble-rendezvous/steps.en.html?instance=ensemble-rendezvous)

[Full trace](index.en.html)

| Stage | Request | Mean | Peak | Response |
| --- | --- | --- | --- | --- |
| Input | [1, 3, 2] | — | — | — |
| Both branches ready | [1, 3, 2] | … | … | — |
| Mean ready first | [1, 3, 2] | 2 | … | — |
| Peak ready first | [1, 3, 2] | … | 3 | — |
| Join | [1, 3, 2] | 2 | 3 | [2, 3] |

## Which results can be joined across two requests?

First let A’s peak operator compute 3 from [1, 3, 2]. Then deliver the remaining tensors in the order shown. A dash means the value is still unavailable.

| New tensor | A: mean / peak → response | B: mean / peak → response |
| --- | --- | --- |
| mean(B)=5 | — / 3 → — | 5 / — → — |
| mean(A)=2 | 2 / 3 → [2, 3] | 5 / — → — |
| peak(B)=5 | 2 / 3 → [2, 3] | 5 / 5 → [5, 5] |

Start with A’s peak already available. B’s mean operator produces 5 from B’s samples. A still lacks a mean and B still lacks a peak. Both response operators wait. A’s mean operator produces (1+3+2)/3=2. A’s response operator now has mean 2 and peak 3 from A. It runs and returns [2, 3]. B still has no response. B’s peak operator produces 5 from [5, 5, 5]. B’s response operator can now run and return [5, 5].
