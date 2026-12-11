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
  source: []
  related: [information_8f7096e24c31]
  supersedes: []
  derived_from: []
---

# AI service graphs in TitanOS

TitanOS designates the enterprise AI service platform described in Gao and Dennis, *Dataflow Model of Computation*, §§6.4.3–6.4.5, printed pp. 365–378. It connects preprocessing, model invocation and postprocessing in a service graph so the runtime can schedule work against data dependencies and available devices. The name here refers specifically to the platform in the manuscript. Its component and recovery descriptions can be checked there. An independent public implementation or interface specification remains unverified.

## Follow a frame from the power-grid application

Fig. 6.44 describes an occupational safety application. Take one frame as request r. After decoding, human detection and pose estimation can each consume the frame. Downstream nodes can use the person regions to check equipment such as helmets. The teaching diagram labels inputs and outputs with r so that boxes from an earlier frame cannot be merged with this one. An input-ready operator also needs a compatible available device. A cross-device edge requires transport. Section 6.4.3.1.2 describes partitioning and serialization and deserialization on edges between subgraphs.

![Follow service request r, then inspect the manuscript’s separate training recovery condition.](@asset/titanos-request/steps.en.html?instance=titanos-request)

[Key states (standalone page)](index.en.html)

| Step | Input edge | Operator | Output edge |
| --- | --- | --- | --- |
| Decode | r | Video decode | Pixels(r) |
| Infer | Pixels(r) | Person detector | Boxes(r) |
| Postprocess | Boxes and results(r) | Rule check | Record(r) |
| Training breakpoint | d₃, p₂ | Train | New model version |

## Which intermediate result permits recovery?

Pages 372–373 discuss breakpoint recovery for training jobs. The runtime persists versions on graph edges and records the input versions that produced each output. Suppose preprocessing output d₃ and parameters p₂ were saved when training stopped. A retry requiring (d₃,p₂) can select that version pair and resubmit the interrupted operator without processing the same raw data again. Switching to d₄ invalidates the old output’s input relationship for the new run. The version labels are illustrative. The manuscript’s training conditions do not establish automatic retries, exactly-once alerts or durable recovery for arbitrary live video requests.
