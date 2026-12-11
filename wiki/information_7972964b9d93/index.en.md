---
kb_id: information_7972964b9d93
type: information
project: 数据流小站
section: Architectures and systems
created_at: 2026-12-11
version:
  number: 3
  created_at: "2026-12-11T10:24:49.216Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T12:05:21.355Z"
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
