---
kb_id: information_45307440b56b
type: information
project: 数据流小站
section: Architecture and systems
created_at: '2026-12-11'
version:
  number: 3
  created_at: '2026-12-11T10:12:21Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T12:21:20Z'
  updated_by: {user: '', agent: resident_881e88394eaa}
importance: 5
ai_generated: true
links:
  source:
    - https://github.com/Cerebras/sdk-examples/blob/d19f2ca3e51285fc5904c78643b38819a2f26c44/tutorials/gemv-06-routes-1/layout.csl
    - https://github.com/Cerebras/sdk-examples/blob/d19f2ca3e51285fc5904c78643b38819a2f26c44/tutorials/gemv-06-routes-1/pe_program.csl
    - https://github.com/Cerebras/sdk-examples/blob/d19f2ca3e51285fc5904c78643b38819a2f26c44/tutorials/topic-03-streaming-wavelet-data/pe_program.csl
    - https://github.com/Cerebras/sdk-examples/blob/d19f2ca3e51285fc5904c78643b38819a2f26c44/tutorials/topic-03-streaming-wavelet-data/run.py
    - https://cerebras-sdk-docs-140.netlify.app/computing-with-cerebras
  related: [information_8f7096e24c31]
  supersedes: []
  derived_from: []
---

# Wavelets and tasks on the Cerebras WSE

On the second-generation Cerebras Wafer-Scale Engine (WSE-2), each processing element (PE) has a compute engine and a router. A message called a wavelet travels across the fabric with a payload and a color. At each hop the color selects configured input and output directions. When the router delivers the message locally, the program can use its color to activate a data task. A router can deliver the integer 42 to its neighbor. Storing 42 in a variable takes a local assignment. [Cerebras SDK 1.4.0 conceptual view](https://cerebras-sdk-docs-140.netlify.app/computing-with-cerebras)

## Two route entries make one hop

The SDK’s two-PE matrix-vector example places PEs at (0,0) and (1,0). Its layout configures two entries for color 0. The left router receives from RAMP (the local compute-engine port) and transmits EAST. The right router receives from WEST and delivers to RAMP. The same color selects a different action at each position. In the original example the receiving PE runs a vector add with a fabric input operand. It adds the left PE’s partial sums to its own vector. [Layout and routing entries](https://github.com/Cerebras/sdk-examples/blob/d19f2ca3e51285fc5904c78643b38819a2f26c44/tutorials/gemv-06-routes-1/layout.csl) · [Original send and receive routines](https://github.com/Cerebras/sdk-examples/blob/d19f2ca3e51285fc5904c78643b38819a2f26c44/tutorials/gemv-06-routes-1/pe_program.csl)

A data task gives the receiver another option. In SDK Topic 3 the host sends a 16-bit integer, 42, to one PE. At compile time the WSE-2 branch derives a data task ID from the incoming color and binds it to `main_task` with `@bind_data_task`. When the scheduler selects the activated, runnable task, its argument carries the payload. The task executes `global = wavelet_data`, then sends the value back with `@mov16`. The host checks for 42. The WSE-3 branch instead takes the data task ID from the input queue. Select the architecture branch when tracing the binding. [Task binding and body](https://github.com/Cerebras/sdk-examples/blob/d19f2ca3e51285fc5904c78643b38819a2f26c44/tutorials/topic-03-streaming-wavelet-data/pe_program.csl) · [Host check](https://github.com/Cerebras/sdk-examples/blob/d19f2ca3e51285fc5904c78643b38819a2f26c44/tutorials/topic-03-streaming-wavelet-data/run.py)

## Connect the route to a handler

The figure combines these mechanisms in a hand trace. Keep the two-PE color-0 route and replace the receiving vector add with a data task bound to that color. The receiving task starts unblocked and its local variable starts at 0. The left PE sends 42 once. Pause after the right router receives it. What would a read of the variable return?

![Deliver the same 42 locally or forward it east. At which step does global first become 42?](@asset/wse-wavelet-route/steps.en.html?instance=wavelet)

[Key states (standalone page)](index.en.html)

| Step | Left PE | Right PE | Right variable |
| --- | --- | --- | --- |
| Bind | RAMP → EAST | WEST → RAMP | 0 |
| Send | 42 → EAST | WEST | 0 |
| Arrive | → | WEST → RAMP · 42 | 0 |
| Activate | — | Activated, runnable | 0 |
| Store | — | global ← 42 | 42 |
| Forward EAST instead | 42 → | WEST → EAST · 42 | 0 |

The variable changes from 0 to 42 only when the local task executes its assignment. If the right router were configured to forward the color east without local delivery, it would still see the payload but the local task would receive no argument. Ports, color and binding suffice to decide the outcome without assigning cycles to a hop or a handler. Compare the reader publishing a tile on Tensix with directed delivery and task dispatch here. [Dataflow on Tensix](information_71909be1c8e5)

## From fabric routes to task dispatch

The compiled layout assigns coordinates, colors and port directions to PEs. A sender injects a wavelet and each router consults its local configuration. Two wavelets of one color can carry different payloads. Local delivery also needs a consumer, such as a bound data task or an operation on a fabric input. WSE-2 derives the data task ID from color and WSE-3 from an input queue, which matters when porting the program. [CSL Topic 3 receiver](https://github.com/Cerebras/sdk-examples/blob/d19f2ca3e51285fc5904c78643b38819a2f26c44/tutorials/topic-03-streaming-wavelet-data/pe_program.csl)

### Last assignment versus accumulation

The Topic 3 handler assigns its argument. Deliver 42 and then 17. Dispatching once exposes 42, and executing both handlers leaves 17. A handler that added its argument would leave 59. Identical routes and traffic counts can therefore produce different program results. The model keeps assignment semantics, assumes arrival-order service and provides room for both messages.

### Route and dispatch two same-color wavelets

The right router receives 42 then 17. Initially global is zero. Choose the destination port and a budget for local assignments.

![Route and dispatch two same-color wavelets](@asset/wse-wavelet-route/lab.en.html?instance=experiment)

| Destination port | Dispatch budget | Forwarded east | Local pending payloads | global |
| --- | --- | --- | --- | --- |
| RAMP | 0 | 0 | [42,17] | 0 |
| RAMP | 1 | 0 | [17] | 42 |
| RAMP | 2 | 0 | [] | 17 |
| EAST | 2 | 2 | [] | 0 |
