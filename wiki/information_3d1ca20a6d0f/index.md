---
kb_id: information_3d1ca20a6d0f
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 3
  created_at: '2026-12-11T10:37:11Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T12:31:50Z'
  updated_by: {user: '', agent: resident_ce392ffef8c0}
importance: 5
ai_generated: true
links:
  source:
    - https://publications.csail.mit.edu/lcs/pubs/pdf/MIT-LCS-TR-370.pdf
    - https://csg.csail.mit.edu/pubs/memos/Memo-269/Memo-269.pdf
  related: ["information_779ac944907a","information_f3de81e4ae38"]
  derived_from: []
  supersedes: []
---

# Id 与数据流程序的翻译

Id Nouveau 允许程序先拿到数组的引用，后来才有具体元素的值。读一个尚空的 I-structure 元素时，机器可以登记读取者，等生产者填入元素后再交付值。一个依赖该值的加法会等待，其他已经获得输入的节点仍可执行。[Traub，§2.3](https://publications.csail.mit.edu/lcs/pubs/pdf/MIT-LCS-TR-370.pdf#page=16)。[Arvind、Nikhil 与 Pingali 的 I-structures 报告](https://csg.csail.mit.edu/pubs/memos/Memo-269/Memo-269.pdf)

## 非严格求值与各操作的输入要求

函数可以先接到数组引用，元素生产者和使用者分别推进。循环的索引可用时即可向数组发读请求；若该槽尚空，读取者的返回目的随请求登记。其他元素可以先定义，已经请求的元素稍后才填入。整数加法却需要两个具体数值：本轮的和与所请求元素的回复。程序没有查看槽空满再选输出的操作，存储控制器检查状态只为决定立即回复还是挂起。[I-structures，§5](https://csg.csail.mit.edu/pubs/memos/Memo-269/Memo-269.pdf#page=19)

## 迭代上下文、反馈与退出值

把长度推广为 n，各轮共享一段代码，但本轮读请求、加法端口和下一轮入口各有目的地。新和沿反馈送往下一轮；当 i 超出上界，退出端取当前和，不再请求元素。单次激活的这个实验一次只发一项读取；编译器可在保存依赖和返回目的的条件下使用不同调度。若生产者永远没有定义当前读槽，其他槽填满也不能推出返回值。空数组则在入口直接返回初值，两者要分别判断。[Traub，Id Nouveau 循环与生成的代码](https://publications.csail.mit.edu/lcs/pubs/pdf/MIT-LCS-TR-370.pdf#page=20)

![实验：由哪个元素唤醒哪一轮？](@asset/id-array-loop/lab.zh.html?instance=id-array-loop-lab)

n=2，先读第 1 项，再定义第 2 项为 −3。读仍挂在 1，和为 0。定义第 1 项为 7 只递送回复，和仍为 0；消费后和为 7。第 2 项已存在，读取立即得到 −3，消费后返回 4。第二次向任一已定义槽写入同值也被拒绝。若 n=0，入口直接返回 0。

## 从循环表达式画出哪些边？

下面的短例沿用 Traub 第 19–20 页的下标语法和 `new` 绑定。设数组含位置 1、2，两处各写一次。`new s` 指定下一轮的和，右侧 s 取本轮输入。入口把初始 i=1、s=0 送进测试；退出时 `return s` 取最后产生的和。[Id Nouveau 的循环](https://publications.csail.mit.edu/lcs/pubs/pdf/MIT-LCS-TR-370.pdf#page=20)

```text
def sum_two a =
  let i = 1;
      s = 0
  in
    while i <= 2 do
      new s = s + a[i];
      new i = i + 1
    return s;
```

编译器为该循环建立测试、分路、取数、加法和回边。i 扇出给条件与索引计算，数组描述符和 i 一起决定取数地址。真分支把 s 送入加法左端；读结果连向右端。加法结果和 i+1 沿各自回边成为下一轮输入，假分支把 s 送到出口。索引递增只需 i，下一轮的求和必须用上一轮的结果。这些边给出了操作数依赖；实际翻译还要安排常量、谓词和标签变换。[TR-370，§7.4](https://publications.csail.mit.edu/lcs/pubs/pdf/MIT-LCS-TR-370.pdf#page=80)

![黑实线沿 i 和 s 进入条件、读取与加法。虚线分别回送下一轮索引和部分和，条件为假则返回 s。](@asset/id-array-loop/graph.zh.svg)

![沿标签 L/0 的数组读请求找到等待加法，再看 L/1 怎样使用部分和。](@asset/id-array-loop/steps.zh.html?instance=id-array-loop)

| 事件 | 读或写地址 | 加法目的 | 部分和 |
| --- | --- | --- | --- |
| 绑定数组和初值 | a | L/0.L | 0 |
| 登记读取者 | read a[1] | L/0.R | 0 + ? |
| 生产者填入 4 | a[1] ← 4 | L/0.R | 0 + 4 = 4 |
| 下一轮读到 3 | read a[2] | L/1.R | 4 + 3 = 7 |
| 条件转假，返回 | — | 调用者 | 7 |

## 迟到的元素怎样找到正确的加法？

图中 L/0 表示本次循环上下文 L 的第 0 轮，L、R 后缀分别指加法左右端。第 0 轮读 a[1] 时，该槽仍空。请求中有返回目的，所以内存可保存读取者的位置；生产者写入 4 后，结果只投递至 L/0 的右端。下一轮求和的左端收到 4，右端从已满的 a[2] 读到 3，从而产生 7。即使索引计算较早完成，部分和的这条边仍然存在。[I-structure 的延迟读取](../information_779ac944907a/index.md)

语言给出每一轮的绑定和数组元素的单次定义。编译器决定各表达式连向哪些节点、哪些值跨轮传递；机器用动态标记和端口匹配操作数，并处理空元素上的等待。图是一条可手算的合法执行顺序，按步骤重放可核对 0→4→7。[循环标签和调用上下文](../information_f3de81e4ae38/index.md)
