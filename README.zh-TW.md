<p align="center">
  <img src="assets/banner.svg" alt="Teacher Video Next — 教師網全模組連播與 DeepSeek 學習助手">
</p>

<h1 align="center">教師網課程連播與學習助手</h1>

<p align="center">專案 → 模組 → 影片 → 選擇題 → 小作文 · 驗證碼提醒 · 自填 DeepSeek API</p>

<p align="center">
  <a href="#快速開始">快速開始</a> ·
  <a href="https://raw.githubusercontent.com/EazyLee30/teacher-video-next/main/teacher-video-next.user.js">一鍵安裝</a> ·
  <a href="#核心功能">核心功能</a> ·
  <a href="#運作流程">運作流程</a> ·
  <a href="#deepseek-api-設定">DeepSeek 設定</a> ·
  <a href="#防停計使用建議">防停計建議</a>
</p>

<p align="center">
  <a href="https://github.com/EazyLee30/teacher-video-next/actions/workflows/ci.yml"><img src="https://github.com/EazyLee30/teacher-video-next/actions/workflows/ci.yml/badge.svg?branch=main" alt="main 分支 CI"></a>
  <a href="https://github.com/EazyLee30/teacher-video-next/releases/latest"><img src="https://img.shields.io/github/v/release/EazyLee30/teacher-video-next?style=flat-square&amp;label=Release" alt="最新版本"></a>
  <a href="https://raw.githubusercontent.com/EazyLee30/teacher-video-next/main/teacher-video-next.user.js"><img src="https://img.shields.io/badge/Install-Tampermonkey-1e40af?style=flat-square&amp;logo=tampermonkey&amp;logoColor=white" alt="安裝到 Tampermonkey"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-2d7564?style=flat-square" alt="MIT 授權"></a>
  <img src="https://img.shields.io/badge/AI-DeepSeek%20BYOK-0ea5e9?style=flat-square" alt="DeepSeek BYOK">
</p>

<p align="center"><a href="README.md">English</a> · <a href="README.zh-CN.md">简体中文</a> · <strong>繁體中文</strong></p>

**教師網課程連播與學習助手**（`teacher-video-next`）是一個適用於 `teacher.com.cn` 的使用者腳本，串聯 **我的辦公室 → 學習計畫模組 → 課程影片 → 隨堂小測選擇題 → 研修小作文作業** 全流程。遇到驗證碼時第一時間提醒人工處理，僅於平台確認通過後自動續播；並支援在彈窗內填寫自己的 **DeepSeek API** 協助作答選擇題，以及讓你在文字作業時自由選擇用 DeepSeek 生成草稿或自行貼上。

## 快速開始

1. 在瀏覽器安裝使用者腳本管理器：[Tampermonkey](https://www.tampermonkey.net/)、[Violentmonkey](https://violentmonkey.github.io/) 或 [ScriptCat](https://docs.scriptcat.org/)。
2. 點擊下方連結一鍵安裝：

   **[安裝 `teacher-video-next.user.js`（v2.0.1）](https://raw.githubusercontent.com/EazyLee30/teacher-video-next/main/teacher-video-next.user.js)**

3. 點擊右下角 **⚙ DeepSeek** 填入你自己的 DeepSeek API Key 並測試連線。
4. 依需求從任一層級啟動：
   - **我的辦公室**：點擊 **开始全项目刷课**（或 **选择模块** 勾選目標模組），依序完成所有專案模組；
   - **學習計畫（模組頁）**：點擊 **刷完本模块**，自動依序完成該模組所有未完成課程與活動；
   - **課程影片頁**：點擊 **开启连播**，連播目前課程內的全部影片章節。

<details>
<summary>手動複製安裝</summary>

1. 開啟 [`teacher-video-next.user.js`](teacher-video-next.user.js) 複製全部原始碼。
2. 於 Tampermonkey 中選擇 **新增腳本**，貼上並按下 `Cmd+S` / `Ctrl+S` 儲存。

</details>

## 核心功能

| 層級 | 適用頁面 | 功能說明 |
| --- | --- | --- |
| 1. 我的辦公室 | `office.teacher.com.cn/.../myOffice/index.html*` | 自動偵測進行中的專案與學習圈模組（`#project-shixuetong-list .button-item`），支援勾選順序執行，單分頁依序切換避免多 `userId` 衝突。 |
| 2. 學習計畫模組 | `*.stu.teacher.com.cn/studyPlan/intoStudentStudy*` | 自動找出未完成的必修/選修影片課（自動略過 `已完成`），全部影片完成後前往「研修作業」，整模組完成後自動返回辦公室切換下一模組。 |
| 3. 課程影片頁 | `*.stu.teacher.com.cn/course/intoSelectCourseVideo*` | 監聽真實 `ended` 事件並確認播完彈窗；相容平台原生連播；遇到 `#codepop1` / `#codepop2` / `#codepop3` 驗證碼彈窗即以橘色面板、標題 `⚠`、桌面通知與提示音提醒人工驗證，僅於平台確認通過後自動續播；全部影片播畢可自動進入「課堂小測」。 |
| 4. 隨堂小測選擇題 | `*.stu.teacher.com.cn/courseTest/intoCourseTest*` | 解析單選（`radio`）與多選（`checkbox`）題目，呼叫使用者設定的 DeepSeek API 填答；可選人工核對後送出，或全答完自動送出並返回繼續下一門課。 |
| 5. 文字小作文作業 | `*.stu.teacher.com.cn/activity/intoActivity*` | 進入 `#addJob` 文字作業頁時自動開啟選擇彈窗，可自由選擇：**① DeepSeek 生成可編輯草稿**、**② 切換至手動貼上分頁寫入 Layui 富文本編輯器**、**③ 存草稿 / 手動送出**，或 **④ 跳過繼續下一項**。絕不未經確認自動送出作文。 |

## 運作流程

```mermaid
flowchart LR
    Office["1. 我的辦公室<br/>專案與模組佇列"] --> Plan["2. 學習計畫模組<br/>篩選未完成課程"]
    Plan --> Video["3. 課程影片頁<br/>自動連播 + 驗證碼提醒"]
    Video --> Quiz["4. 隨堂小測<br/>DeepSeek 選擇題作答"]
    Quiz --> Plan
    Plan -->|影片課全部完成| Essay["5. 研修小作文<br/>可選 DeepSeek 生成或自行貼上"]
    Essay --> Office
```

## DeepSeek API 設定

點擊右下角 **⚙ DeepSeek** 開啟內建設定彈窗：

- **API Key**：僅儲存於本機油猴擴充空間（`GM_setValue`），預設遮罩顯示，面板內附 [DeepSeek API Keys](https://platform.deepseek.com/api_keys) 直達連結。
- **API Base URL**：預設 `https://api.deepseek.com`（自動呼叫 `/chat/completions`，相容 OpenAI 格式中轉端點）。
- **模型名稱**：預設 `deepseek-flash`（DeepSeek-V4.1-Flash-1017），提供 `deepseek-v4-pro` 等預設項目，並支援選配思考模式（`thinking` + `reasoning_effort`：`low` / `medium` / `high`）。
- **連線測試**：內建 **测试连通性** 按鈕，設定完成即可驗證。

## 合規邊界說明

- **不繞過驗證碼**：絕不讀取 `#codespan`、不自動填入 `#code`、不繞過人機驗證；若驗證彈窗未確認通過即被關閉，立即安全停播並告警。
- **不偽造頁面狀態**：絕不偽造 `document.hidden` 或攔截 `visibilitychange`，亦不竄改計時或倍速限制。
- **不竊取前端答案**：選擇題完全交由你自設的 DeepSeek API 依據題幹作答。

## 防停計使用建議

網站僅監聽 `document.hidden`（分頁切換或隱藏），**未監聽視窗失焦（`blur`）**：
- 將看課分頁**拖出成獨立瀏覽器視窗**，縮放至螢幕角落或分割畫面（保持可見、不最小化、不被其他視窗完全覆蓋）；
- 若需靜音，對該分頁按右鍵選擇 **將網站設為靜音**；
- 全流程於同一獨立視窗依序切換，既不產生大量新分頁，也不干擾主視窗工作。

## 驗證狀況

已通過 Playwright Chromium 端到端自動化回歸測試，涵蓋三層跨頁佇列、DeepSeek 設定與選擇題作答、小作文選擇彈窗（生成與手動貼上）、以及全套影片與驗證碼回歸案例。

## 授權條款

[MIT](LICENSE) © 2026 [EazyLee30](https://github.com/EazyLee30)
