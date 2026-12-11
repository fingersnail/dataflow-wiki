---
kb_id: information_9d62c8b87784
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 3
  created_at: '2026-12-11T10:34:07Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T13:19:58Z'
  updated_by: {user: '', agent: resident_ce392ffef8c0}
importance: 5
ai_generated: true
links:
  source:
    - https://kestrel.nmt.edu/~raymond/software/sisal/SisalManual.pdf
    - https://publications.csail.mit.edu/lcs/pubs/pdf/MIT-LCS-TR-218.pdf
    - https://kestrel.nmt.edu/~raymond/software/sisal/compiler_manual.pdf
    - https://kestrel.nmt.edu/~raymond/software/sisal/tutorial/08.Loops.par.html
  related: ["information_e0b6d771e85a"]
  derived_from: []
  supersedes: []
---

# SISAL 与单赋值语言

SISAL（Streams and Iteration in a Single Assignment Language）是为数值计算设计的函数式数据流语言，承接了 VAL 的单赋值和数组构造思想。一个名字在一次绑定中只有一个值；源程序写出哪些计算使用哪些值，编译器可以据此让独立计算在不同机器上串行或并行执行，程序员无需给每项计算指定线程。[SISAL 1.2 语言报告，导言](https://kestrel.nmt.edu/~raymond/software/sisal/SisalManual.pdf#page=6) · [VAL 语言报告，§7.5](https://publications.csail.mit.edu/lcs/pubs/pdf/MIT-LCS-TR-218.pdf#page=58) 在 OSC 编译器中，这些依赖先表示为中间图 IF1，优化后的图再生成 C。 [OSC 编译器手册](https://kestrel.nmt.edu/~raymond/software/sisal/compiler_manual.pdf)

## 生成、收集与循环携带的绑定

两个循环都取下标 1、2、3。第一个循环让每轮直接计算本轮下标的平方，按下标顺序返回数组 [1,4,9]。第三轮可以先算出 9。

```text
for i in 1,3
  returns array of i*i
end for
```

第二个循环从 s₀=0 开始。每轮用 `old s` 读取上一轮的绑定，再加上本轮的 i。

```text
for initial
  i := 0; s := 0
while i < 3 repeat
  i := old i + 1;
  s := old s + i
returns value of s
end for
```

第三轮的 `old s` 是 s₂=3，建立的新绑定是 s₃=3+3=6。依次记录能看到 1、3、6；`returns value of s` 只交付末值 6。[SISAL 1.2 §7.4.1](https://kestrel.nmt.edu/~raymond/software/sisal/SisalManual.pdf#page=56)

![任选一个尚未完成的索引。左边记录乘法完成情况，右边沿线传递前轮的和。](@asset/sisal-loop-order/steps.zh.html?instance=sisal-loop-order)

## 改变输入后，第三列记录什么？

五项实验用 j 选择数组元素 A[j]。复位时首值写入 A[1]，其余四项依次加 1。选择“略去 j=2”时，蓝色输入对应的平方循环是：

```text
for j in 1,5
  returns array of A[j]*A[j] unless j=2
end for
```

绿色一行记录另一个循环各轮的 s。平方的筛选条件只影响平方数组，这个累加循环仍读取五项。

```text
for initial
  j := 0; s := 0
while j < 5 repeat
  j := old j + 1;
  s := old s + A[j]
returns value of s
end for
```

![实验：独立映射与跨轮前缀和](@asset/sisal-loop-order/lab.zh.html?instance=sisal-loop-order-lab)

把首值设为 7 并复位，得到 A=[7,8,9,10,11]。j=1 贡献 7²=49；略去 j=2 后，平方循环返回 [49,81,100,121]，下界为 1。递推的绿色轨迹依次是 7、15、24、34、45，`returns value of s` 只返回标量 45。若要返回前缀数组，把这条子句换为 `returns array of s unless j=0`：遮掉初始绑定 s₀=0，返回 [7,15,24,34,45]。

用默认首值 1 复位，先算 j=3。9 已可作为平方贡献，第三轮的 s 仍等 s₂=3。若略首项，首个保留的源下标是 2，完成后的结果下标为 2…5，值为 [4,9,16,25]；源 j=3 的 9 在结果下标 3，是第二个元素。改略第二项，下界为 1，值为 [1,9,16,25]；同一个 9 现在位于结果下标 2。图中省略号表示循环还在收集贡献，最终数组在循环返回时才可用。[SISAL 1.2 §7.4.2.3.2](https://kestrel.nmt.edu/~raymond/software/sisal/SisalManual.pdf#page=65)

## 数组收集的顺序与下界

回到三项平方程序。菜单中的“略去第 2 项”对应返回子句 `returns array of i*i unless i=2`。保留的贡献依次是 i=1 的 1 和 i=3 的 9。第一个保留索引是 1，因此结果数组的下标为 1、2，第 2 项存 9。[SISAL 1.2，§7.4.2.3，结果次序、筛选和数组下界](https://kestrel.nmt.edu/~raymond/software/sisal/SisalManual.pdf#page=65)

若在 1…3 中略去第一项，保留的第一个源索引是 2。结果下界为 2，结果位置 2、3 分别装 4、9。

图中的“—”只表示教学收集器尚未记录该贡献。源程序要在循环返回后才取得这里的结果数组。两条合法的完成次序可由下表独立复算。

| 完成次序 | 第一步收集记录 | 第二步收集记录 | 无筛选返回 | 略去 i=2 返回 |
| --- | --- | --- | --- | --- |
| 3→1→2 | [—,—,9] | [1,—,9] | [1,4,9] | [1,9] |
| 2→3→1 | [—,4,—] | [—,4,9] | [1,4,9] | [1,9] |

## 两种语言怎样写同一个循环？

相同的独立平方可以用 VAL 的 construct 表达。这个表达式与上面的 SISAL 并行 for 都生成下标从 1 到 3 的数组。

```text
forall J in [1,3] construct J*J endall
```

VAL 的 `forall` 和 SISAL 的并行 `for` 都能表达这三个独立乘法，每轮只读自己的索引。

语言报告提出让同一个前端把源程序译为中间图，由不同的后端为各台机器生成代码。前端可以用同一组边表达三个平方之间的独立性及相邻累加之间的依赖，后端再按目标机器安排工作。这让同一份源循环无需指定执行线程。 [SISAL 1.2, §1](https://kestrel.nmt.edu/~raymond/software/sisal/SisalManual.pdf#page=6)

## 单赋值、物理存储与分工粒度

设旧数组 A=[2,5] 有两条下游用途：一路构造把首项改为 7 的 B，另一路稍后读取 A 的首项。两路都必须得到各自的值：B[1]=7，A[1]=2。若构造 B 时直接覆盖 A 的首项，后一读者就会得到错误的 7。若读取 2 已结束且编译器能证明没有别的引用还需要旧值，它才可能复用那块存储。单赋值约束可观察的值，物理复制次数取决于活跃的用途。劳伦斯利弗莫尔国家实验室（LLNL）的优化 SISAL 编译器（OSC）负责这类存储安排及并行化。[OSC 12.0 手册](https://kestrel.nmt.edu/~raymond/software/sisal/compiler_manual.pdf)

## 编译器怎样利用独立的迭代？

OSC 12.0 把源程序翻译成中间数据流图 IF1，用图上的边记录生产者和使用者，然后优化、安排存储并生成 C，交给目标平台的编译器。一个工作线程可以计算整个范围，多个线程也可以各算一块。如何划分取决于任务规模和派发开销；上面的三项整数计算给出的是语义示例。[OSC 12.0 编译器手册](https://kestrel.nmt.edu/~raymond/software/sisal/compiler_manual.pdf) · [VAL 的数组表达式与代码映射](../information_e0b6d771e85a/index.md)
