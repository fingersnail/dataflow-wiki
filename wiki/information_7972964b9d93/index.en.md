---
kb_id: information_7972964b9d93
type: information
project: 数据流小站
section: Architectures and systems
created_at: 2026-12-11
version:
  number: 4
  created_at: "2026-12-11T10:24:49.216Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T12:26:25.954Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://modelado.org/DynAX
    - https://udspace.udel.edu/bitstream/19716/21768/1/ArteagaMolina_udel_0060D_12852.pdf
    - https://udspace.udel.edu/server/api/core/bitstreams/0f792429-977e-4d0d-ad25-3840dd6d2a13/content
    - https://patents.google.com/patent/US10620988B2/en
  related: ["information_d778dcca2a51"]
  derived_from: []
  supersedes: []
---

# DynAX and the SWARM Runtime

DynAX (Dynamically Adaptive X-Stack) was an exascale runtime software research project led by ET International. SWARM occupies the runtime layer in its software stack, scheduling work between the application and the underlying system. A **codelet** is a small piece of work the runtime can schedule. A program can specify its input dependencies and identify a successor to receive control when it finishes. [DynAX project overview](https://modelado.org/DynAX) · [Arteaga Molina, §2.2.3](https://udspace.udel.edu/bitstream/19716/21768/1/ArteagaMolina_udel_0060D_12852.pdf#page=46)

[Illustrated article with static diagrams and step-by-step examples](index.en.html)

## Which codelet runs next, and which tile does it handle?

A SWARM chain identifies its successor with two pointers. `NEXT` specifies the successor codelet. `NEXT_THIS` points to the context for this execution of that successor. Suppose a caller asks a task to sum 2 and 5 from tile A and supplies `NEXT = FinishTile` and `NEXT_THIS = ctxA`. Here ctxA points to the context holding the locations of A’s output and temporary buffer. The caller can reuse FinishTile for another tile by passing a different context. [Suetterlein, §6.1.1, printed pp. 92–93](https://udspace.udel.edu/server/api/core/bitstreams/0f792429-977e-4d0d-ad25-3840dd6d2a13/content#page=105) · [Arteaga Molina, §2.2.3, printed p. 31](https://udspace.udel.edu/bitstream/19716/21768/1/ArteagaMolina_udel_0060D_12852.pdf#page=46)

## How does one successor handle success and error?

The successor has a normal entry, `run`, and can provide an error-handling entry, `cancel`. In this example FinishTile implements both. The caller’s convention selects one path per invocation according to the outcome of the sum task. Saving the value and releasing the buffer are application actions implemented by FinishTile. [Suetterlein, §6.1.1](https://udspace.udel.edu/server/api/core/bitstreams/0f792429-977e-4d0d-ad25-3840dd6d2a13/content#page=105) · [Patent description of the run and cancel entries](https://patents.google.com/patent/US10620988B2/en)

![Choose success or error for the same pending call on tile A. What changes in the output slot and the temporary buffer?](@asset/swarm-chain/trace.en.html?instance=swarm-chain)

| Event | Successor NEXT | Context NEXT_THIS | Entry executed | Output for A | Temporary buffer for A |
| --- | --- | --- | --- | --- | --- |
| Await the sum task for tile A | FinishTile | ctxA | — | — | Allocated |
| Success · run and save 7 | FinishTile | ctxA | run | 7 | Retained |
| Error · cancel and release buffer | FinishTile | ctxA | cancel | — | Released |

The last two rows are alternative terminal states reached from the pending call. On success, `run` stores 7 in the location identified by ctxA and leaves the buffer available to the caller. If the sum task fails before returning a valid result, `cancel` uses the same ctxA to release the temporary buffer, leaving the output empty. Reset restores the pending state so the other path can be checked with the same successor and context.

[The DARTS runtime](information_d778dcca2a51) illustrates a related scheduling question. Once several workers have supplied the required inputs, which thread takes the ready successor?

## Context, continuation and locality serve different purposes

### One entry point still needs distinct invocation state

Several asynchronous requests can share FinishTile’s instructions, but their results need distinct destinations. A chain carries a context pointer as well as a successor, and the context has to remain live through handling. Reusing one mutable record for three outstanding requests could send a correct value to the wrong tile when completion order changes. The error entry needs identity as well: cleanup aimed at the wrong context could release another request’s buffer. [Suetterlein, §6.1.1](https://udspace.udel.edu/server/api/core/bitstreams/0f792429-977e-4d0d-ad25-3840dd6d2a13/content#page=106)

### Execution placement and result ownership

SWARM’s locale tree describes hierarchical execution resources, allowing schedulers to organize work by location. Where a successor runs is distinct from which invocation its context identifies. The teaching model has two leaf locations. Result buffers for A and C reside at 0, while B’s resides at 1. Each success write or error cleanup accesses its invocation’s buffer once. The program places successors with their buffers or collects all handlers on locale 0. The experiment counts cross-locale accesses without modelling a transport protocol. Central handling may ease management while increasing remote traffic. Chasing locality alone can also concentrate a backlog at one locale. [Same thesis, §6.1.2](https://udspace.udel.edu/server/api/core/bitstreams/0f792429-977e-4d0d-ad25-3840dd6d2a13/content#page=106)

![Change completion order and successor placement to track tile contexts](@asset/swarm-chain/experiment.en.html?instance=swarm-chain-lab)

Without scripts: With C, B, A completing in reverse and B failing, ctxC stores 9, ctxB cleans up and ctxA stores 7. Outputs by tile are 7, empty, 9. Handling everything on locale 0 incurs one cross-locale cleanup.
