---
kb_id: information_c0938d36f479
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:36:53Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:36:53Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://polyarch.cs.ucla.edu/papers/asplos2022-taskstream.pdf
  related: ["information_a172410ea8a2","information_4876c178d00e","information_2862064a06ea","information_8e7348fee21c"]
  derived_from: []
  supersedes: []
---

# Active Router

An active router runs a scheduling program against tensor progress and available core capacity. It issues assignment and storage commands over the control network. Core read and write engines move the operands.

## Events and handlers

A [tensor directory](../information_4876c178d00e/index.en.md) takes write and consumption reports. NEW opens a use. READY signals routable tiles or renewed capacity. COPY_DONE announces a completed copy. A selector uses per-use event bits to enter the corresponding handler.

![Allow at most two tiles per grant. Blue carries control state and gold denotes the grant count.](@asset/active-router/trace.en.html?instance=active-router)

## Returning without sending

SNAP samples capacity, ALU can compute the smaller of pending work and space, and BR selects a path. With three pending and room for two, SEND adds two to the target [DPT](../information_8e7348fee21c/index.en.md), leaving one. With no room, EXIT releases the handler to serve other uses. New capacity must raise another event.

Creating a copy also requires ALLOC to reserve space and SET to publish its location after the write. Compare the distinction between discovering and accepting work in [TaskStream's handshake](https://polyarch.cs.ucla.edu/papers/asplos2022-taskstream.pdf).
