---
kb_id: information_8a257acdd926
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-11'
version:
  number: 1
  created_at: '2026-12-11T10:15:00Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T10:15:00Z'
  updated_by: {user: '', agent: resident_881e88394eaa}
importance: 5
ai_generated: true
links:
  source:
    - https://tanniu.github.io/files/paper5.pdf
  related: [information_8f7096e24c31]
  supersedes: []
  derived_from: []
---

# 分块 DGEMM 的数据搬运

双精度通用矩阵乘（DGEMM）把许多乘加用在同一批输入上。将相邻输出块一起交给一个工作组，两个块便可共用 A 的一片；沿内积方向再分片，下一片可以在当前片计算时搬入。哪一项节省字节，哪一项只改变搬运时机，可以从一小块 C 的账目看清。Gao 与 Dennis《Dataflow Model of Computation》§5.3（印刷页 246–254）给出 Fermi GPU 的分块与软件流水案例。[Tan 等，Fermi DGEMM](https://tanniu.github.io/files/paper5.pdf)

## 相邻两个 2 × 2 输出块

计算 C=A×B，A 为 2×4，B 为 4×4，旧 C 不参与。把 C 的第 0–1 列叫左块，第 2–3 列叫右块。K 方向每次取 2 项。每一轮读一片 2×2 的 A，共 4 个 double，和 B 左右两片各 4 个 double。一个 A 元素给四列各贡献一次，一个 B 元素给两行各贡献一次。每轮更新 8 个输出各两次，共 16 次乘加。

![沿 K 方向推进两轮，检查两块怎样共用 A，并核对累计字节。](@asset/dgemm-two-tiles/steps.zh.html?instance=dgemm-two-tiles)

两轮共 32 次乘加，按一次乘和一次加计 64 FLOP。共同计算时读入 2×12×8=192 字节，最后写 8×8=64 字节，共 256 字节，即 0.25 FLOP/字节。若两个工作组各算一个块且不能通过缓存共用 A，两轮各重复读 4 个 A 元素，合计多读 64 字节，得 320 字节。这里按逻辑有效载荷计数，忽略对齐、事务粒度、索引与指令开销。若还要加上旧 C，则两种安排各需再读 64 字节。

## 哪个槽可以覆盖？

每个输入槽需 12×8=96 字节，双槽占 192 字节，八个寄存器累加值另占 64 字节，合计片上有效数据 256 字节。单槽只需 160 字节。双槽仍读同样的 192 字节输入；它允许读下一轮期间保持当前片有效。切换前必须等新片写完，复用旧槽前必须等最后一个消费者读完。Tan 等在 Fermi 上还要安排全局读到寄存器、寄存器写共享存储及同步指令，其 362 GFLOP/s 峰值来自那一实现。本例是手算的容量与访问量。[原论文优化和评测](https://tanniu.github.io/files/paper5.pdf)
