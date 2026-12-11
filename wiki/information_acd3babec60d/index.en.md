---
kb_id: information_acd3babec60d
type: information
project: 数据流小站
section: Architecture and systems
created_at: '2026-12-11'
version:
  number: 3
  created_at: '2026-12-11T10:26:25Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T12:29:32Z'
  updated_by: {user: '', agent: resident_881e88394eaa}
importance: 5
ai_generated: true
links:
  source:
    - https://www.usenix.org/system/files/conference/osdi16/osdi16-abadi.pdf
    - https://www.tensorflow.org/api_docs/python/tf/Graph#control_dependencies
    - https://www.tensorflow.org/guide/intro_to_graphs
  related: [information_8f7096e24c31]
  supersedes: []
  derived_from: []
---

# TensorFlow execution graphs

In the execution model described in the 2016 TensorFlow systems paper, the program constructs an operation graph and requests the subgraph needed for a particular output. A tensor edge carries an array from one operation to another. A control edge requires a predecessor to finish. The runtime places operations on devices and coordinates sending and receiving tensors across device boundaries. Adjacent operations in the graph may therefore incur a real copy. [Abadi et al., OSDI 2016, §§2–3](https://research.google/pubs/tensorflow-a-system-for-large-scale-machine-learning/)

## Why might an add wait twice?

The CPU produces x=[2,3], and the GPU already holds y=[4,5]. On the GPU, add requires both tensors and completion of an independent operation, mark. Device partitioning inserts Send on the CPU and Recv on the GPU to transfer x. The control edge mark→add imposes an ordering constraint. [Abadi et al., §3.3](https://www.usenix.org/system/files/conference/osdi16/osdi16-abadi.pdf#page=8) · [TensorFlow control dependencies](https://www.tensorflow.org/api_docs/python/tf/Graph#control_dependencies)

After the send, either event can happen first. If x arrives first, the GPU keeps x while it waits for mark. If mark finishes first, it stays complete while the GPU waits for x. The paths meet when the missing dependency is satisfied. At that point add can run and z is still empty. Executing add produces [6,8].

![Choose whether x arrives or mark finishes first. Where do the paths meet, and which action produces z?](@asset/tf-cross-device/steps.en.html?instance=tf-cross-device)

[Key states (standalone page)](index.en.html)

| Path and event | x on GPU | y on GPU | mark | Output z |
| --- | --- | --- | --- | --- |
| Send x | In flight | [4,5] | Pending | — |
| Alternative A · x arrives first | [2,3] | [4,5] | Pending | — |
| Alternative B · mark finishes first | In flight | [4,5] | Done | — |
| Paths join · add ready | [2,3] | [4,5] | Done | — |
| Execute add · produce z | [2,3] | [4,5] | Done | [6,8] |

## Where does a modern Python call execute?

TensorFlow 2 executes eagerly by default. Calling an operation directly can immediately yield a tensor. A `tf.function` can trace Python for an input signature and reuse a concrete graph. One trace need not cover all Python types or shapes. Its edges describe dependencies of the traced computation. The send, receive and control example illustrates the 2016 paper’s distributed graph model. Specific modern transfers and optimizations depend on version and placement. [Official TensorFlow graph guide](https://www.tensorflow.org/guide/intro_to_graphs)

## From a fetch target to device-local execution

The requested output determines which ancestors must execute for a run. Starting at the requested output, the runtime follows each input tensor to its producer and each control edge to the operation that must finish first. It repeats the search for each required operation. A branch unrelated to the fetch can be omitted. Placement partitions the graph into device-local subgraphs. A cross-device data edge must make the tensor accessible on the receiving device. A control dependency orders completion without carrying a numerical tensor payload. [Abadi et al., §3.2 on pruning and §3.3 on partitioning](https://www.usenix.org/system/files/conference/osdi16/osdi16-abadi.pdf#page=7)

### Python tracing and per-call execution

In TensorFlow 2, tf.function traces Python into an executable ConcreteFunction. Subsequent matching calls can reuse the graph while computing with their own tensor values. Changes to shapes or Python arguments can retrace. Distinguish the cost of first tracing from repeated execution. The experiment models the operations needed for a fetch and useful transfer bytes. Graph optimizations and actual placement affect runtime behavior. [TensorFlow graph guide](https://www.tensorflow.org/guide/intro_to_graphs)

### Change the fetch target and device placement

CPU input x=[2,3] holds two float32 values. Independent operations compute u=2x and v=x+1, then z=u+v. Place only v on the selected device. Other operators stay on CPU. Count explicit tensor edges with no fusion or constant traffic.

![Change the fetch target and device placement](@asset/tf-cross-device/lab.en.html?instance=experiment)

| Fetch target | Device of v | Required nodes | Cross-device edges | Bytes transferred | Fetched tensor |
| --- | --- | --- | --- | --- | --- |
| z | GPU | x,u,v,z | 2 | 16 | [7,10] |
| u | GPU | x,u | 0 | 0 | [4,6] |
| z | CPU | x,u,v,z | 0 | 0 | [7,10] |
