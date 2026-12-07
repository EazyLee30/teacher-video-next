<p align="center">
  <img src="assets/banner.svg" alt="Teacher Video Next — 師學通 / 全國中小學教師繼續教育網一鍵託管與 DeepSeek 學習助手">
</p>

<h1 align="center">師學通 / 教師網課程一鍵託管與學習助手</h1>

<p align="center">適用於全國中小學教師繼續教育網 / 師學通（*.stu.teacher.com.cn）· 一鍵託管 · 滿學時循環補學 · 驗證碼提醒 · 自填 DeepSeek API</p>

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

**師學通 / 教師網課程一鍵託管與學習助手**（`teacher-video-next`）是一個完全免費、MIT 開源且無混淆的使用者腳本，專為 **全國中小學教師繼續教育網 / 師學通（`teacher.com.cn`）** 設計。腳本以萬用字元完整支援 **`office.teacher.com.cn`** 與 **所有 `*.stu.teacher.com.cn` 子網域**（包含 2026 年最新專案 `cn2026*.stu.teacher.com.cn` 以及 `tn*`、`cr*` 等歷年專案），串聯 **我的辦公室 → 學習計畫模組 → 課程影片連播 → 未滿學時自動循環補學 → 隨堂小測選擇題 → 研修小作文作業** 全流程。

## 快速開始

1. 安裝使用者腳本管理器：[Tampermonkey](https://www.tampermonkey.net/)、[ScriptCat（腳本貓）](https://docs.scriptcat.org/) 或 [Violentmonkey](https://violentmonkey.github.io/)。
2. 透過任一官方自動同步管道安裝 **v2.1.0**：

| 分發平台 | 自動更新 | 安裝連結 |
| --- | --- | --- |
| **Greasy Fork**（推薦） | 支援（GitHub Webhook 自動同步） | [前往 Greasy Fork 安裝 (#609582)](https://greasyfork.org/zh-CN/scripts/609582) |
| **ScriptCat 腳本貓** | 支援（GitHub Webhook 自動同步） | [前往 ScriptCat 安裝 (#9491)](https://scriptcat.org/zh-CN/script-show-page/9491) |
| **GitHub 原始碼直裝** | 原始碼連結 | [安裝 `teacher-video-next.user.js`](https://raw.githubusercontent.com/EazyLee30/teacher-video-next/main/teacher-video-next.user.js) |

3. *（選用）* 點擊右下角 **⚙ DeepSeek** 填入你自己的 DeepSeek API Key（預設 `deepseek-flash`）並測試連線。
4. 點擊綠色 **一鍵託管** 按鈕即可自動執行：
   - **我的辦公室**：點擊 **🚀 一鍵託管全部**（或 **選擇模組** 勾選目標模組），依序跑完所有專案模組；
   - **學習計畫（模組頁）**：點擊 **🚀 一鍵託管本模組**，自動依序完成未學課程、小測與作業；
   - **課程影片頁**：點擊 **🚀 一鍵託管** 開啟未滿學時循環補學與自動切課，或點 **開啟連播** 僅連播目前課程。

## 支援平台與網域

| 平台頁面 | 匹配路徑 | 適用範例 |
| --- | --- | --- |
| **我的辦公室** | `https://office.teacher.com.cn/views/learningViews/myOffice/index.html*` | 多專案與多學習圈統一入口 |
| **學習計畫模組** | `https://*.stu.teacher.com.cn/studyPlan/intoStudentStudy*` | `cn202631006.stu.teacher.com.cn`、`tn2023*`、`cr2023*` 等全部子域 |
| **課程影片播放** | `/course/intoSelectCourseVideo*`、`/course/intoSelectCourseUrlVideo*`、`/course/courseIntoSelectCourseAiVideo*` | 標準 CC 影片、外連影片與 AI 課程頁 |
| **隨堂小測** | `https://*.stu.teacher.com.cn/courseTest/intoCourseTest*` | 單選、多選與是非題小測（`type_6`） |
| **研修作業** | `https://*.stu.teacher.com.cn/activity/intoActivity*` | Layui `layedit` 富文本小作文（`#addJob`） |

## 核心功能

- **🚀 一鍵託管模式（v2.1.0 新增）**：跨辦公室、學習計畫與課程影片頁一鍵啟動，自動開啟「未滿學時循環補學」「滿學時立即切課」「靜音自動播兜底」「自動切換課程」與「DeepSeek 選擇題輔助」。
- **🔁 未滿學時自動循環補學**：當全部影片播畢但累計時數仍未達上限（例如 `65/90` 分鐘）時，自動跳過推介片從第一節正課循環重播並定時刷新學習時間，一旦滿 `90/90` 分鐘立即完成並切換下一門課。
- **🔇 靜音自動播兜底**：遇到瀏覽器阻擋有聲自動播放（`NotAllowedError`）時，自動將影片設為靜音並重試播放。
- **🛡️ 驗證碼安全告警與確認後續播**：遇到 `#codepop1` / `#codepop2` / `#codepop3` 驗證彈窗時即刻以橘色面板、分頁標題 `⚠`、桌面通知與提示音告警，僅於平台確認通過後自動續播，絕不繞過驗證碼。
- **🤖 自填 DeepSeek API（BYOK）**：預設 `https://api.deepseek.com` 與 `deepseek-flash`，支援 `deepseek-v4-pro` 及選配思考模式；小測可選人工核對或自動送出；小作文永遠彈出選擇視窗（DeepSeek 生成草稿或手動貼上），絕不私自送出。

## 運作流程

```mermaid
flowchart LR
    Office["1. 我的辦公室<br/>🚀 一鍵託管全部"] --> Plan["2. 學習計畫模組<br/>篩選未完成課程"]
    Plan --> Video["3. 課程影片頁<br/>連播 + 滿學時循環補學"]
    Video -->|"學時未滿 (如 65/90)"| Video
    Video -->|"已滿學時 (90/90)"| Quiz["4. 隨堂小測<br/>DeepSeek 選擇題作答"]
    Quiz --> Plan
    Plan -->|"影片課全部完成"| Essay["5. 研修小作文<br/>DeepSeek 生成或手動貼上"]
    Essay --> Office
```

## 開源安全比較

| 安全查核項目 | 本專案 (`teacher-video-next v2.1.0`) | 一般閉源 / 付費腳本 |
| --- | --- | --- |
| **原始碼與授權** | 100% 明文可讀 JS，MIT 開源授權 | 常見混淆加密，難以稽核 |
| **費用與廣告** | 完全免費，無啟用碼、無廣告 | 常見付費牆或廣告注入 |
| **Cookie 與隱私** | 零遙測、零回傳，不存取也不外傳網站 Cookie | 遠端伺服器風險不明 |
| **API Key 儲存** | 僅存於本機 `GM_setValue`，僅直連你設定的端點 | 第三方中轉具外洩風險 |
| **合規邊界** | 絕不破解驗證碼，絕不偽造 `document.hidden` 或竄改計時 | 易觸發平台異常風控 |

## 防停計使用建議

網站僅監聽 `document.hidden`（分頁切換或隱藏），**未監聽視窗失焦（`blur`）**：
- 將看課分頁**拖出成獨立瀏覽器視窗**，縮放至螢幕角落或分割畫面（保持可見、不最小化、不被完全覆蓋）；
- 若需靜音，對該分頁按右鍵選擇 **將網站設為靜音**；
- 同一瀏覽器請勿同時開啟不同 `userId` 的學習圈，交由本腳本單視窗依序託管。

## 常見問題 (FAQ)

**Q：是否支援 2026 年的 `cn202631006.stu.teacher.com.cn` 等新專案網域？**  
支援。腳本動態匹配 `https://*.stu.teacher.com.cn/*`，無需修改程式碼即可支援 2026 年與歷年全部師學通子網域。

**Q：影片播完後時間不滿 90 分鐘會怎麼處理？**  
v2.1.0 預設開啟「未滿學時循環補學」，會自動重播正課影片並刷新學習時間，直到達到課程上限後再切換下一門課。

**Q：會自動破解或跳過驗證碼嗎？**  
不會。本腳本嚴守合規邊界，遇到驗證碼會立即發出聲音、通知與分頁提醒，等待你手動完成驗證且平台確認通過後再自動續播。

## 授權條款

[MIT](LICENSE) © 2026 [EazyLee30](https://github.com/EazyLee30)
