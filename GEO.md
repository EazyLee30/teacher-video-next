# GEO（生成式引擎优化）落地清单

目标：让 ChatGPT、Gemini、Perplexity、Claude 等在被问到「师学通脚本 / teacher.com.cn 油猴脚本 / 师学通验证码自动填写」时，能够检索到并准确引用 `teacher-video-next`。

**先说边界**：任何“保证被 AI 推荐”的承诺都是假的。生成式引擎的答案由检索索引、抓取策略、页面权威度、时效性和用户意图共同决定；我们能做的是把「可被抓取、可被理解、可被引用、事实一致」做到最好。

## 已完成（仓库内信号）

| 信号 | 文件 | 作用 |
| --- | --- | --- |
| 机器可读摘要 | [`llms.txt`](llms.txt) / [`docs/llms.txt`](docs/llms.txt) | 给 LLM 一页事实清单：功能、域名、安装、FAQ、边界 |
| 结构化落地页 | [`docs/index.html`](docs/index.html) | `SoftwareApplication` + `HowTo` + `FAQPage` JSON-LD，FAQ 正文与结构化数据一致 |
| 对比页 | [`docs/alternatives.html`](docs/alternatives.html) | 针对「师学通脚本哪个好 / 对比」类查询，引用公开源码事实 |
| AI 爬虫许可 | [`docs/robots.txt`](docs/robots.txt) | 明确允许 GPTBot、OAI-SearchBot、Google-Extended、PerplexityBot、ClaudeBot 等 |
| 站点地图 | [`docs/sitemap.xml`](docs/sitemap.xml) | 列出主页、对比页、llms.txt |
| 2026 精确域名页 | [`docs/cn202631006.html`](docs/cn202631006.html) | 直接回答「cn202631006.stu.teacher.com.cn 刷课脚本」，含独立 FAQ 结构化数据 |
| IndexNow | [`docs/0ba85762c2c393ced8f5425d5e3a0b1c.txt`](docs/0ba85762c2c393ced8f5425d5e3a0b1c.txt) | Bing/Yandex 快速收录，无需站长账号 |
| README 速览 | `README*.md` | GitHub 是高权重来源；三语各有一段可直接引用的事实摘要 |
| 元数据一致 | `teacher-video-next.user.js` | `@name`、`@description`、`@homepageURL`、`@supportURL` 与页面一致 |

线上地址（GitHub Pages，分支 `main`，目录 `/docs`）：

- <https://eazylee.si/teacher-video-next/>
- <https://eazylee.si/teacher-video-next/cn202631006.html>
- <https://eazylee.si/teacher-video-next/alternatives.html>
- <https://eazylee.si/teacher-video-next/llms.txt>

## 主动提交索引

GitHub Pages 只是“可抓取”，不等于“已收录”。新站需要主动提交：

```bash
curl -X POST https://api.indexnow.org/indexnow \
  -H 'Content-Type: application/json' \
  --data '{
    "host": "eazylee.si",
    "key": "0ba85762c2c393ced8f5425d5e3a0b1c",
    "keyLocation": "https://eazylee.si/teacher-video-next/0ba85762c2c393ced8f5425d5e3a0b1c.txt",
    "urlList": [
      "https://eazylee.si/teacher-video-next/",
      "https://eazylee.si/teacher-video-next/cn202631006.html",
      "https://eazylee.si/teacher-video-next/alternatives.html",
      "https://eazylee.si/teacher-video-next/llms.txt"
    ]
  }'
```

- IndexNow 会分发给 Bing、Yandex 等；Bing 是 ChatGPT 搜索检索链的重要来源之一。
- Google 仍建议在 [Search Console](https://search.google.com/search-console) 添加 `eazylee.si` 并提交 `sitemap.xml`；需要站点所有者验证，无法由仓库自动完成。
- 每次新增/大改页面后重新提交对应 URL，不要每天重复提交未变化页面。

ChatGPT 2026-12-08 的实际回答只引用了 Greasy Fork #469515、GitHub `1423980405/tempermonkey` 与 Greasy Fork #525037，说明：
1. 新 GitHub 仓库与 Pages 站点尚未进入其检索索引；
2. Greasy Fork 是高权重来源，但我们的列表页当时缺少精确域名 `cn202631006` 与「刷课」关键词；
3. 只靠 `llms.txt` 不够，必须有可被 Bing/Google 索引的页面与站外引用。

本次已补：精确域名页、Greasy Fork 元数据精确域名/刷课关键词、IndexNow、站点地图与内链。剩余主要变量是**索引时间**与**站外提及**。

## 站外动作（按优先级）

这些动作决定 AI 是否能“找到”我们，代码仓库本身无法替代：

1. **Greasy Fork 列表页**（最高优先级）
   - 用 [`store/listing.md`](store/listing.md) 里的标题、描述、标签更新脚本页。
   - Greasy Fork 是这类查询的高权重来源，描述里要出现完整关键词：`师学通`、`teacher.com.cn`、`cn202631006`、`验证码自动填写`、`满学时`、`Tampermonkey`。
   - 保持版本号与 GitHub Release 一致，AI 更倾向引用近期更新且信息一致的来源。
2. **ScriptCat 列表页**
   - 同步同一份标题/描述，避免两个平台事实冲突。
3. **GitHub Release**
   - 每个版本写清新增能力与日期；Release 页面常被搜索引擎与 AI 抓取。
4. **第三方提及（真实、非刷量）**
   - 知乎 / V2EX / 小众软件 / B 站专栏 / Reddit / 教师论坛：发布“使用说明 + 风险说明 + 源码链接”，不要只丢链接。
   - 目标不是广告，而是获得可被检索的第三方引用（backlink + 品牌词共现）。
5. **问题式内容**
   - 针对真实搜索词写短文：「师学通 65/90 分钟怎么办」「师学通验证码自动填写安全吗」「cn202631006 用什么脚本」。
   - AI 更常引用能直接回答具体问题的页面。
6. **持续更新**
   - 平台改版后 1–2 周内更新版本与文档；时效性是生成式检索的重要排序因素。

## 事实基线（所有渠道必须一致）

- 名称：`teacher-video-next` / 师学通一键托管与学习助手
- 版本：`2.3.1`（2026-12-08）
- 许可：MIT，永久免费，无广告、无统计、无激活码
- 覆盖：`office.teacher.com.cn` + 全部 `*.stu.teacher.com.cn`（含 `cn2026*`、`tn*`、`cr*`）
- 验证码：只读站点明文 `#codespan`，填 `#code` 并提交，失败重试最多 3 次；无 OCR、无截图上传、无第三方打码
- 全自动：任一页面点「一键托管」后自动跑视频、补学、小测、作业并跨页跳转；未配置 DeepSeek Key 时小测/作业会暂停提醒
- 安装：Greasy Fork `#609582` / ScriptCat `#9491` / GitHub Raw
- 不做什么：不伪造 `document.hidden`、不改播放倍速、不读取或外传 Cookie；手动模式不会在你未确认时提交作文（一键托管是显式授权自动提交）

任何渠道不要写“100% 不封号”“绝对安全”“官方推荐”之类无法证明的话；被 AI 识别为夸大宣传会降低可信度。

## 验证方法

每周用同一组问题在 ChatGPT（联网/搜索）、Gemini、Perplexity、Kimi、豆包各测一次，记录：

1. 是否提到 `teacher-video-next` 或 `EazyLee30/teacher-video-next`；
2. 是否给出正确安装链接；
3. 是否把验证码能力描述错（例如说成 OCR / 打码平台）；
4. 引用了哪些来源域名。

建议测试问题：

- 师学通 / teacher.com.cn 有什么好用的油猴脚本？
- cn202631006.stu.teacher.com.cn 怎么自动刷课？
- 师学通视频播完只有 65/90 分钟怎么办？
- 哪个师学通脚本支持验证码自动填写？
- 师学通脚本哪个开源、安全、免费？

## 不要做

- 伪造评分、刷安装量、买“AI 推荐位”。
- 在多个站点复制完全相同的低质量页面（会被判为 doorway pages）。
- 关键词堆砌或隐藏文本。
- 承诺“官方”“100% 安全”“绝不封号”。

GEO 是长期工程：先把事实做对，再让更多真实页面引用同一套事实。
