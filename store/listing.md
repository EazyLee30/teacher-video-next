# 商店列表文案（Greasy Fork / ScriptCat）

直接复制到对应平台的「脚本描述」字段。保持与 `teacher-video-next.user.js` 元数据和 `llms.txt` 一致。

## 标题

```
师学通 / 教师网课程一键托管与学习助手（teacher.com.cn，含 cn2026 项目）
```

英文备用标题：

```
Teacher.com.cn (Shixuetong) Autopilot & DeepSeek Study Assistant
```

## 简短描述（列表页一行）

```
适配 office.teacher.com.cn 与全部 *.stu.teacher.com.cn：一键托管、视频连播、未满学时循环补学、明文验证码自动填写与重试、DeepSeek 小测/作文辅助；MIT 开源、免费、无广告。
```

## 完整描述

```
【适用平台】
全国中小学教师继续教育网 / 师学通（teacher.com.cn）：
- office.teacher.com.cn
- 全部 *.stu.teacher.com.cn 子域名，包括 2026 项目 cn202631006.stu.teacher.com.cn，以及历年 tn*、cr* 项目
无需按省份或年份修改域名。

【核心功能】
1. 一键托管：我的办公室 → 学习计划模块 → 课程视频 → 随堂小测 → 研修作业，单标签页顺序执行。
2. 视频连播：播完自动切下一节、下一门课。
3. 满学时循环补学：全部视频只有 65/90 分钟时，自动跳过导学重播正课并刷新学时，达到上限立即切课。
4. 静音自动播：浏览器拦截有声自动播放时自动静音重试。
5. 明文验证码自动填写：读取站点自身渲染的 #codespan，填入 #code 并提交；失败换码重试最多 3 次。无明文码或重试耗尽时，转为声音、桌面通知、标签页标题告警，人工通过后自动续播。
6. DeepSeek BYOK：可选填写自己的 API Key，回答选择题、生成可编辑作文草稿；默认 deepseek-flash，兼容 OpenAI 格式接口。
7. 安全透明：MIT 开源、零混淆、零统计、零广告、无激活码；不读取或外传站点 Cookie。

【验证码边界】
只读取页面自身明文验证码，不做 OCR、不截图上传、不接入任何打码平台。自动化可能违反平台规则，请自行评估账号与学习记录风险；可在设置面板关闭自动填写。

【安装】
1. 安装 Tampermonkey / ScriptCat / Violentmonkey。
2. 本页点击安装，或使用 Greasy Fork #609582、ScriptCat #9491、GitHub Raw。
3. 登录师学通，右下角出现面板，点击「一键托管」。

【开源】
GitHub: https://github.com/EazyLee30/teacher-video-next
文档与 FAQ: https://eazylee30.github.io/teacher-video-next/
机器可读摘要: https://eazylee30.github.io/teacher-video-next/llms.txt
许可证: MIT
```

## 标签 / keywords

```
师学通, 师学通脚本, 师学通刷课, 教师继续教育, 全国中小学教师继续教育网, teacher.com.cn, cn202631006, 油猴脚本, Tampermonkey, ScriptCat, 自动连播, 满学时, 验证码自动填写, DeepSeek, 教师网
```

## 版本更新说明（v2.2.0）

```
新增：明文验证码自动填写、提交与失败换码重试（最多 3 次）；无明文码/重试耗尽时转声音+桌面通知+标题告警。新增 autoCaptcha 开关（默认开启）与小测/作业页全局兜底。验证码仅读站点自身 #codespan，不 OCR、不截图、不接打码平台。
```
