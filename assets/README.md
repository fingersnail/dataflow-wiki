# 共享素材

每份素材提供中英文呈现。图例、坐标、控件、关键帧说明及字幕要与词条同步修订。本地化文件可使用 `states.zh.svg` 和 `states.en.svg` 这样的成对名称；交互组件也可以共用实现并按语言加载文案。无文字的底图和数据可以共用。

图片、动画、交互图、图定义、视频及字幕都可以被多篇词条引用。每份本地素材使用稳定的目录名，例如 `assets/petri-net-firing/`。把展示文件和配套数据、静态预览、字幕放在一起。目录名独立于引用它的词条 ID。

在 `wiki/<资源ID>/index.md` 中可以使用小站的相对素材标记，例如 `![变迁触发前后的令牌分布](@asset/petri-net-firing/states.svg)`。同一文件可配上适合不同词条的图注。外部托管的媒体保留公开地址。页面引擎识别 `@asset/` 后的路径并依据素材类型呈现，路径从仓库的 `assets/` 目录起算。

## 词条里的交互示例

`![改变节点位置，观察乘法的两个输入](@asset/arithmetic-flow/graph.json?instance=product)` 在正文中打开可编辑的 D3 流图。示例定义中的 `kind` 取 `dataflow` 或 `controlflow`。每个节点提供 `id`、`label`、`x`、`y`；每条边的 `source` 和 `target` 是节点 ID，`port` 和 `label` 显示在边旁。双语标签可写成含 `zh`、`en` 的对象。每次打开编辑器都会复制图定义。

`instance` 给图表实例命名。同页内使用不同的名字，两种语言沿用同一个名字。`steps` 中每步以 `id` 定位，用 `label` 命名，用 `active` 列出高亮节点。步骤链接形如 `#product--multiply`。`fallback` 指向图定义旁的静态文件。可参照 [乘法示例](arithmetic-flow/graph.json)。正文段落或标题末尾的 `{#my-anchor}` 可给引文指定稳定位置。

正文可引用 [首页的对比演示](execution-order/compare.js) 或[双语静态关键帧](execution-order/states.html)。引用 `@asset/` 下的 HTML 文件会在正文中嵌入沙箱。无脚本 HTML 可以直接用页内链接标记状态，两种语言使用相同的目标 ID。视频使用浏览器播放控件，字幕可在素材引用的查询参数 `cc_zh`、`cc_en` 中给出各自的 `@asset/` 路径。
