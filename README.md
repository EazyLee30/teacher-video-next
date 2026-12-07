<p align="center">
  <img src="assets/banner.svg" alt="Teacher Video Next — Auto-next playback, multi-module progression, and DeepSeek study assistant for teacher.com.cn">
</p>

<h1 align="center">Teacher.com.cn Auto-Next &amp; DeepSeek Study Assistant</h1>

<p align="center">Project → Module → Video → Quiz → Essay. Safe captcha alerts. Bring your own DeepSeek API.</p>

<p align="center">
  <a href="#quickstart">Quickstart</a> ·
  <a href="https://raw.githubusercontent.com/EazyLee30/teacher-video-next/main/teacher-video-next.user.js">Install Userscript</a> ·
  <a href="#what-it-does">Features</a> ·
  <a href="#how-it-works">Workflow</a> ·
  <a href="#deepseek-setup">DeepSeek API</a> ·
  <a href="#visibility-tip">Visibility Tip</a>
</p>

<p align="center">
  <a href="https://github.com/EazyLee30/teacher-video-next/actions/workflows/ci.yml"><img src="https://github.com/EazyLee30/teacher-video-next/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI on main"></a>
  <a href="https://github.com/EazyLee30/teacher-video-next/releases/latest"><img src="https://img.shields.io/github/v/release/EazyLee30/teacher-video-next?style=flat-square&amp;label=Release" alt="Latest release"></a>
  <a href="https://raw.githubusercontent.com/EazyLee30/teacher-video-next/main/teacher-video-next.user.js"><img src="https://img.shields.io/badge/Install-Tampermonkey-1e40af?style=flat-square&amp;logo=tampermonkey&amp;logoColor=white" alt="Install in Tampermonkey"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-2d7564?style=flat-square" alt="MIT license"></a>
  <img src="https://img.shields.io/badge/AI-DeepSeek%20BYOK-0ea5e9?style=flat-square" alt="DeepSeek BYOK">
</p>

<p align="center"><strong>English</strong> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.zh-TW.md">繁體中文</a></p>

**Teacher Video Next** (`教师网课程连播与学习助手`) is a userscript for `teacher.com.cn` that orchestrates sequential playback across **My Office → Study Plans (Modules) → Course Videos → Multiple-Choice Quizzes → Essay Assignments**. It alerts you whenever manual verification is required (resuming only after the platform confirms verification succeeded), and lets you configure your own **DeepSeek API Key** inside an in-page popup for multiple-choice quizzes and optional essay drafting.

## Quickstart

1. Install a userscript manager such as [Tampermonkey](https://www.tampermonkey.net/), [Violentmonkey](https://violentmonkey.github.io/), or [ScriptCat](https://docs.scriptcat.org/).
2. Click the one-click install link:

   **[Install `teacher-video-next.user.js` (v2.0.1)](https://raw.githubusercontent.com/EazyLee30/teacher-video-next/main/teacher-video-next.user.js)**

3. Click **⚙ DeepSeek** in the bottom-right control bar to enter your own DeepSeek API Key and test connectivity.
4. Start from whichever level you prefer:
   - **My Office (`我的办公室`)**: Click **开始全项目刷课** (or **选择模块**) to run through every active project module in order.
   - **Study Plan (`学习计划`)**: Click **刷完本模块** to progress through all unfinished courses and activities in the current module.
   - **Course Video (`课程视频页`)**: Click **开启连播** to advance chapters inside the current course.

<details>
<summary>Manual installation from source</summary>

1. Open [`teacher-video-next.user.js`](teacher-video-next.user.js) and copy all contents.
2. In Tampermonkey, click **Create a new script…**, paste the source, and save (`Cmd+S` / `Ctrl+S`).

</details>

## What it does

| Layer | Route | Capability |
| --- | --- | --- |
| 1. My Office | `office.teacher.com.cn/.../myOffice/index.html*` | Detects all active project modules (`#project-shixuetong-list .button-item`), supports selecting specific modules or running all sequentially in a single tab without cross-`userId` cookie conflicts. |
| 2. Study Plan | `*.stu.teacher.com.cn/studyPlan/intoStudentStudy*` | Scans unfinished required/elective courses (`未学习` / `学习中`), automatically skips `已完成` items, and transitions to `研修作业` after video courses finish. |
| 3. Course Video | `*.stu.teacher.com.cn/course/intoSelectCourseVideo*` | Confirms natural completion modals, respects `isVedioAutoPlay`, alerts on `#codepop1`/`#codepop2`/`#codepop3` captchas (amber panel + tab title `⚠` + desktop Notification + chime), resumes only after site-confirmed verification, and opens unfinished `课堂小测` (`type_6`) before returning to the module plan. |
| 4. Quizzes | `*.stu.teacher.com.cn/courseTest/intoCourseTest*` | Parses single-choice (`radio`) and multi-choice (`checkbox`) questions, calls your configured DeepSeek API to fill answers, and supports either manual review or automatic submit & return. |
| 5. Essay Assignments | `*.stu.teacher.com.cn/activity/intoActivity*` | Opens an interactive choice popup on `#addJob` essay forms: generate an editable draft with DeepSeek, switch to the clean manual paste tab, save draft, submit explicitly, or skip to continue the queue. Never submits essays behind your back. |

## How it works

```mermaid
flowchart LR
    Office["1. My Office<br/>Projects &amp; Modules"] --> Plan["2. Study Plan<br/>Unfinished Courses"]
    Plan --> Video["3. Course Video<br/>Auto-Next + Captcha Alert"]
    Video --> Quiz["4. Course Quiz<br/>DeepSeek Multiple-Choice"]
    Quiz --> Plan
    Plan -->|All videos done| Essay["5. Essay Activity<br/>DeepSeek Draft or Manual Paste"]
    Essay --> Office
```

## DeepSeek setup

Click **⚙ DeepSeek** on any matched page to open the Shadow DOM settings popup:

- **API Key**: Stored locally in Tampermonkey (`GM_setValue`), masked by default, with a direct link to [DeepSeek API Keys](https://platform.deepseek.com/api_keys).
- **API Base URL**: Defaults to `https://api.deepseek.com` (calling `/chat/completions`; also compatible with custom OpenAI-format relays).
- **Model**: Defaults to `deepseek-flash` (DeepSeek-V4.1-Flash-1017), with presets for `deepseek-v4-pro`, `deepseek-chat`, and `deepseek-reasoner`, plus optional `thinking` + `reasoning_effort` (`low` / `medium` / `high`) controls.
- **Connectivity check**: Built-in **测试连通性** button validates your key before running quizzes or essays.
- **Submission control**: Choose whether multiple-choice quizzes auto-submit after filling or pause for your review. Essay assignments always prompt you to pick DeepSeek generation vs. manual paste.

## Boundaries & non-goals

- **No captcha bypass**: Never reads `#codespan`, fills `#code`, or bypasses verification dialogs. Always waits for human verification and stops safely if a verification modal is closed unconfirmed.
- **No visibility spoofing**: Never spoofs `document.hidden`, intercepts `visibilitychange`, or tampers with study timers or playback speed restrictions.
- **No client-side answer scraping**: Quiz answers come from your configured DeepSeek API, not from tampering with platform scripts.

## Visibility tip

The site checks `document.hidden` (`visibilitychange`) and pauses timing when the tab is hidden, but does **not** pause on window blur:

- Drag the learning tab into its **own standalone browser window** (resized to a corner or split screen, kept visible and unminimized).
- Right-click the tab and choose **Mute site** for silent playback.
- Because the script navigates sequentially in the same tab across modules, different `userId` study circles never collide.

## Verification

Verified with automated Playwright Chromium end-to-end tests covering:
- Full 3-tier queue transitions (`myOffice` → `intoStudentStudy` → `intoSelectCourseVideo`)
- Settings popup validation + DeepSeek API connectivity check + single/multi-choice quiz filling (manual review & auto-submit modes)
- Essay assignment choice popup (DeepSeek draft generation into Layui `layedit` iframe + manual paste + draft save without silent submission)
- All video/captcha regression cases (`modal`, `native`, `blocked`, `manual`, `toggle`, `plain`, `#codepop2` fail→pass with `#codepop4`, unconfirmed close guards, `#codepop1`)

## License

[MIT](LICENSE) © 2026 [EazyLee30](https://github.com/EazyLee30)
