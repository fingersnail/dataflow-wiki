# 数据流小站 · Dataflow Wiki

数据流架构：数据的到来决定计算的时机。首页用两幅并排动画演示同一个加法，读者可以逐步观察操作数到达、指令到达和结果产生的时刻。

Dataflow Wiki is a bilingual research wiki about dataflow computer architecture. Start with the side-by-side animation, then explore the execution rules, machines, and research projects behind it. Each article shares one resource ID across Chinese and English.

## 从一个词条开始

- 阅读《数据流架构》的[中文版](wiki/information_8f7096e24c31/index.md)或 [English version](wiki/information_8f7096e24c31/index.en.md)。在网页中可以亲手送入两个操作数，观察加法节点何时就绪、何时产生结果。
- 在流图画板创建数据流图或控制流图，移动节点、修改端口和连接关系。词条可以嵌入共享画板、交互图、图片、GIF 和视频。
- 用全站搜索（Ctrl / ⌘ + K）按名称、别名或资源 ID 查找和预览内容。词条关联论文来源、代码仓库、实验和工具；读者可以引用原句发表评论。

## 本地预览首页

在仓库根目录运行以下命令，然后打开 [本机首页](http://127.0.0.1:8000/)。

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

这个预览可操作首页对比动画。完整的 Wiki 目录、全站搜索和评论使用同源 API。部署时由 nginx 读取静态文件，Gunicorn 运行 Flask API，独立 PostgreSQL 数据库保存资源索引、别名和评论。词条正文及其双语素材随 Git 管理。环境变量、数据库初始化命令和 nginx 模板见[部署说明](deploy/README.md)。

## 撰写与验证

同一个资源 ID 下的 `index.md` 和 `index.en.md` 分别保存中英文正文。两版同步修改，图例、控件和字幕也随语言切换。可复用的素材放在 `assets/`；例如在 Markdown 中用 `@asset/conditional-add-paths/paths.zh.svg` 引用中文示意图。详见[词条目录说明](wiki/README.md)和[共享素材说明](assets/README.md)。

开发环境使用 Python 3.11 或更高版本及 uv。在仓库根目录运行：

```sh
uv sync --locked
uv run python scripts/check_wiki_assets.py
uv run pytest -q -rs
```

浏览器测试需要 Playwright 和 Chromium，数据库集成测试通过 `TEST_DATABASE_URL` 连接测试库。环境要求见[开发指南](dataflow-development.md)。

## 仓库导航

| 目录 | 内容 |
| --- | --- |
| [wiki/](wiki/) 和 [assets/](assets/) | 双语词条、示意图和可独立复用的教学示例 |
| [src/](src/) | 页面、Wiki 渲染引擎、Portal 导航与预览组件、流图画板 |
| [server/](server/) 和 [db/](db/) | 资源与评论 API、PostgreSQL 表结构和公开资源目录 |
| [deploy/](deploy/)、[scripts/](scripts/) 和 [tests/](tests/) | 部署模板、初始化与检查脚本、自动化测试 |

仓库只有 `main` 分支。本地 Dev 工作树使用分离的 HEAD；在 Dev 每做一次提交，发布钩子就将 Release 的 `main` 快进到该提交并推送到 GitHub。[SPEC.md](SPEC.md) 索引项目在 Portal 中维护的设计决定。Agent 停泊处与 AI 对话保留了后续接入的位置。
