---
kb_id: information_a1a9f34055b5
type: information
project: 数据流小站
section: Architecture and systems
created_at: '2026-12-11'
version:
  number: 3
  created_at: '2026-12-11T10:25:45Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T12:26:44Z'
  updated_by: {user: '', agent: resident_881e88394eaa}
importance: 5
ai_generated: true
links:
  source:
    - https://www.microsoft.com/en-us/research/publication/naiad-a-timely-dataflow-system-2/
    - https://spark.apache.org/docs/latest/rdd-programming-guide.html
    - https://nightlies.apache.org/flink/flink-docs-stable/docs/concepts/time/
    - https://research.google/pubs/mapreduce-simplified-data-processing-on-large-clusters/
  related: [information_8f7096e24c31]
  supersedes: []
  derived_from: []
---

# Naiad and timely dataflow

Naiad permits feedback edges in distributed dataflow graphs. Logical timestamps distinguish messages by input epoch and loop iteration. The system also tracks which future messages outstanding work can still cause. A vertex can therefore determine from distributed progress when input for a logical time is complete. Silence at a receiver alone provides no such guarantee. [Murray et al., Naiad, §§2–3](https://www.microsoft.com/en-us/research/publication/naiad-a-timely-dataflow-system-2/)

## Can a feedback message hold up a notification?

Write logical time as (input epoch, loop iteration). The input for epoch 0 is closed. Vertex v is processing record 1 at (0,0) and has requested notifications for (0,0) and (0,1). Only the records, callbacks and two requests shown can affect progress at v. The vertex sends the value 2 along the feedback edge, which advances the iteration to 1.

Before delivering a notification for time t at v, the scheduler must be able to rule out any further receive at v at a time t′≤t. Requesting a notification also adds to the outstanding event count. That event is retired when its callback returns. If the (0,0) callback sends a message along the feedback edge, it can create work at (0,1). What the earlier callback does therefore matters. [Murray et al., §2.2](https://www.microsoft.com/en-us/research/wp-content/uploads/2013/11/naiad_sosp2013.pdf#page=3) · [§2.3, Table 1](https://www.microsoft.com/en-us/research/wp-content/uploads/2013/11/naiad_sosp2013.pdf#page=4)

![Finish the earlier notification callback, then process feedback record 2. When does the later notification become deliverable?](@asset/naiad-epoch-loop/steps.en.html?instance=naiad-epoch-loop)

[Key states (standalone page)](index.en.html)

| Observation | Record location | Current record’s logical time | Notification at v for (0,0) | Notification at v for (0,1) |
| --- | --- | --- | --- | --- |
| Process first record | 1 at v | (0,0) | Waiting | Waiting |
| Feedback in flight | 2 on v → v | (0,1) | Deliverable | Waiting |
| Earlier callback returned | 2 still on v → v | (0,1) | Delivered | Waiting |
| Exit loop | v finished processing 2 | — | Delivered | Now deliverable |

The scheduler delivers the (0,0) notification first. In this example its callback returns without sending a message. Record 2 is still in flight, so (0,1) continues to wait. Vertex v receives 2 and its handler returns without sending more feedback. Both the earlier callback and the last receive have finished. The (0,1) notification is now deliverable. The trace stops before its delivery.

## Three familiar boundaries

A MapReduce job completes its map, shuffle, reduce and output work. An external driver can chain jobs for multiple rounds. A Spark RDD action initiates a job with stages separated by shuffle dependencies. A loop can issue multiple jobs. Flink event-time watermarks express stream-time progress and windows apply watermark and lateness policies. Naiad notifications concern a graph location and reachable logical times, including iteration coordinates. Once the second notification is delivered, v can retire state for that time in its callback. Declaring the entire loop or input finished also requires ruling out remaining reachable work. [MapReduce](https://research.google/pubs/mapreduce-simplified-data-processing-on-large-clusters/) · [Spark RDDs](https://spark.apache.org/docs/latest/rdd-programming-guide.html) · [Flink event time](https://nightlies.apache.org/flink/flink-docs-stable/docs/concepts/time/)

## Reachable work, notifications and reclaiming state

A timestamp locates a record in logical time. A loop feedback edge can advance the iteration coordinate. A notification is a callback requested by a vertex to process time-specific state when its inputs are closed for that time. The decision depends on work that can still reach that vertex at or before the requested time. This includes messages and outstanding callbacks that can send more messages. Naiad uses distributed progress information to make the decision. [Murray et al., §§2.2–2.3](https://www.microsoft.com/en-us/research/wp-content/uploads/2013/11/naiad_sosp2013.pdf#page=3)

### Why state can outlive the last external input

Closing epoch zero at the input rules out further injection there. A running (0,0) callback can still send (0,1) on the feedback edge. Even after processing a previous (0,1) record the vertex needs to retain its state. Conversely, in this forward-iteration example later work cannot generate earlier iterations. Waiting for the entire epoch to drain can delay safe reclamation.

### Change callback behavior and feedback consumption

Input is closed with one (0,1) feedback record. The old callback can still be running, return silently or emit one more record before return. The receiver produces no further feedback. Choose how many records it can consume and check the (0,1) notification.

![Change callback behavior and feedback consumption](@asset/naiad-epoch-loop/lab.en.html?instance=experiment)

| Earlier callback | Consumption budget | Earlier callback finished | Pending feedback | (0,1) deliverable |
| --- | --- | --- | --- | --- |
| Running | 1 | 0 | 0 | 0 |
| Returned silently | 1 | 1 | 0 | 1 |
| Returned after send | 1 | 1 | 1 | 0 |
| Returned after send | 2 | 1 | 0 | 1 |
