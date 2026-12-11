---
kb_id: information_a1a9f34055b5
type: information
project: 数据流小站
section: Architecture and systems
created_at: '2026-12-11'
version:
  number: 1
  created_at: '2026-12-11T10:25:45Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T10:25:45Z'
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

Take epoch e=0 and enter a loop at iteration i=0. A teaching vertex receives 1, emits 2 and feeds it back at time (0,1). Receiving 2 exits the loop. The epoch’s input is closed and there are no other sources or pending work. Request notifications for (0,0) and (0,1) at the vertex. An empty local queue cannot complete the latter while its (0,1) message is in flight. The feedback edge increments the iteration, so that message cannot produce an earlier (0,0) input. Once all work capable of producing (0,0) finishes, the earlier notification can be delivered.

![Pause with feedback in flight and test the two notifications separately.](@asset/naiad-epoch-loop/steps.en.html?instance=naiad-epoch-loop)

[Key states (standalone page)](index.en.html)

| Step | Location | In-flight time | Completable time |
| --- | --- | --- | --- |
| First input | v | (0,0) | — |
| Feedback in flight | v → v | (0,1) | (0,0) |
| Exit loop | v → exit | — | (0,0), (0,1) |

## Three familiar boundaries

A MapReduce job completes its map, shuffle, reduce and output work. An external driver can chain jobs for multiple rounds. A Spark RDD action initiates a job with stages separated by shuffle dependencies. A loop can issue multiple jobs. Flink event-time watermarks express stream-time progress and windows apply watermark and lateness policies. Naiad notifications concern a graph location and reachable logical times, including iteration coordinates. The second notification in the example permits retiring state for that time. Declaring the entire loop or input finished also requires ruling out remaining reachable work. [MapReduce](https://research.google/pubs/mapreduce-simplified-data-processing-on-large-clusters/) · [Spark RDDs](https://spark.apache.org/docs/latest/rdd-programming-guide.html) · [Flink event time](https://nightlies.apache.org/flink/flink-docs-stable/docs/concepts/time/)
