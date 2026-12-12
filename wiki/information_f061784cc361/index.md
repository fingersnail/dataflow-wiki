---
kb_id: information_f061784cc361
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T10:10:00Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T10:10:00Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://arxiv.org/pdf/2411.09159
  related: ["information_8c760cb2f165","information_17edd8de12f5","information_a58b42e69154","information_6b51e08230af"]
  derived_from: []
  supersedes: []
---

# PIMCOMP 的权重复制与流水平衡

PIMCOMP 是面向存内计算加速器的神经网络编译器。卷积核的权重写进[交叉阵列](../information_8c760cb2f165/index.md)后，可以连续处理多个输入窗口。额外放置一份相同的权重，就可以让两组阵列各处理一部分窗口。[PIMCOMP，第 II 节及权重复制策略](https://arxiv.org/pdf/2411.09159)

## 权重相同，输入不同

假定一个阵列组 AG 每轮处理一个窗口，权重 W=[2,3]。单组依次处理四个窗口要四轮，两组各处理两个窗口只要两轮。这里把每个窗口的完整计算交给一个组，所以两个组输出不同位置的结果，不必把它们相加。

![蓝色输入进入阵列，橙色结果离开阵列。黄色格按时间记录各组的输出。改成三个窗口，第二组最后一轮空闲。](@asset/pimcomp-copy/trace.zh.html?instance=pimcomp-copy)

四个窗口依次是 [1,2]、[3,1]、[2,2]、[1,1]。第一轮两组分别得到 1×2+2×3=8 和 3×2+1×3=9，第二轮得到 10 和 5。单组也得到这四个数，只是每轮只能完成一个。

## 复制哪一层

当后级每轮只能接收一个结果，前级即使每轮产生两个，也会在缓冲写满后等待。例如有足够暂存空间时，双组只需两轮算完四个窗口，下游每轮收一个仍需四轮接收。复制还占用其他层本可以使用的阵列。PIMCOMP 联合考虑权重副本和核映射，搜索时需要评估[相邻级的供数限制](../information_a58b42e69154/index.md)。另见 [SongC](../information_6b51e08230af/index.md) 的跨核调度与 [PUMA](../information_17edd8de12f5/index.md) 的核内发射。
