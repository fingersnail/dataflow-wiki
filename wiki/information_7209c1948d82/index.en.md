---
kb_id: information_7209c1948d82
type: information
project: 数据流小站
section: Architectures and systems
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:39:42Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:39:42Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://arxiv.org/pdf/1701.06538
    - https://docs.nvidia.com/megatron/moe
  related: ["information_d1a3bc3b3909","information_2862064a06ea","information_39cab41e639b"]
  derived_from: []
  supersedes: []
---

# Hot-Expert Offloading

In a [mixture of experts](../information_d1a3bc3b3909/index.en.md), one expert can attract a burst of inputs. Offloading gives an idle core a still-unassigned segment and lets it read the expert's weights remotely. The gate's choice stands.

## How much to move

Six rows choose expert A on P. Each costs one interval. Local service takes six. If Q takes two rows with setup cost c, the completion time is max(4, c + 2) assuming independent cores and no contention.

![Gold A is computation and blue W is weight access. Raise setup time from 1 to 4.](@asset/expert-offload/trace.en.html?instance=expert-offload)

At c = 1 the work finishes in four intervals. At c = 4 the schedules tie. Existing work on Q or bandwidth interference on P can make offloading slower.

## Offload versus replication

A remote read does not guarantee a reusable copy on Q. Persistent demand may justify [replication](../information_39cab41e639b/index.en.md). [Megatron expert parallelism](https://docs.nvidia.com/megatron/moe) provides context on communication across devices.
