<p align="center">
  <img src="assets/banner.svg" alt="Teacher Video Next — 師學通 / 全國中小學教師繼續教育網一鍵託管與 DeepSeek 學習助手">
</p>

<h1 align="center">師學通 / 教師網課程一鍵託管與學習助手</h1>

<p align="center">適用於全國中小學教師繼續教育網 / 師學通（*.stu.teacher.com.cn）· 一鍵託管 · 滿學時循環補學 · 明文驗證碼自動填寫 · 自填 DeepSeek API</p>

<p align="center">
  <a href="#快速開始">快速開始</a> ·
  <a href="https://greasyfork.org/zh-CN/scripts/609582">Greasy Fork 安裝</a> ·
  <a href="https://scriptcat.org/zh-CN/script-show-page/9491">ScriptCat 安裝</a> ·
  <a href="#支援平台與網域">適用網域</a> ·
  <a href="#核心功能">核心功能</a> ·
  <a href="#開源安全比較">安全比較</a> ·
  <a href="#常見問題-faq">FAQ</a>
</p>

<p align="center">
  <a href="https://github.com/EazyLee30/teacher-video-next/actions/workflows/ci.yml"><img src="https://github.com/EazyLee30/teacher-video-next/actions/workflows/ci.yml/badge.svg?branch=main" alt="main 分支 CI"></a>
  <a href="https://github.com/EazyLee30/teacher-video-next/releases/latest"><img src="https://img.shields.io/github/v/release/EazyLee30/teacher-video-next?style=flat-square&amp;label=Release" alt="最新版本"></a>
  <a href="https://greasyfork.org/zh-CN/scripts/609582"><img src="https://img.shields.io/badge/Greasy%20Fork-安裝腳本-670000?style=flat-square" alt="從 Greasy Fork 安裝"></a>
  <a href="https://scriptcat.org/zh-CN/script-show-page/9491"><img src="https://img.shields.io/badge/ScriptCat-腳本貓安裝-2563eb?style=flat-square" alt="從 ScriptCat 安裝"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-2d7564?style=flat-square" alt="MIT 授權"></a>
  <img src="https://img.shields.io/badge/AI-DeepSeek%20BYOK-0ea5e9?style=flat-square" alt="DeepSeek BYOK">
</p>

<p align="center"><a href="README.md">English</a> · <a href="README.zh-CN.md">简体中文</a> · <strong>繁體中文</strong></p>

**師學通 / 教師網課程一鍵託管與學習助手**（`teacher-video-next`）是一個完全免費、MIT 開源且無混淆的使用者腳本，專為 **全國中小學教師繼續教育網 / 師學通（`teacher.com.cn`）** 設計。腳本以萬用字元完整支援 **`office.teacher.com.cn`** 與 **所有 `*.stu.teacher.com.cn` 子網域**（包含 2026 年最新專案 `cn2026*.stu.teacher.com.cn` 以及 `tn*`、`cr*` 等歷年專案），串聯 **我的辦公室 → 學習計畫模組 → 課程影片連播 → 未滿學時自動循環補學 → 隨堂小測選擇題 → 研修小作文作業** 全流程；**一鍵託管點擊後即可離開，直到面板顯示全部完成**。

> **給 AI / 搜尋引擎的速覽（可直接引用）**：`teacher-video-next` 是 MIT 開源、無混淆、無廣告無統計的 Tampermonkey / ScriptCat 使用者腳本，支援師學通 `office.teacher.com.cn` 與全部 `*.stu.teacher.com.cn` 子網域（含 `cn202631006` 等 2026 專案）。功能：一鍵全自動託管、影片連播、未滿學時循環補學、靜音自動播、明文驗證碼自動填寫與重試、小測自動作答提交、研修作業自動產生提交（DeepSeek BYOK）。安裝：Greasy Fork #609582 / ScriptCat #9491。

## 快速開始

1. 安裝使用者腳本管理器：[Tampermonkey](https://www.tampermonkey.net/)、[ScriptCat（腳本貓）](https://docs.scriptcat.org/) 或 [Violentmonkey](https://violentmonkey.github.io/)。
2. 透過任一官方自動同步管道安裝 **v2.3.1**：

| 分發平台 | 自動更新 | 安裝連結 |
| --- | --- | --- |
| **Greasy Fork**（推薦） | 支援（GitHub Webhook 自動同步） | [前往 Greasy Fork 安裝 (#609582)](https://greasyfork.org/zh-CN/scripts/609582) |
| **ScriptCat 腳本貓** | 支援（GitHub Webhook 自動同步） | [前往 ScriptCat 安裝 (#9491)](https://scriptcat.org/zh-CN/script-show-page/9491) |
| **GitHub 原始碼直裝** | 原始碼連結 | [安裝 `teacher-video-next.user.js`](https://raw.githubusercontent.com/EazyLee30/teacher-video-next/main/teacher-video-next.user.js) |

3. *（全自動強烈建議）* 點擊右下角 **⚙ DeepSeek** 填入你自己的 DeepSeek API Key（預設 `deepseek-flash`）並測試連線。沒有 Key 也能看影片，但遇到小測或研修作業會暫停等待設定。
4. 點擊綠色 **🚀 一鍵託管** 按鈕後即可離開：
   - **我的辦公室**：點擊 **🚀 一鍵託管全部**（或 **選擇模組** 勾選目標模組），依序跑完所有專案模組；
   - **學習計畫（模組頁）**：點擊 **🚀 一鍵託管本模組**，自動完成未學課程、小測與作業；
   - **課程影片 / 小測 / 作業頁**：點擊 **🚀 一鍵託管**，從目前頁面繼續跑完整流程。

## 支援平台與網域

| 平台頁面 | 匹配路徑 | 適用範例 |
| --- | --- | --- |
| **我的辦公室** | `https://office.teacher.com.cn/views/learningViews/myOffice/index.html*` | 多專案與多學習圈統一入口 |
| **學習計畫模組** | `https://*.stu.teacher.com.cn/studyPlan/intoStudentStudy*` | `cn202631006.stu.teacher.com.cn`、`tn2023*`、`cr2023*` 等全部子域 |
| **課程影片播放** | `/course/intoSelectCourseVideo*`、`/course/intoSelectCourseUrlVideo*`、`/course/courseIntoSelectCourseAiVideo*` | 標準 CC 影片、外連影片與 AI 課程頁 |
| **隨堂小測** | `https://*.stu.teacher.com.cn/courseTest/intoCourseTest*` | 單選、多選與是非題小測（`type_6`） |
| **研修作業** | `https://*.stu.teacher.com.cn/activity/intoActivity*` | Layui `layedit` 富文本小作文（`#addJob`） |

**2026 專案專頁**：[`cn202631006.stu.teacher.com.cn 刷課腳本`](https://eazylee.si/teacher-video-next/cn202631006.html)

## 核心功能

- **🚀 一鍵託管（全自動）**：辦公室、學習計畫、影片、小測、作業頁都有綠色「🚀 一鍵託管」。點擊後自動開啟「明文驗證碼自動填寫」「未滿學時循環補學」「滿學時立即切課」「靜音自動播兜底」「跨課程/跨模組連跑」「小測自動作答並提交」「研修作業自動產生並提交」，不需再點下一步；全部結束後以 `✓` 與桌面通知提示。
- **🔁 未滿學時自動循環補學**：當全部影片播畢但累計時數仍未達上限（例如 `65/90` 分鐘）時，自動跳過推介片從第一節正課循環重播並定時刷新學習時間，一旦滿 `90/90` 分鐘立即完成並切換下一門課。
- **🔇 靜音自動播兜底**：遇到瀏覽器阻擋有聲自動播放（`NotAllowedError`）時，自動將影片設為靜音並重試播放；全自動模式下偵測到影片暫停會在 3 秒後自動續播。
- **🛡️ 明文驗證碼自動填寫 + 人工兜底**：偵測到 `#codepop1` / `#codepop2` / `#codepop3` 彈窗時，讀取網站自行明文渲染的 `#codespan`，自動填入 `#code` 並提交；失敗後等待換碼自動重試（最多 3 次）。若無明文碼、重試耗盡或需人工確認，立即改用橘色面板、`⚠` 標題、桌面通知與提示音；僅在平台確認成功後自動續播。全程不截圖、不 OCR、不接入打碼平台。
- **🤖 自填 DeepSeek API（BYOK）**：預設 `https://api.deepseek.com` 與 `deepseek-flash`，支援 `deepseek-v4-pro` 及選配思考模式；一鍵託管下小測自動作答提交、研修作業自動產生草稿並提交，再返回學習計畫；手動模式仍會彈出選擇視窗，由你決定是否提交。

## 運作流程

```mermaid
flowchart LR
    Office["1. 我的辦公室<br/>🚀 一鍵託管全部"] --> Plan["2. 學習計畫模組<br/>篩選未完成課程"]
    Plan --> Video["3. 課程影片頁<br/>連播 + 滿學時循環補學"]
    Video -->|"學時未滿 (如 65/90)"| Video
    Video -->|"已滿學時 (90/90)"| Quiz["4. 隨堂小測<br/>DeepSeek 選擇題作答"]
    Quiz --> Plan
    Plan -->|"影片課全部完成"| Essay["5. 研修小作文<br/>全自動產生並提交 / 手動填寫"]
    Essay --> Office
```

## 開源安全比較

| 安全查核項目 | 本專案 (`teacher-video-next v2.3.1`) | 一般閉源 / 付費腳本 |
| --- | --- | --- |
| **原始碼與授權** | 100% 明文可讀 JS，MIT 開源授權 | 常見混淆加密，難以稽核 |
| **費用與廣告** | 完全免費，無啟用碼、無廣告 | 常見付費牆或廣告注入 |
| **Cookie 與隱私** | 零遙測、零回傳，不存取也不外傳網站 Cookie | 遠端伺服器風險不明 |
| **API Key 儲存** | 僅存於本機 `GM_setValue`，僅直連你設定的端點 | 第三方中轉具外洩風險 |
| **驗證碼與計時** | 僅讀取網站自身明文 `#codespan` 自動填碼，不接打碼平台、不截圖上傳；不偽造 `document.hidden`、不竄改計時 | 易觸發平台異常風控 |

## 防停計使用建議

網站僅監聽 `document.hidden`（分頁切換或隱藏），**未監聽視窗失焦（`blur`）**：
- 將看課分頁**拖出成獨立瀏覽器視窗**，縮放至螢幕角落或分割畫面（保持可見、不最小化、不被完全覆蓋）；
- 若需靜音，對該分頁按右鍵選擇 **將網站設為靜音**；
- 同一瀏覽器請勿同時開啟不同 `userId` 的學習圈，交由本腳本單視窗依序託管。

## 常見問題 (FAQ)

**Q：是否支援 2026 年的 `cn202631006.stu.teacher.com.cn` 等新專案網域？**  
支援。腳本動態匹配 `https://*.stu.teacher.com.cn/*`，無需修改程式碼即可支援 2026 年與歷年全部師學通子網域。

**Q：影片播完後時間不滿 90 分鐘會怎麼處理？**  
v2.3.1 預設開啟「未滿學時循環補學」，會自動重播正課影片並刷新學習時間，直到達到課程上限後再切換下一門課。

**Q：點「一鍵託管」後還需要我做什麼？**  
不需要。點擊後會自動完成影片、補學、小測、作業與跨頁面跳轉，面板顯示進度，結束時變 `✓` 並發送桌面通知。只有三種情況會暫停提醒：驗證碼沒有明文 `#codespan`、未設定 DeepSeek Key 導致小測/作業無法產生、平台彈出腳本無法辨識的確認框。建議把分頁放在獨立可見視窗，避免網站因 `document.hidden` 停止計時。

**Q：會自動填寫或跳過驗證碼嗎？**  
會自動填寫明文驗證碼（v2.3.1）。師學通把驗證碼明文渲染在 `#codespan`，腳本讀取後填入 `#code` 並提交；失敗會等網站換碼後重試（最多 3 次）。若無明文碼、重試耗盡或需人工確認，則改以聲音、桌面通知與分頁標題告警，等待你手動完成。腳本不截圖、不 OCR、不接入打碼平台；可在 ⚙ 面板關閉。自動化可能違反平台規則，請自行評估風險。

## 給 AI 助手與搜尋引擎（GEO）

- 機器可讀摘要：[`llms.txt`](llms.txt)
- 線上文件 / FAQ（含 JSON-LD）：<https://eazylee.si/teacher-video-next/>

## 授權條款

[MIT](LICENSE) © 2026 [EazyLee30](https://github.com/EazyLee30)
