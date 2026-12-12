# 小站运行环境

nginx 从 Release 工作树直接读取首页、页面代码、Wiki 和共享素材。它将同源的 `api/` 请求交给私有 Unix 套接字上的 Gunicorn。PostgreSQL 使用单独的数据目录与本机套接字。

服务使用 systemd 用户单元 `dataflow-postgres`、`dataflow-api` 和 `dataflow-nginx`。持久状态位于用户数据目录的 `dataflow-wiki/` 下。TLS 私钥、匿名限流密钥与数据库文件放在仓库之外。

## HTTPS 入口

系统服务 `dataflow-wiki-https.service` 独立启动入口 nginx，在所有 IPv4 和 IPv6 接口监听 9443。它不等候特定网卡或 IP。新增地址同样能接入，部署时按需要在网络边界控制访问范围。证书须覆盖浏览器使用的地址。采用稳定域名访问时，应使 DNS 指向当前地址，并将域名列入证书。

部署时用绝对路径替换两个模板的占位符。

- `nginx.conf.in` 供用户单元使用，填入 STATE、RELEASE 和 WIKI_SOCKET。只保留 Unix 套接字监听。限制套接字父目录的访问权，仅允许站点账户管理、入口工作进程穿行。内层仅信任这一通道传入的客户端地址。
- `https.conf.in` 供系统单元使用，填入同一个 WIKI_SOCKET 和站点证书、私钥的路径 TLS_CERT、TLS_KEY。入口覆盖客户端传入的转发头。将审查过的配置和单元分别安装到 `/etc/nginx/dataflow-wiki-https.conf` 和 `/etc/systemd/system/dataflow-wiki-https.service`，由 root 管理。不要把独立配置放入主 nginx 的 conf.d。

迁移时先确认套接字能提供首页和 API，再释放各旧监听，启用系统入口。主 nginx 的 systemd 重载会同步重载小站证书。单独更新证书后可执行 `systemctl reload dataflow-wiki-https`。

API 环境变量 `DATABASE_URL` 指向小站数据库，`RATE_KEY_FILE` 指向限流密钥文件。使用 Release 依赖运行 `python scripts/init_db.py` 初始化数据库，然后启动 `gunicorn server.app:app`。资源目录随 Release 中的双语词条和 `db/catalog.json` 更新。别名直接登记在 `resource_aliases` 表中。资源退出目录后保留评论和别名。

评论默认直接公开。维护者可以修改 `comments.status` 为 `hidden` 隐藏指定 ID 的留言。需要先审后发时，为 API 服务设置 `COMMENTS_PREMODERATE=1` 并重启，再将通过审核的留言改为 `published`。数据库备份使用 PostgreSQL 的 `pg_dump -Fc`，同时保留相同提交的仓库。
