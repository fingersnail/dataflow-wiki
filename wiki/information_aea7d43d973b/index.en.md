---
kb_id: information_aea7d43d973b
type: information
project: 数据流小站
section: Architecture and systems
created_at: '2026-12-11'
version:
  number: 1
  created_at: '2026-12-11T10:24:55Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T10:24:55Z'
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

Consider a service that summarizes three sound samples. For this example the input is [1, 3, 2]. One component computes the mean, (1+3+2)/3 = 2. A second component computes the peak, 3. The response component takes both and writes a two-element vector in the order [mean, peak]. Both branches read the same sample vector and can start independently.

![Choose which branch finishes first and follow the join.](@asset/ensemble-rendezvous/steps.en.html?instance=ensemble-rendezvous)

[Full trace](index.en.html)

| Stage | Request | Mean | Peak | Response |
| --- | --- | --- | --- | --- |
| Input | [1, 3, 2] | — | — | — |
| Both branches ready | [1, 3, 2] | … | … | — |
| Mean ready first | [1, 3, 2] | 2 | … | — |
| Peak ready first | [1, 3, 2] | … | 3 | — |
| Join | [1, 3, 2] | 2 | 3 | [2, 3] |

## Two requests in flight

Suppose a second request arrives with samples [5, 5, 5]. Its mean and peak are both 5. If its mean arrives while the first request’s peak is ready, those values still belong to different invocations. The correct responses are [2, 3] and [5, 5]. A trace of the pipeline must preserve the association between each intermediate result and its request.
