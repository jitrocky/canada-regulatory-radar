# 部署交接（需浏览器，连接器权限不够）

已完成：本地 Hono 构建+测试通过（npm test、tsc、wrangler dev 三语/搜索/分类/API 实测），
采集器实跑 10 条候选（AMF/CIRO/CSA/Revenu Québec/LégisQuébec 返回 403，其余成功）。
阻塞：GitHub 连接器 create_repository 403（integration 无建仓权限）；
Cloudflare 连接器 PUT workers/scripts 403（缺 workers-scripts.write）。
reg.rockyu.ca 当前无解析（curl 000）。

## 浏览器步骤（personal 账户，勿用 rock 空账户）
1. GitHub 网页新建 **公开**仓库 `jitrocky/canada-regulatory-radar`（不要勾 README 初始化，
   或勾了也行，推送会覆盖同名文件）。建好后父代理跑 push-files 推送本地全部文件
   （排除 package-lock.json 可选；绝无密钥/客户资料）：
   paths: README.md DEPLOY-HANDOFF.md package.json tsconfig.json wrangler.toml
   src/index.ts data/policies.json data/inbox.json scripts/collect.mjs
   test/app.test.mjs .github/workflows/collect.yml .gitignore
   注意：.github/workflows 推送可能被连接器拒（workflows 权限），拒了就浏览器网页建该文件粘贴内容。
   Actions 每小时采集需仓库 Settings→Actions→Workflow permissions 设 Read and write。
2. Cloudflare personal 账户 → Workers & Pages → Create → 连接 Git 仓库
   jitrocky/canada-regulatory-radar，构建命令 `npm install`，部署命令 `npx wrangler deploy`，
   Worker 名 canada-regulatory-radar。或本地 `npx wrangler deploy`（需登录态）。
   wrangler.toml 已含 routes custom_domain reg.rockyu.ca，部署即自动绑域名+证书。
3. 线上核验：https://reg.rockyu.ca/ （中文）、?lang=en、?lang=fr、
   ?q=TFSA、?cat=retirement、?account=RESP、/api/health、/og.svg；
   微信分享看 OG 标题/描述/图。pages.dev/workers.dev 侧门按既有做法处理（如启用 workers_dev）。
