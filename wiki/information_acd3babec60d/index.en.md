---
kb_id: information_acd3babec60d
type: information
project: 数据流小站
section: Architecture and systems
created_at: '2026-12-11'
version:
  number: 2
  created_at: '2026-12-11T10:26:25Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T12:26:44Z'
  updated_by: {user: '', agent: resident_881e88394eaa}
importance: 5
ai_generated: true
links:
  source:
    - https://research.google/pubs/tensorflow-a-system-for-large-scale-machine-learning/
    - https://www.tensorflow.org/guide/intro_to_graphs
  related: [information_8f7096e24c31]
  supersedes: []
  derived_from: []
---

# TensorFlow execution graphs

In the execution model described in the 2016 TensorFlow systems paper, the program constructs an operation graph and requests the subgraph needed for a particular output. A tensor edge carries an array from one operation to another. A control edge requires a predecessor to finish. The runtime places operations on devices and coordinates sending and receiving tensors across device boundaries. Adjacent operations in the graph may therefore incur a real copy. [Abadi et al., OSDI 2016, §§2–3](https://research.google/pubs/tensorflow-a-system-for-large-scale-machine-learning/)

## Why might an add wait twice?

Let a CPU input produce x=[2,3] and a GPU already hold y=[4,5]. Place z=x+y on the GPU. Put an independent predecessor mark on the GPU and add a control edge from mark to add. Partitioning realizes CPU.x→GPU.add through a send and a receive. The control edge carries neither x nor y. If mark finishes first, add still needs x on the GPU. If x arrives first, add still needs mark to finish. With both conditions satisfied and execution resources available, add produces [6,8]. The requested output determines the dependency closure to execute.

![Choose which dependency finishes first and decide whether the GPU add may start.](@asset/tf-cross-device/steps.en.html?instance=tf-cross-device)

[Key states (standalone page)](index.en.html)

| Step | x on GPU | Control predecessor | GPU output z |
| --- | --- | --- | --- |
| Send | In flight | Pending | — |
| Tensor first | [2,3] | Pending | — |
| Control first | In flight | Done | — |
| Execute | [2,3] | Done | [6,8] |

## Where does a modern Python call execute?

TensorFlow 2 executes eagerly by default. Calling an operation directly can immediately yield a tensor. A `tf.function` can trace Python for an input signature and reuse a concrete graph. One trace need not cover all Python types or shapes. Its edges describe dependencies of the traced computation. The send, receive and control example illustrates the 2016 paper’s distributed graph model. Specific modern transfers and optimizations depend on version and placement. [Official TensorFlow graph guide](https://www.tensorflow.org/guide/intro_to_graphs)

## From a fetch target to device-local execution

The requested output determines which ancestors must execute for a run. Trace incoming tensor and explicit control edges backward to obtain the dependency closure. A branch unrelated to the fetch can be omitted. Placement partitions the graph into device-local subgraphs. A cross-device data edge must make the tensor accessible on the receiving device. A control dependency orders completion without carrying a numerical tensor payload. [TensorFlow systems paper, §§3–4](https://research.google/pubs/tensorflow-a-system-for-large-scale-machine-learning/)

### Python tracing and per-call execution

In TensorFlow 2, tf.function traces Python into an executable ConcreteFunction. Subsequent matching calls can reuse the graph while computing with their own tensor values. Changes to shapes or Python arguments can retrace. Distinguish the cost of first tracing from repeated execution. The experiment models dependency closure and useful transfer bytes. Graph optimizations and actual placement affect runtime behavior. [TensorFlow graph guide](https://www.tensorflow.org/guide/intro_to_graphs)

### Change the fetch target and device placement

CPU input x=[2,3] holds two float32 values. Independent operations compute u=2x and v=x+1, then z=u+v. Place only v on the selected device. Other operators stay on CPU. Count explicit tensor edges with no fusion or constant traffic.

![Change the fetch target and device placement](@asset/tf-cross-device/lab.en.html?instance=experiment)

| Fetch target | Device of v | Required nodes | Cross-device edges | Bytes transferred | Fetched tensor |
| --- | --- | --- | --- | --- | --- |
| z | GPU | x,u,v,z | 2 | 16 | [7,10] |
| u | GPU | x,u | 0 | 0 | [4,6] |
| z | CPU | x,u,v,z | 0 | 0 | [7,10] |
