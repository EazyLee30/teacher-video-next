<p align="center">
  <img src="assets/banner.svg" alt="Teacher Video Next — 教师网全模块连播与 DeepSeek 学习助手">
</p>

<h1 align="center">教师网课程连播与学习助手</h1>

<p align="center">项目 → 模块 → 视频 → 选择题 → 小作文 · 验证码提醒 · 自填 DeepSeek API</p>

<p align="center">
  <a href="#快速开始">快速开始</a> ·
  <a href="https://raw.githubusercontent.com/EazyLee30/teacher-video-next/main/teacher-video-next.user.js">一键安装</a> ·
  <a href="#核心功能">核心功能</a> ·
  <a href="#工作流程">工作流程</a> ·
  <a href="#deepseek-api-配置">DeepSeek 配置</a> ·
  <a href="#防停计使用建议">防停计建议</a>
</p>

<p align="center">
  <a href="https://github.com/EazyLee30/teacher-video-next/actions/workflows/ci.yml"><img src="https://github.com/EazyLee30/teacher-video-next/actions/workflows/ci.yml/badge.svg?branch=main" alt="main 分支 CI"></a>
  <a href="https://github.com/EazyLee30/teacher-video-next/releases/latest"><img src="https://img.shields.io/github/v/release/EazyLee30/teacher-video-next?style=flat-square&amp;label=Release" alt="最新版本"></a>
  <a href="https://raw.githubusercontent.com/EazyLee30/teacher-video-next/main/teacher-video-next.user.js"><img src="https://img.shields.io/badge/Install-Tampermonkey-1e40af?style=flat-square&amp;logo=tampermonkey&amp;logoColor=white" alt="安装到 Tampermonkey"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-2d7564?style=flat-square" alt="MIT 许可证"></a>
  <img src="https://img.shields.io/badge/AI-DeepSeek%20BYOK-0ea5e9?style=flat-square" alt="DeepSeek BYOK">
</p>

<p align="center"><a href="README.md">English</a> · <strong>简体中文</strong> · <a href="README.zh-TW.md">繁體中文</a></p>

**教师网课程连播与学习助手**（`teacher-video-next`）是一个面向全国中小学教师继续教育网（`teacher.com.cn`）的油猴用户脚本，打通 **我的办公室 → 学习计划模块 → 课程视频 → 随堂小测选择题 → 研修小作文作业** 全流程。脚本遇到验证码时第一时间提醒人工处理，仅在站点确认通过后自动续播；同时提供弹窗配置你自己的 **DeepSeek API**，用于辅助作答选择题与可选生成小作文草稿。

## 快速开始

1. 在浏览器安装用户脚本管理器：[Tampermonkey（篡改猴）](https://www.tampermonkey.net/)、[Violentmonkey](https://violentmonkey.github.io/) 或 [ScriptCat（脚本猫）](https://docs.scriptcat.org/)。
2. 点击下方链接一键安装：

   **[安装 `teacher-video-next.user.js`（v2.0.1）](https://raw.githubusercontent.com/EazyLee30/teacher-video-next/main/teacher-video-next.user.js)**

3. 在任意受支持页面右下角点击 **⚙ DeepSeek**，填入你自己的 DeepSeek API Key 并可一键测试连通性。
4. 按需从任意层级启动：
   - **我的办公室**：点击 **开始全项目刷课**（或点 **选择模块** 勾选要跑的模块），顺序刷完所有选中项目模块；
   - **学习计划（模块页）**：点击 **刷完本模块**，自动按顺序刷完本模块内所有未完成视频课与活动；
   - **课程视频页**：点击 **开启连播**，只连播当前课程内的全部视频章节。

<details>
<summary>手动复制安装</summary>

1. 打开 [`teacher-video-next.user.js`](teacher-video-next.user.js) 复制全部源码。
2. 在 Tampermonkey 中点击 **添加新脚本**，清空模板后粘贴并按 `Cmd+S` / `Ctrl+S` 保存。

</details>

## 核心功能

| 层级 | 适配页面 | 功能说明 |
| --- | --- | --- |
| 1. 我的办公室 | `office.teacher.com.cn/.../myOffice/index.html*` | 自动识别进行中的全部项目与学习圈模块（`#project-shixuetong-list .button-item`），支持勾选顺序执行；单标签页顺序进入，避免多 `userId` 串号。 |
| 2. 学习计划模块 | `*.stu.teacher.com.cn/studyPlan/intoStudentStudy*` | 自动识别模块内未完成的必修/选修视频课（跳过 `已完成`），全部视频课完成后自动跳转到「研修作业」，整模块完成后可自动返回办公室切下一模块。 |
| 3. 课程视频页 | `*.stu.teacher.com.cn/course/intoSelectCourseVideo*` | 监听真实 `ended` 事件并确认播完弹窗；兼容站点自带连播；遇到 `#codepop1` / `#codepop2` / `#codepop3` 验证码弹窗时通过橙色面板、标题 `⚠`、桌面通知和提示音提醒人工验证，仅在站点确认通过后自动续播；播完本课全部视频后可自动进入「课堂小测」。 |
| 4. 随堂小测选择题 | `*.stu.teacher.com.cn/courseTest/intoCourseTest*` | 自动提取单选（`radio`）与多选（`checkbox`）题干和选项，调用用户配置的 DeepSeek API 作答并勾选；支持「填好后人工核对」或「全答完自动提交并返回继续下一门课」。 |
| 5. 文本小作文作业 | `*.stu.teacher.com.cn/activity/intoActivity*` | 进入 `#addJob` 文本作业页自动弹出选择框，由你自由选择：**① 用 DeepSeek 生成可编辑草稿**、**② 切换到手动粘贴页自行粘贴/编辑并无损写入 Layui 富文本编辑器**、**③ 存草稿 / 手动提交**，或 **④ 跳过继续下一项**。绝不背着用户自动提交作文。 |

## 工作流程

```mermaid
flowchart LR
    Office["1. 我的办公室<br/>项目与模块队列"] --> Plan["2. 学习计划模块<br/>筛选未完成课程"]
    Plan --> Video["3. 课程视频页<br/>自动连播 + 验证码提醒"]
    Video --> Quiz["4. 随堂小测<br/>DeepSeek 选择题作答"]
    Quiz --> Plan
    Plan -->|视频课全部完成| Essay["5. 研修小作文<br/>可选 DeepSeek 生成或自己粘贴"]
    Essay --> Office
```

## DeepSeek API 配置

点击页面右下角 **⚙ DeepSeek** 打开内置设置弹窗：

- **API Key**：仅保存在你本机油猴扩展存储（`GM_setValue`）中，输入框默认掩码隐藏，面板内附带 [DeepSeek API Keys](https://platform.deepseek.com/api_keys) 直达入口。
- **API Base URL**：默认 `https://api.deepseek.com`（自动请求 `/chat/completions`，同时兼容 OpenAI 格式中转地址）。
- **模型选择**：默认 `deepseek-flash`（官方已升级为 DeepSeek-V4.1-Flash-1017），内置 `deepseek-v4-pro` 及兼容别名预设，并支持勾选开启思考模式（`thinking` + `reasoning_effort`：`low` / `medium` / `high`）。
- **连通性测试**：内置 **测试连通性** 按钮，配置完即可验证 Key 是否可用。
- **提交控制**：可自由勾选「选择题全部填答后自动提交」；文本小作文作业始终由你亲自确认后再存草稿或提交。

## 合规边界说明

- **不绕过验证码**：绝不读取 `#codespan`、不自动填 `#code`、不绕过人机校验；若验证码弹窗未确认通过就被关闭，会立即安全停播并告警。
- **不伪造页面状态**：绝不伪造 `document.hidden` 或拦截 `visibilitychange`，不篡改学时计时与倍速限制。
- **不读取前端暗藏答案**：选择题通过你自己的 DeepSeek API 正常分析题干作答。

## 防停计使用建议

站点前端只监测 `document.hidden`（页面切换或隐藏），**不监测窗口失焦（`blur`）**：
- 把正在跑课的标签页**拖成独立的 Chrome 窗口**，放到屏幕一角或分屏（保持可见、不最小化、不被其他窗口完全遮住）；
- 如需静音，右键该标签页选择 **静音网站**；
- 全流程都在这一个独立窗口里自动切换模块与课程，既不会弹出一堆新标签页，也不会影响你在主窗口正常办公。

## 测试验证

已通过 Playwright Chromium 端到端自动化回归测试，覆盖：
- 三级跨页队列流转（`我的办公室 → 学习计划模块 → 课程视频`）
- DeepSeek 设置弹窗校验、连通性测试、单选/多选题作答（手动核对与自动提交两种模式）
- 文本小作文选择弹窗（DeepSeek 生成写入 Layui `layedit` iframe + 切换手动粘贴存草稿 + 绝不静默提交）
- 全套视频与验证码回归场景（播完确认、原生连播礼让、`#codepop2` 校验失败→重试通过→清理 `#codepop4`→自动续播、未确认关闭停播保护等）

## 许可证

[MIT](LICENSE) © 2026 [EazyLee30](https://github.com/EazyLee30)
