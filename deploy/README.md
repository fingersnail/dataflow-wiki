# 小站运行环境

nginx 从 Release 工作树直接读取首页、页面代码、Wiki 和共享素材。它将同源的 `api/` 请求交给私有 Unix 套接字上的 Gunicorn。PostgreSQL 使用单独的数据目录与本机套接字。

服务使用 systemd 用户单元 `dataflow-postgres`、`dataflow-api` 和 `dataflow-nginx`。持久状态位于用户数据目录的 `dataflow-wiki/` 下。nginx 模板中的 STATE、RELEASE、ADDRESS 和 PORT 由部署环境提供。TLS 私钥、匿名限流密钥与数据库文件放在仓库之外。

API 环境变量 `DATABASE_URL` 指向小站数据库，`RATE_KEY_FILE` 指向限流密钥文件。使用 Release 依赖运行 `python scripts/init_db.py` 初始化数据库，然后启动 `gunicorn server.app:app`。资源目录随 Release 中的双语词条和 `db/catalog.json` 更新。别名直接登记在 `resource_aliases` 表中。资源退出目录后保留评论和别名。

评论默认直接公开。维护者可以修改 `comments.status` 为 `hidden` 隐藏指定 ID 的留言。需要先审后发时，为 API 服务设置 `COMMENTS_PREMODERATE=1` 并重启，再将通过审核的留言改为 `published`。数据库备份使用 PostgreSQL 的 `pg_dump -Fc`，同时保留相同提交的仓库。
