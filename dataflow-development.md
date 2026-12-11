# 数据流小站开发规范

## 接到开发任务

从共享 Dev 工作树的 [SPEC.md](SPEC.md) 找到负责该功能的设计，阅读正文和已有实现，先明确读者或作者应当能完成什么操作。需求改变已有行为时，同一项工作中更新对应的 decision、实现和受影响的调用方。形成独立设计时，将新条目的稳定 ID 加入索引。

## 修改代码与内容

本地有两个工作树，Git 分支只有 `main`。共享 Dev 使用分离的 HEAD，供开发者和撰写员编辑及提交。Release 检出 `main`，直接为网站提供源码。GitHub 的 `origin/main` 和 Release 指向同一提交。动手前查看已有改动，每次仅提交本次工作所需的文件。

按工程目录规范放置代码。页面负责组织读者看到的内容，Wiki 页面引擎解析 Markdown 和资源引用，通用流图画板负责绘图与编辑，同一教学示例的图定义、数据和静态说明一同维护。优先复用已有组件和 Portal 已约定的协议。PostgreSQL 保存资源索引，词条正文和素材随仓库管理，公开页面直接反映 Release 中的当前源码。具体功能边界以 SPEC.md 索引到的专题设计为准。

## 公开材料的范围

私下提供的参考材料仅供团队选题。作者应从读者可查阅的原始资料核实技术细节，自己撰写说明、设计例子和绘图。提交前检查双语正文、静态页、图注、替代文本以及共享素材，清除内部材料的题名、定位信息、原文件和源自其中的图表或数据。只有内部出处的具体说法，等有公开依据再发表。

发布机的提交钩子会用保存在 Git 内部目录的文件指纹和文字标记检查暂存区。作者和评审员仍需核对图表、翻译和数据的出处。

## Portal 页面组件

全站顶栏、Wiki 和资源看板、Wiki 目录侧栏共用 Portal 的液态玻璃主题。组件源码放在 `src/components/portal/`。本次样式来自 Portal 提交 `8e32f56ef` 下的 `management_portal/static/`。`portal_design_system.css` 提供控件与对话框，`liquid-glass.css` 取自 `portal_themes.css`。`board.css` 的分组、卡片、侧栏树和工具栏分别取自 `knowledge_board.css`、`portal_workbench.css` 和 `resource_tabs.css`。`nav-glass.js` 复用 `portal_theme.js` 的顶栏选中动画，按浏览器的动态效果偏好运行。

更新这些组件时，用当前小站数据分别打开 Wiki 目录、资源目录和一篇词条，在桌面和窄屏上与 Portal 对照。用鼠标、键盘和触屏检查目录展开、词条搜索、预览和返回正文。

## 验证与短发布

在仓库根目录运行 `uv sync --locked` 准备测试环境。运行 `uv run pytest` 执行全部测试，或运行 `uv run pytest tests/test_wiki_assets.py` 检查共享素材引用行为。测试从 `tests/` 自动发现，使用 pytest 的 `tmp_path` 构造独立词条与素材，并按实际输出判断结果。代码和规范一同演进时，给新行为补充相应测试。

运行 `uv run python scripts/check_wiki_assets.py` 检查词条目录里的 `index.md` 和 `index.en.md`。检查器核对双语文件是否存在且非空、两版的本地素材引用是否有效，以及显式使用 `.zh` 或 `.en` 标记的素材文件是否成对。作者和评审员核对翻译、素材文案和关键步骤的含义。页面引擎实现后，在浏览器中验证两种语言的实际交互。

浏览器回归入口为 `uv run pytest tests/test_frontend.py`。测试在临时 HTTP 端口加载 Dev 前端，使用契约样本读写评论。Node 需能加载 `playwright`（可用 `NODE_PATH` 指向已有安装），Chromium 可用 Playwright 安装的版本或由 `CHROMIUM_PATH` 指定。设置 `TEST_WEBM` 为本地可播放视频路径可额外检查播放、暂停与定位。测试输出会标明因环境缺少依赖而跳过的项目。

当前前端入口为仓库根目录的 `index.html`。资源阅读链接使用 `?page=wiki&id=…` 或 `?page=resources&id=…`，附加 `lang=en` 可直接分享英文版。选中文字后点击 AI 按钮会派发可取消的窗口事件 `dataflow:explain`。宿主可从 `event.detail` 读取 `resource_id`、`quote`、`language`、`revision` 和 `anchor`，并在接管请求时调用 `event.preventDefault()`。

无脚本阅读可用 `uv run flask --app scripts.preview_wiki_reader run --port 18444` 在本机预览。在浏览器中禁用 JavaScript 后，打开 `http://127.0.0.1:18444/?page=wiki&id=<词条ID>&lang=zh`。从中文或英文 Wiki 目录进入正文，再按图注打开素材并操作其步骤。只读目录按请求读取当前工作树中的双语 Markdown，词条发布后自动出现。页面使用与索引相同的文件头与资源 ID；PNG、SVG 等图片就地呈现，HTML 图的图注链接到原素材并保留引用中的步骤片段。

从实际使用入口检查本次改变的行为。例如，调整图表引用时，在 Dev 中打开包含该引用的词条，实际打开并操作图表，同时核对静态说明和缺失引用的报错。词条正文、文内实验及其静态替代的修改在 Dev 工作稿上按《Wiki 条目编写规范》送交独立评审。作者可用 `git hash-object -- <路径>` 核对每份获准文件。评审员对该稿明确表示通过后再提交；仍待审或已退修的稿件留在 Dev。根据改动影响选择测试范围，保留需要复核的结果。

每个 Dev 提交都是一次发布。需要验证或评审的内容，在工作目录中完成相应检查后再提交。运行普通的 `git commit`，包括按路径提交，即会执行 [.githooks/post-commit](.githooks/post-commit)。钩子调用 [scripts/publish-main](scripts/publish-main)，在锁内把 Release 快进并推送 `main`。多人同时提交时依次发布。其他人的未提交改动留在 Dev。

发布脚本使用普通的快进和推送。遇到网络中断或分叉，查看推送报错。Git 已经保存了提交；可以直接运行 `scripts/publish-main` 补发。当前主机的用户定时器每分钟检查待发布提交并重试。运行 `git -C ../dataflow-wiki-release rev-parse HEAD` 和 `git ls-remote origin refs/heads/main` 可以核对线上版本。

在新发布机上配置这两个工作树后，从分离 HEAD 的 Dev 目录运行以下命令。路径保存在该克隆的本地 Git 配置中。

```sh
git config --local dataflow.devWorktree "$(git rev-parse --show-toplevel)"
git config --local dataflow.releaseWorktree "$(git -C ../dataflow-wiki-release rev-parse --show-toplevel)"
git config --local core.hooksPath "$(git rev-parse --show-toplevel)/.githooks"
git config --local remote.origin.push refs/heads/main:refs/heads/main
```
