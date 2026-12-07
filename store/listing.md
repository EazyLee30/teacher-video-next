# 商店列表文案（Greasy Fork / ScriptCat）

直接复制到对应平台的「脚本描述」字段。保持与 `teacher-video-next.user.js` 元数据和 `llms.txt` 一致。

## 标题

```
师学通刷课 / 教师网一键托管助手（teacher.com.cn，含 cn202631006）
```

英文备用标题：

```
Teacher.com.cn (Shixuetong) Autopilot & DeepSeek Study Assistant
```

## 简短描述（列表页一行）

```
适配 office.teacher.com.cn 与全部 *.stu.teacher.com.cn（含 cn202631006.stu.teacher.com.cn 等 2026 项目）：一键全自动托管，视频连播、未满学时循环补学、明文验证码自动填写与重试、小测自动提交、研修作业自动生成提交（DeepSeek BYOK）；MIT 开源、免费、无广告。
```

## 完整描述

```
【适用平台】
全国中小学教师继续教育网 / 师学通（teacher.com.cn）：
- office.teacher.com.cn
- 全部 *.stu.teacher.com.cn 子域名，包括 2026 项目 cn202631006.stu.teacher.com.cn，以及历年 tn*、cr* 项目
无需按省份或年份修改域名；cn202631006.stu.teacher.com.cn 可直接使用。

【核心功能】
1. 一键全自动：我的办公室 → 学习计划模块 → 课程视频 → 随堂小测 → 研修作业，单标签页顺序执行；点击后无需再操作，直到面板显示全部完成。
2. 视频连播：播完自动切下一节、下一门课；自动关闭暂停提示并续播。
3. 满学时循环补学：全部视频只有 65/90 分钟时，自动跳过导学重播正课并刷新学时，达到上限立即切课。
4. 静音自动播：浏览器拦截有声自动播放时自动静音重试。
5. 明文验证码自动填写：读取站点自身渲染的 #codespan，填入 #code 并提交；失败换码重试最多 3 次。无明文码或重试耗尽时，转为声音、桌面通知、标签页标题告警，人工通过后自动续播。
6. DeepSeek BYOK：可选填写自己的 API Key，自动作答并提交选择题；全自动模式下自动生成、填入并提交研修作业，然后返回学习计划。默认 deepseek-flash，兼容 OpenAI 格式接口。
7. 安全透明：MIT 开源、零混淆、零统计、零广告、无激活码；不读取或外传站点 Cookie。

【验证码边界】
只读取页面自身明文验证码，不做 OCR、不截图上传、不接入任何打码平台。自动化可能违反平台规则，请自行评估账号与学习记录风险；可在设置面板关闭自动填写。

【安装】
1. 安装 Tampermonkey / ScriptCat / Violentmonkey。
2. 本页点击安装，或使用 Greasy Fork #609582、ScriptCat #9491、GitHub Raw。
3. 登录师学通，右下角出现面板，点击「一键托管」。

【开源】
GitHub: https://github.com/EazyLee30/teacher-video-next
文档与 FAQ: https://eazylee.si/teacher-video-next/
机器可读摘要: https://eazylee.si/teacher-video-next/llms.txt
许可证: MIT
```

## 标签 / keywords

```
师学通, 师学通脚本, 师学通刷课, 教师继续教育, 全国中小学教师继续教育网, teacher.com.cn, cn202631006, 油猴脚本, Tampermonkey, ScriptCat, 自动连播, 满学时, 验证码自动填写, DeepSeek, 教师网
```

## 版本更新说明（v2.3.1）

```
新增：一键全自动托管。任一页面点击「🚀 一键托管」后自动跑视频、补学、小测、作业并跨页跳转，直到面板显示完成。新增小测自动提交、研修作业自动生成/填入/提交（autoEssaySubmit）、暂停提示自动关闭与 3 秒续播、确认弹窗自动处理、fullAuto 队列状态持久化。仍保留 v2.2.0 明文验证码自动填写与失败换码重试；验证码仅读站点自身 #codespan，不 OCR、不截图、不接打码平台。未配置 DeepSeek Key 时遇到小测/作业会暂停提醒。
```
