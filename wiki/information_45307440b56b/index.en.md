---
kb_id: information_45307440b56b
type: information
project: 数据流小站
section: Architecture and systems
created_at: '2026-12-11'
version:
  number: 4
  created_at: '2026-12-11T10:12:21Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T12:36:17Z'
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

A data task gives the receiver another option. In SDK Topic 3 the host sends a 16-bit integer, 42, to one PE. At compile time the WSE-2 branch derives a data task ID from the incoming color and binds it to `main_task` with `@bind_data_task`. When the scheduler selects the activated, runnable data task, its argument carries the payload. The data task executes `global = wavelet_data`, then sends the value back with `@mov16`. The host checks for 42. The WSE-3 branch instead takes the data task ID from the input queue. Select the architecture branch when tracing the binding. [Task binding and body](https://github.com/Cerebras/sdk-examples/blob/d19f2ca3e51285fc5904c78643b38819a2f26c44/tutorials/topic-03-streaming-wavelet-data/pe_program.csl) · [Host check](https://github.com/Cerebras/sdk-examples/blob/d19f2ca3e51285fc5904c78643b38819a2f26c44/tutorials/topic-03-streaming-wavelet-data/run.py)

## Connect the route to a bound data task

This WSE-2 hand trace keeps the left color-0 route from GEMV and replaces the receiving vector add with the data task binding and assignment from Topic 3. Each run starts with global=0, and the bound data task on the right PE starts unblocked. Select the right router’s entry before the left PE sends 42 once. Pause when 42 reaches WEST and inspect the port, data task state and variable.

![Before injecting 42, choose RAMP or EAST for color 0 at the right router. Which route can activate the bound data task on the right PE, and which action changes global?](@asset/wse-wavelet-route/steps.en.html?instance=wavelet)

[Key states (standalone page)](index.en.html)

**Independent run · WEST → RAMP · initial global = 0**

| Observation | Payload location | Bound data task on right PE | global |
| --- | --- | --- | --- |
| Route configured | Not injected | Inactive | 0 |
| Send | 42 in flight from left EAST to right WEST | Inactive | 0 |
| Arrive at right router | 42 at WEST, destined for RAMP | Inactive | 0 |
| Activate | 42 delivered to right PE via RAMP | Activated, runnable | 0 |
| Execute assignment | main_task argument is 42 | Executed global = wavelet_data | 42 |

**Independent run · WEST → EAST · initial global = 0**

| Observation | Payload location | Bound data task on right PE | global |
| --- | --- | --- | --- |
| Route configured | Not injected | Inactive | 0 |
| Send | 42 in flight from left EAST to right WEST | Inactive | 0 |
| Arrive at right router | 42 at WEST, destined for EAST | Inactive | 0 |
| Forward east | 42 forwarded through EAST, no RAMP delivery | Inactive | 0 |

On the WEST → RAMP run, global is still 0 at router arrival and remains 0 when RAMP delivery makes the bound data task runnable. The scheduler selects main_task. Its assignment global = wavelet_data changes the value to 42, which persists until reset. The separate WEST → EAST run starts at 0. The right router forwards 42 east. With no delivery to RAMP, the bound data task on the right PE receives no argument and never executes the assignment. Compare this handoff with a Tensix reader publishing a tile. [Dataflow on Tensix](information_71909be1c8e5)

## From fabric routes to task dispatch

The compiled layout assigns coordinates, colors and port directions to PEs. A sender injects a wavelet and each router consults its local configuration. Two wavelets of one color can carry different payloads. Local delivery also needs a consumer, such as a bound data task or an operation on a fabric input. WSE-2 derives the data task ID from color and WSE-3 from an input queue, which matters when porting the program. [CSL Topic 3 receiver](https://github.com/Cerebras/sdk-examples/blob/d19f2ca3e51285fc5904c78643b38819a2f26c44/tutorials/topic-03-streaming-wavelet-data/pe_program.csl)

### Last assignment versus accumulation

The Topic 3 data task assigns its argument to global. Deliver 42 and then 17. Dispatching once exposes 42, and executing both assignments leaves 17. A data task that added its argument would leave 59. Identical routes and traffic counts can therefore produce different program results. The model keeps assignment semantics, assumes arrival-order service and provides room for both messages.

### Route and dispatch two same-color wavelets

The right router receives 42 then 17. Initially global is zero. Choose the destination port and a budget for local assignments.

![Route and dispatch two same-color wavelets](@asset/wse-wavelet-route/lab.en.html?instance=experiment)

| Destination port | Dispatch budget | Forwarded east | Local pending payloads | global |
| --- | --- | --- | --- | --- |
| RAMP | 0 | 0 | [42,17] | 0 |
| RAMP | 1 | 0 | [17] | 42 |
| RAMP | 2 | 0 | [] | 17 |
| EAST | 2 | 2 | [] | 0 |
