// ==UserScript==
// @name         师学通 / 教师网课程一键托管与学习助手 (teacher.com.cn)
// @name:en      Teacher.com.cn (Shixuetong) Autopilot & DeepSeek Study Assistant
// @name:zh-CN   师学通 / 教师网课程一键托管与学习助手 (teacher.com.cn)
// @name:zh-TW   師學通 / 教師網課程一鍵託管與學習助手 (teacher.com.cn)
// @namespace    https://github.com/EazyLee30/teacher-video-next
// @version      2.3.1
// @description  师学通刷课 / 教师网课程一键托管脚本（teacher.com.cn，含 cn202631006.stu.teacher.com.cn 等 2026 项目）：一键托管全流程（项目 → 模块 → 视频 → 满学时循环补学 → 随堂小测 → 研修作业）。全自动模式点击后无需再操作：自动连播、未满 90 分钟循环补学、静音兜底、明文验证码自动填写与重试、小测自动作答提交、研修作业自动生成提交；仅无明文验证码或未配置 DeepSeek Key 时暂停提醒。内置弹窗配置个人 DeepSeek API（默认 deepseek-flash）。
// @description:en Shixuetong / teacher.com.cn one-click autopilot userscript (including 2026 projects such as cn202631006.stu.teacher.com.cn): full-flow automation across projects, modules, videos, quizzes and essays. One click runs loop-until-full-minutes replay, muted autoplay fallback, plaintext-captcha autofill with retries, automatic quiz answering/submission, and automatic essay generation/submission via BYOK DeepSeek (deepseek-flash). Pauses only when no plaintext captcha exists or no API key is configured.
// @description:zh-CN 师学通刷课 / 教师网课程一键托管脚本（teacher.com.cn，含 cn202631006.stu.teacher.com.cn 等 2026 项目）：一键托管全流程（项目 → 模块 → 视频 → 满学时循环补学 → 随堂小测 → 研修作业）。全自动模式点击后无需再操作：自动连播、未满 90 分钟循环补学、静音兜底、明文验证码自动填写与重试、小测自动作答提交、研修作业自动生成提交；仅无明文验证码或未配置 DeepSeek Key 时暂停提醒。内置弹窗配置个人 DeepSeek API（默认 deepseek-flash）。
// @description:zh-TW 師學通刷課 / 教師網課程一鍵託管腳本（teacher.com.cn，含 cn202631006.stu.teacher.com.cn 等 2026 專案）：一鍵託管全流程（專案 → 模組 → 影片 → 滿學時循環補學 → 隨堂小測 → 研修作業）。全自動模式點擊後無需再操作：自動連播、未滿學時循環補學、靜音兜底、明文驗證碼自動填寫與重試、小測自動作答提交、研修作業自動產生提交；僅無明文驗證碼或未設定 DeepSeek Key 時暫停提醒。內建彈窗設定個人 DeepSeek API（預設 deepseek-flash）。
// @author       EazyLee30
// @license      MIT
// @tag          师学通
// @tag          teacher.com.cn
// @tag          教师继续教育
// @tag          自动连播
// @tag          验证码自动填写
// @tag          一键托管
// @tag          刷课
// @tag          cn202631006
// @tag          DeepSeek
// @homepageURL  https://eazylee.si/teacher-video-next/
// @source       https://github.com/EazyLee30/teacher-video-next
// @supportURL   https://github.com/EazyLee30/teacher-video-next/issues
// @match        https://office.teacher.com.cn/views/learningViews/myOffice/index.html*
// @match        https://*.stu.teacher.com.cn/studyPlan/intoStudentStudy*
// @match        https://*.stu.teacher.com.cn/course/intoSelectCourseVideo*
// @match        https://*.stu.teacher.com.cn/course/intoSelectCourseUrlVideo*
// @match        https://*.stu.teacher.com.cn/course/courseIntoSelectCourseAiVideo*
// @match        https://*.stu.teacher.com.cn/courseTest/intoCourseTest*
// @match        https://*.stu.teacher.com.cn/activity/intoActivity*
// @run-at       document-idle
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_deleteValue
// @grant        GM_xmlhttpRequest
// @connect      api.deepseek.com
// @connect      *
// @noframes
// ==/UserScript==

(() => {
  'use strict';

  const PANEL_ID = 'teacher-video-next';
  if (document.getElementById(PANEL_ID)) return;

  const host = location.hostname;
  const path = location.pathname;
  const isOfficePage = host === 'office.teacher.com.cn' && path.startsWith('/views/learningViews/myOffice/index.html');
  const isStuHost = /^[^.]+\.stu\.teacher\.com\.cn$/.test(host);
  const isPlanPage = isStuHost && path === '/studyPlan/intoStudentStudy';
  const isVideoPage = isStuHost && (
    path === '/course/intoSelectCourseVideo' ||
    path === '/course/intoSelectCourseUrlVideo' ||
    path === '/course/courseIntoSelectCourseAiVideo'
  );
  const isQuizPage = isStuHost && path === '/courseTest/intoCourseTest';
  const isActivityPage = isStuHost && path === '/activity/intoActivity';

  if (!isOfficePage && !isPlanPage && !isVideoPage && !isQuizPage && !isActivityPage) return;

  const SETTINGS_KEY = 'tvn_settings_v2';
  const QUEUE_KEY = 'tvn_queue_v2';

  const DEFAULT_SETTINGS = {
    apiKey: '',
    apiBaseUrl: 'https://api.deepseek.com',
    model: 'deepseek-flash',
    thinkingEnabled: false,
    reasoningEffort: 'medium',
    autoNextCourse: true,
    repeatUntilFullMinutes: true,
    finishOnFullMinutes: true,
    muteAutoplayFallback: true,
    autoCaptcha: true,
    autoQuiz: true,
    autoSubmitQuiz: false,
    autoEssaySubmit: false,
    essayPromptExtra: '请结合中小学一线教学实践撰写，结构清晰、语言自然真诚，约 500-800 字。'
  };

  const DEFAULT_QUEUE = {
    active: false,
    fullAuto: false,
    scope: 'course', // 'all' | 'module' | 'course'
    officeUrl: '',
    modules: [],
    currentModuleIndex: 0,
    planUrl: '',
    returnCourseUrl: '',
    completedCourses: [],
    completedQuizzes: [],
    completedActivities: []
  };

  function storeGet(key, fallback) {
    try {
      if (typeof GM_getValue === 'function') {
        const val = GM_getValue(key, null);
        if (val !== null && val !== undefined) {
          return typeof val === 'string' ? JSON.parse(val) : val;
        }
      }
    } catch {}
    try {
      const raw = localStorage.getItem(key);
      if (raw) return JSON.parse(raw);
    } catch {}
    return JSON.parse(JSON.stringify(fallback));
  }

  function storeSet(key, value) {
    const serialized = JSON.stringify(value);
    try {
      if (typeof GM_setValue === 'function') GM_setValue(key, serialized);
    } catch {}
    try {
      localStorage.setItem(key, serialized);
    } catch {}
  }

  function getSettings() {
    const merged = { ...DEFAULT_SETTINGS, ...storeGet(SETTINGS_KEY, DEFAULT_SETTINGS) };
    if (!merged.apiKey) {
      if (merged.apiBaseUrl === 'https://api.deepseek.com/v1') merged.apiBaseUrl = DEFAULT_SETTINGS.apiBaseUrl;
      if (merged.model === 'deepseek-chat') merged.model = DEFAULT_SETTINGS.model;
    }
    return merged;
  }

  function saveSettings(patch) {
    const next = { ...getSettings(), ...patch };
    storeSet(SETTINGS_KEY, next);
    return next;
  }

  // 一键托管 / 全自动模式：所有安全保底开关一次性打开。
  function enableFullAutoSettings() {
    saveSettings({
      repeatUntilFullMinutes: true,
      finishOnFullMinutes: true,
      muteAutoplayFallback: true,
      autoCaptcha: true,
      autoNextCourse: true,
      autoQuiz: true,
      autoSubmitQuiz: true,
      autoEssaySubmit: true
    });
  }

  function getQueue() {
    const q = { ...DEFAULT_QUEUE, ...storeGet(QUEUE_KEY, DEFAULT_QUEUE) };
    q.modules = Array.isArray(q.modules) ? q.modules : [];
    q.completedCourses = Array.isArray(q.completedCourses) ? q.completedCourses : [];
    q.completedQuizzes = Array.isArray(q.completedQuizzes) ? q.completedQuizzes : [];
    q.completedActivities = Array.isArray(q.completedActivities) ? q.completedActivities : [];
    return q;
  }

  function saveQueue(patch) {
    const next = { ...getQueue(), ...patch };
    storeSet(QUEUE_KEY, next);
    return next;
  }

  function pushUnique(list, item) {
    if (!item) return list;
    return list.includes(item) ? list : [...list, item];
  }

  function visible(element) {
    return !!element && element.getClientRects().length > 0 &&
      getComputedStyle(element).visibility === 'visible';
  }

  // ==================== 明文验证码自动填写 ====================
  // 师学通的验证弹窗把验证码明文渲染在 #codespan，再要求填入 #code 后提交。
  // 本功能只读取页面自身文本，不做 OCR、不截图上传、不接入任何打码平台。
  const captchaAutoState = { code: '', attempts: 0, lastSubmitAt: 0, lastSuccessAt: 0 };
  const CAPTCHA_MAX_ATTEMPTS = 3;
  const CAPTCHA_SUBMIT_INTERVAL = 2000;

  function readPlainCaptcha() {
    for (const span of document.querySelectorAll('#codespan')) {
      if (!visible(span)) continue;
      const code = (span.textContent || '').replace(/\s+/g, '');
      if (!/^[A-Za-z0-9]{4,8}$/.test(code)) continue;
      const dialog = span.closest('.layui-layer, [role="dialog"], dialog') ||
        [...document.querySelectorAll('.layui-layer, [role="dialog"], dialog')].find(visible) || document;
      return { span, code, dialog };
    }
    return null;
  }

  function findCaptchaInput(dialog) {
    const scope = dialog && dialog !== document ? dialog : document;
    return [
      scope.querySelector('#code'),
      scope.querySelector('input[name="code"]'),
      scope.querySelector('input[id*="code"]'),
      scope.querySelector('input[type="text"]')
    ].find(el => el && visible(el) && !el.disabled && !el.readOnly) || null;
  }

  function findCaptchaSubmit(dialog, input) {
    const scope = dialog && dialog !== document
      ? dialog
      : input?.closest('form') || input?.parentElement?.parentElement || document;
    const primary = scope.querySelector('.layui-layer-btn0');
    if (primary && visible(primary)) return primary;
    return [...scope.querySelectorAll('button, a, input[type="submit"], input[type="button"]')]
      .filter(visible)
      .find(el => {
        const text = (el.textContent || el.value || '').trim();
        return /^(提交|确定|确认|验证|继续)/.test(text) && !/取消|关闭|重播|知道了|换一张/.test(text);
      }) || null;
  }

  // 返回 true 表示本次已接管（已填入或已提交），false 表示应转人工处理。
  function tryAutoFillCaptcha() {
    if (!getSettings().autoCaptcha) return false;
    if (captchaAutoState.lastSuccessAt &&
        performance.now() - captchaAutoState.lastSuccessAt < 10_000) return false;
    const found = readPlainCaptcha();
    if (!found) return false;
    const { code, dialog } = found;
    const input = findCaptchaInput(dialog) || findCaptchaInput(document);
    if (!input) return false;

    if (code !== captchaAutoState.code) {
      captchaAutoState.code = code;
      captchaAutoState.attempts = 0;
      captchaAutoState.lastSubmitAt = 0;
    }
    if (input.value !== code) {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
      if (setter) setter.call(input, code);
      else input.value = code;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
    }

    const now = performance.now();
    if (captchaAutoState.attempts >= CAPTCHA_MAX_ATTEMPTS) return false;
    if (now - captchaAutoState.lastSubmitAt < CAPTCHA_SUBMIT_INTERVAL) return true;
    const submit = findCaptchaSubmit(dialog, input);
    if (!submit) return false;
    captchaAutoState.lastSubmitAt = now;
    captchaAutoState.attempts += 1;
    submit.click();
    return true;
  }

  // 全自动模式：自动点掉“提交/确定/继续”这类确认弹窗。
  function clickVisibleConfirmDialog() {
    const dialogs = [...document.querySelectorAll('.layui-layer, [role="dialog"], dialog[open]')]
      .filter(dialog => visible(dialog) && !dialog.matches('.layui-layer-msg'));
    for (const dialog of dialogs) {
      const control = [...dialog.querySelectorAll('.layui-layer-btn a, button, input[type="button"], input[type="submit"]')]
        .filter(visible)
        .find(el => {
          const text = (el.textContent || el.value || '').trim();
          return /^(确定|确认|提交|继续|是)/.test(text) && !/取消|关闭/.test(text);
        });
      if (control) {
        control.click();
        return true;
      }
    }
    return false;
  }

  function notifyUser(title, body) {
    try {
      if (typeof Notification === 'function' && Notification.permission === 'granted') {
        new Notification(title, { body });
      }
    } catch {}
  }

  function requestNotifyPermission() {
    try {
      if (typeof Notification === 'function' && Notification.permission === 'default') {
        Notification.requestPermission().catch(() => {});
      }
    } catch {}
  }

  function playAlertTone() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      [880, 1174.66].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.0001, now + idx * 0.16);
        gain.gain.exponentialRampToValueAtTime(0.08, now + idx * 0.16 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.16 + 0.15);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.16);
        osc.stop(now + idx * 0.16 + 0.16);
      });
      setTimeout(() => ctx.close().catch(() => {}), 500);
    } catch {}
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function textToParagraphHtml(text) {
    return String(text ?? '')
      .split(/\r?\n+/)
      .map(line => line.trim())
      .filter(Boolean)
      .map(line => `<p>${escapeHtml(line)}</p>`)
      .join('');
  }

  function httpPostJson(url, headers, body) {
    return new Promise((resolve, reject) => {
      const payload = JSON.stringify(body);
      if (typeof GM_xmlhttpRequest === 'function') {
        GM_xmlhttpRequest({
          method: 'POST',
          url,
          headers: { 'Content-Type': 'application/json', ...headers },
          data: payload,
          timeout: 60_000,
          onload: res => {
            if (res.status >= 200 && res.status < 300) {
              try {
                resolve(JSON.parse(res.responseText));
              } catch {
                reject(new Error('接口返回非 JSON 内容'));
              }
            } else {
              reject(new Error(`HTTP ${res.status}: ${(res.responseText || '').slice(0, 200)}`));
            }
          },
          onerror: () => reject(new Error('网络请求失败，请检查 DeepSeek API 地址或网络')),
          ontimeout: () => reject(new Error('DeepSeek 请求超时（60s）'))
        });
        return;
      }
      fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: payload
      })
        .then(async res => {
          const text = await res.text();
          if (!res.ok) throw new Error(`HTTP ${res.status}: ${text.slice(0, 200)}`);
          return JSON.parse(text);
        })
        .then(resolve)
        .catch(reject);
    });
  }

  async function callDeepSeek(messages, { temperature = 0.2, maxTokens = 1600 } = {}) {
    const settings = getSettings();
    const apiKey = (settings.apiKey || '').trim();
    if (!apiKey) {
      throw new Error('NO_API_KEY');
    }
    const base = (settings.apiBaseUrl || DEFAULT_SETTINGS.apiBaseUrl).trim().replace(/\/+$/, '');
    const endpoint = base.endsWith('/chat/completions') ? base : `${base}/chat/completions`;
    const body = {
      model: (settings.model || DEFAULT_SETTINGS.model).trim(),
      messages,
      max_tokens: maxTokens,
      stream: false
    };
    if (settings.thinkingEnabled) {
      body.thinking = { type: 'enabled' };
      body.reasoning_effort = settings.reasoningEffort || 'medium';
    } else {
      body.temperature = temperature;
    }
    const data = await httpPostJson(
      endpoint,
      { Authorization: `Bearer ${apiKey}` },
      body
    );
    const content = data?.choices?.[0]?.message?.content;
    if (!content) throw new Error('DeepSeek 返回内容为空');
    return String(content).trim();
  }

  function extractJsonBlock(raw) {
    const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
    const candidate = fenced ? fenced[1].trim() : raw.trim();
    try {
      return JSON.parse(candidate);
    } catch {}
    const arrStart = candidate.indexOf('[');
    const arrEnd = candidate.lastIndexOf(']');
    if (arrStart !== -1 && arrEnd > arrStart) {
      try {
        return JSON.parse(candidate.slice(arrStart, arrEnd + 1));
      } catch {}
    }
    const objStart = candidate.indexOf('{');
    const objEnd = candidate.lastIndexOf('}');
    if (objStart !== -1 && objEnd > objStart) {
      try {
        return JSON.parse(candidate.slice(objStart, objEnd + 1));
      } catch {}
    }
    throw new Error('无法解析 DeepSeek 返回的 JSON：' + candidate.slice(0, 140));
  }

  // ==================== Shared Shadow DOM UI ====================
  const panel = document.createElement('aside');
  panel.id = PANEL_ID;
  panel.setAttribute('aria-label', '教师网课程连播');
  const shadow = panel.attachShadow({ mode: 'open' });
  shadow.innerHTML = `
    <style>
      :host {
        position: fixed; right: 16px; bottom: 16px; z-index: 2147483000;
        max-width: calc(100vw - 32px); color: #181818;
        font: 14px/20px Geist, system-ui, -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif;
      }
      .panel {
        display: flex; flex-wrap: wrap; align-items: center; gap: 8px;
        padding: 8px 10px; border: 1px solid #d1d5db; border-radius: 12px;
        background: #fff; box-shadow: 0 6px 20px rgba(15, 23, 42, .14);
        transition: background .15s ease, border-color .15s ease;
      }
      .panel[data-tone="alert"] {
        background: #fffbeb; border-color: #f59e0b; color: #92400e;
      }
      .panel[data-tone="done"] {
        background: #f0fdf4; border-color: #22c55e; color: #166534;
      }
      button {
        border: 0; border-radius: 6px; padding: 7px 12px; cursor: pointer;
        color: #fff; background: #1e40af; font: inherit; font-weight: 600;
        white-space: nowrap;
      }
      button:hover { background: #1e3a8a; }
      button:active { transform: scale(.98); }
      button:disabled { opacity: .55; cursor: not-allowed; }
      button.secondary {
        color: #1f2937; background: #f3f4f6; border: 1px solid #d1d5db; font-weight: 500;
      }
      button.secondary:hover { background: #e5e7eb; }
      button.success { background: #15803d; }
      button.success:hover { background: #166534; }
      button.danger { background: #b91c1c; }
      button.danger:hover { background: #991b1b; }
      button:focus-visible, input:focus-visible, textarea:focus-visible, select:focus-visible {
        outline: 2px solid #1e40af; outline-offset: 2px;
      }
      [role="status"] { font-weight: 500; }
      .backdrop {
        position: fixed; inset: 0; z-index: 2147483001;
        display: none; align-items: center; justify-content: center;
        padding: 16px; background: rgba(15, 23, 42, .48);
        backdrop-filter: blur(2px);
      }
      .backdrop.open { display: flex; }
      .modal {
        width: min(640px, 96vw); max-height: 88vh; overflow: auto;
        background: #fff; color: #111827; border-radius: 14px;
        border: 1px solid #e5e7eb; box-shadow: 0 20px 50px rgba(0, 0, 0, .28);
        padding: 18px 20px; box-sizing: border-box;
      }
      .modal-header {
        display: flex; align-items: center; justify-content: space-between; gap: 12px;
        margin-bottom: 12px; padding-bottom: 10px; border-bottom: 1px solid #e5e7eb;
      }
      .modal-title { margin: 0; font-size: 16px; font-weight: 700; color: #0f172a; }
      .modal-close {
        background: transparent; color: #6b7280; padding: 4px 8px; font-size: 18px; line-height: 1;
      }
      .modal-close:hover { background: #f3f4f6; color: #111827; }
      .field { margin-bottom: 12px; }
      .field label { display: block; font-size: 13px; font-weight: 600; color: #374151; margin-bottom: 4px; }
      .field input[type="text"], .field input[type="password"], .field input[type="url"], .field select, .field textarea {
        width: 100%; box-sizing: border-box; padding: 8px 10px;
        border: 1px solid #d1d5db; border-radius: 8px; font: inherit; color: #111827; background: #fff;
      }
      .field textarea { min-height: 130px; resize: vertical; line-height: 1.55; }
      .row { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
      .row > input { flex: 1 1 200px; }
      .checks { display: grid; gap: 8px; margin: 12px 0; }
      .check-item {
        display: flex; align-items: flex-start; gap: 8px; font-size: 13px; color: #374151; cursor: pointer;
      }
      .check-item input { margin-top: 3px; }
      .hint { font-size: 12px; color: #6b7280; margin-top: 4px; }
      .hint a, .label-row a { color: #1e40af; text-decoration: none; font-weight: 500; }
      .hint a:hover, .label-row a:hover { text-decoration: underline; }
      .label-row { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 4px; }
      .label-row label { margin-bottom: 0; }
      .prompt-box {
        background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px;
        padding: 10px 12px; font-size: 13px; color: #334155; max-height: 140px;
        overflow: auto; white-space: pre-wrap; margin-bottom: 12px;
      }
      .modal-msg {
        font-size: 13px; padding: 8px 10px; border-radius: 8px; margin-bottom: 10px; display: none;
      }
      .modal-msg.info { display: block; background: #eff6ff; color: #1e40af; border: 1px solid #bfdbfe; }
      .modal-msg.ok { display: block; background: #f0fdf4; color: #166534; border: 1px solid #bbf7d0; }
      .modal-msg.err { display: block; background: #fef2f2; color: #991b1b; border: 1px solid #fecaca; }
      .modal-footer {
        display: flex; flex-wrap: wrap; gap: 8px; justify-content: flex-end;
        margin-top: 14px; padding-top: 12px; border-top: 1px solid #e5e7eb;
      }
      .tabs { display: flex; gap: 6px; margin-bottom: 12px; }
      .tab-btn {
        background: #f1f5f9; color: #334155; font-size: 13px; padding: 6px 12px; border-radius: 8px;
      }
      .tab-btn.active { background: #1e40af; color: #fff; }
      .module-list { display: grid; gap: 6px; max-height: 220px; overflow: auto; margin-bottom: 12px; }
      .module-row {
        display: flex; align-items: center; gap: 8px; padding: 8px 10px;
        border: 1px solid #e5e7eb; border-radius: 8px; font-size: 13px;
      }
    </style>
    <div class="panel" data-tone="">
      <button type="button" id="tvn-primary" aria-pressed="false">开启连播</button>
      <button type="button" id="tvn-autopilot" class="success" title="一键托管（全自动）：点击后自动刷课、小测与作业，直到全部结束；仅无明文验证码或未配置 DeepSeek Key 时暂停提醒">🚀 一键托管</button>
      <button type="button" id="tvn-extra" class="secondary" style="display:none"></button>
      <button type="button" id="tvn-settings" class="secondary" title="配置 DeepSeek API 与自动学习选项">⚙ DeepSeek</button>
      <span role="status" id="tvn-status"></span>
    </div>
    <div class="backdrop" id="tvn-settings-backdrop" role="dialog" aria-modal="true" aria-label="DeepSeek 与刷课设置">
      <div class="modal">
        <div class="modal-header">
          <h2 class="modal-title">DeepSeek API 与全流程学习设置</h2>
          <button type="button" class="modal-close" id="tvn-settings-close" aria-label="关闭">×</button>
        </div>
        <div class="modal-msg" id="tvn-settings-msg"></div>
        <div class="field">
          <div class="label-row">
            <label for="tvn-api-key">DeepSeek API Key（仅保存在本机油猴存储中）</label>
            <a href="https://platform.deepseek.com/api_keys" target="_blank" rel="noopener noreferrer">申请 API Key ↗</a>
          </div>
          <div class="row">
            <input type="password" id="tvn-api-key" placeholder="sk-..." autocomplete="off">
            <button type="button" class="secondary" id="tvn-toggle-key">显示</button>
          </div>
          <div class="hint">用于「随堂小测」选择题作答，以及「研修作业」小作文可选草稿生成。详见 <a href="https://api-docs.deepseek.com/zh-cn/" target="_blank" rel="noopener noreferrer">DeepSeek API 文档 ↗</a></div>
        </div>
        <div class="field">
          <label for="tvn-api-base">API Base URL（OpenAI 兼容格式，官方默认 https://api.deepseek.com）</label>
          <input type="url" id="tvn-api-base" placeholder="https://api.deepseek.com">
          <div class="hint">请求将自动发往 <code>/chat/completions</code>，也兼容自定义 OpenAI 格式中转地址。</div>
        </div>
        <div class="field">
          <label for="tvn-model">模型名称</label>
          <div class="row">
            <input type="text" id="tvn-model" list="tvn-model-presets" placeholder="deepseek-flash">
            <select id="tvn-reasoning-effort" style="width:auto;min-width:130px" title="开启思考模式时的推理强度">
              <option value="low">推理强度：低 (low)</option>
              <option value="medium">推理强度：中 (medium)</option>
              <option value="high">推理强度：高 (high)</option>
            </select>
          </div>
          <datalist id="tvn-model-presets">
            <option value="deepseek-flash">DeepSeek-V4.1-Flash（推荐，速度快/低成本）</option>
            <option value="deepseek-v4-pro">DeepSeek-V4-Pro（高阶模型）</option>
            <option value="deepseek-chat">deepseek-chat（兼容别名）</option>
            <option value="deepseek-reasoner">deepseek-reasoner（兼容别名）</option>
          </datalist>
          <div class="hint">官方当前推荐 <code>deepseek-flash</code>（已升级为 DeepSeek-V4.1-Flash-1017）或 <code>deepseek-v4-pro</code>。</div>
        </div>
        <div class="checks">
          <label class="check-item"><input type="checkbox" id="tvn-thinking-enabled"><span>开启思考模式（发送 <code>thinking: {"type":"enabled"}</code> 与右侧 <code>reasoning_effort</code>，更适合复杂多选题或作文）</span></label>
          <label class="check-item"><input type="checkbox" id="tvn-repeat-until-full"><span>单门课全部视频播完但学时未满（如 65/90 分钟）时，自动循环重播直至刷满最长可累计学时</span></label>
          <label class="check-item"><input type="checkbox" id="tvn-finish-on-full"><span>当本课已学时长达到最长可累计学时（如 90/90 分钟）时，立即结束本课并切下一门</span></label>
          <label class="check-item"><input type="checkbox" id="tvn-mute-fallback"><span>浏览器拦截自动播放时，自动静音起播兜底（保障无人值守切课不断流）</span></label>
          <label class="check-item"><input type="checkbox" id="tvn-auto-captcha"><span>自动填写站点明文验证码（仅读取弹窗内的 <code>#codespan</code> 并提交，不识别图片、不接入打码平台；无明文码时转人工告警）</span></label>
          <label class="check-item"><input type="checkbox" id="tvn-auto-next-course"><span>当前课程刷满后，自动返回学习计划并进入下一门未完成课程</span></label>
          <label class="check-item"><input type="checkbox" id="tvn-auto-quiz"><span>课程刷满后，自动进入「课堂小测」并使用 DeepSeek 作答选择题</span></label>
          <label class="check-item"><input type="checkbox" id="tvn-auto-submit-quiz"><span>选择题全部填答完成后自动提交并返回继续下一门（关闭则填好后停下供你核对）</span></label>
          <label class="check-item"><input type="checkbox" id="tvn-auto-essay-submit"><span>研修作业自动生成并提交（一键托管默认开启；需要 DeepSeek API Key，提交前不再人工确认）</span></label>
        </div>
        <div class="field">
          <label for="tvn-essay-extra">小作文默认提示要求（可按学科微调）</label>
          <input type="text" id="tvn-essay-extra" placeholder="例如：结合初中信息科技教学实践，约 600 字">
        </div>
        <div class="modal-footer">
          <button type="button" class="secondary" id="tvn-test-api">测试连通性</button>
          <button type="button" class="secondary" id="tvn-reset-queue">重置队列状态</button>
          <button type="button" id="tvn-save-settings">保存设置</button>
        </div>
      </div>
    </div>
    <div class="backdrop" id="tvn-modal-backdrop" role="dialog" aria-modal="true" aria-label="学习助手弹窗">
      <div class="modal" id="tvn-modal-body"></div>
    </div>`;
  document.body.append(panel);

  const box = shadow.querySelector('.panel');
  const primaryBtn = shadow.querySelector('#tvn-primary');
  const autopilotBtn = shadow.querySelector('#tvn-autopilot');
  const extraBtn = shadow.querySelector('#tvn-extra');
  const settingsBtn = shadow.querySelector('#tvn-settings');
  const statusEl = shadow.querySelector('#tvn-status');
  const settingsBackdrop = shadow.querySelector('#tvn-settings-backdrop');
  const settingsMsg = shadow.querySelector('#tvn-settings-msg');
  const customBackdrop = shadow.querySelector('#tvn-modal-backdrop');
  const customBody = shadow.querySelector('#tvn-modal-body');

  const originalTitle = document.title;

  function setTone(tone) {
    if (box.dataset.tone !== tone) box.dataset.tone = tone;
  }

  function showStatus(message, { prefix = '▶', tone = '', syncTitle = false } = {}) {
    if (statusEl.textContent !== message) statusEl.textContent = message;
    setTone(tone);
    if (syncTitle) {
      const nextTitle = prefix ? `${prefix} ${message} - ${originalTitle}` : originalTitle;
      if (document.title !== nextTitle) document.title = nextTitle;
    }
  }

  function setSettingsNotice(type, text) {
    settingsMsg.className = 'modal-msg' + (type ? ' ' + type : '');
    settingsMsg.textContent = text || '';
  }

  let onSettingsSavedCallback = null;

  function openSettingsModal(noticeText = '', onSaved = null) {
    const s = getSettings();
    shadow.querySelector('#tvn-api-key').value = s.apiKey || '';
    shadow.querySelector('#tvn-api-key').type = 'password';
    shadow.querySelector('#tvn-toggle-key').textContent = '显示';
    shadow.querySelector('#tvn-api-base').value = s.apiBaseUrl || DEFAULT_SETTINGS.apiBaseUrl;
    shadow.querySelector('#tvn-model').value = s.model || DEFAULT_SETTINGS.model;
    shadow.querySelector('#tvn-thinking-enabled').checked = !!s.thinkingEnabled;
    shadow.querySelector('#tvn-reasoning-effort').value = s.reasoningEffort || DEFAULT_SETTINGS.reasoningEffort;
    shadow.querySelector('#tvn-repeat-until-full').checked = !!s.repeatUntilFullMinutes;
    shadow.querySelector('#tvn-finish-on-full').checked = !!s.finishOnFullMinutes;
    shadow.querySelector('#tvn-mute-fallback').checked = !!s.muteAutoplayFallback;
    shadow.querySelector('#tvn-auto-captcha').checked = s.autoCaptcha !== false;
    shadow.querySelector('#tvn-auto-next-course').checked = !!s.autoNextCourse;
    shadow.querySelector('#tvn-auto-quiz').checked = !!s.autoQuiz;
    shadow.querySelector('#tvn-auto-submit-quiz').checked = !!s.autoSubmitQuiz;
    shadow.querySelector('#tvn-auto-essay-submit').checked = !!s.autoEssaySubmit;
    shadow.querySelector('#tvn-essay-extra').value = s.essayPromptExtra || DEFAULT_SETTINGS.essayPromptExtra;
    onSettingsSavedCallback = onSaved;
    setSettingsNotice(noticeText ? 'info' : '', noticeText);
    settingsBackdrop.classList.add('open');
  }

  function closeSettingsModal() {
    settingsBackdrop.classList.remove('open');
    onSettingsSavedCallback = null;
  }

  settingsBtn.addEventListener('click', () => openSettingsModal());
  shadow.querySelector('#tvn-settings-close').addEventListener('click', closeSettingsModal);
  settingsBackdrop.addEventListener('click', e => {
    if (e.target === settingsBackdrop) closeSettingsModal();
  });

  shadow.querySelector('#tvn-toggle-key').addEventListener('click', () => {
    const input = shadow.querySelector('#tvn-api-key');
    const showing = input.type === 'text';
    input.type = showing ? 'password' : 'text';
    shadow.querySelector('#tvn-toggle-key').textContent = showing ? '显示' : '隐藏';
  });

  shadow.querySelector('#tvn-save-settings').addEventListener('click', () => {
    const saved = saveSettings({
      apiKey: shadow.querySelector('#tvn-api-key').value.trim(),
      apiBaseUrl: shadow.querySelector('#tvn-api-base').value.trim() || DEFAULT_SETTINGS.apiBaseUrl,
      model: shadow.querySelector('#tvn-model').value.trim() || DEFAULT_SETTINGS.model,
      thinkingEnabled: shadow.querySelector('#tvn-thinking-enabled').checked,
      reasoningEffort: shadow.querySelector('#tvn-reasoning-effort').value || DEFAULT_SETTINGS.reasoningEffort,
      repeatUntilFullMinutes: shadow.querySelector('#tvn-repeat-until-full').checked,
      finishOnFullMinutes: shadow.querySelector('#tvn-finish-on-full').checked,
      muteAutoplayFallback: shadow.querySelector('#tvn-mute-fallback').checked,
      autoCaptcha: shadow.querySelector('#tvn-auto-captcha').checked,
      autoNextCourse: shadow.querySelector('#tvn-auto-next-course').checked,
      autoQuiz: shadow.querySelector('#tvn-auto-quiz').checked,
      autoSubmitQuiz: shadow.querySelector('#tvn-auto-submit-quiz').checked,
      autoEssaySubmit: shadow.querySelector('#tvn-auto-essay-submit').checked,
      essayPromptExtra: shadow.querySelector('#tvn-essay-extra').value.trim() || DEFAULT_SETTINGS.essayPromptExtra
    });
    setSettingsNotice('ok', '设置已保存到本机油猴存储');
    const cb = onSettingsSavedCallback;
    setTimeout(() => {
      closeSettingsModal();
      if (cb) cb(saved);
    }, 350);
  });

  shadow.querySelector('#tvn-test-api').addEventListener('click', async () => {
    saveSettings({
      apiKey: shadow.querySelector('#tvn-api-key').value.trim(),
      apiBaseUrl: shadow.querySelector('#tvn-api-base').value.trim() || DEFAULT_SETTINGS.apiBaseUrl,
      model: shadow.querySelector('#tvn-model').value.trim() || DEFAULT_SETTINGS.model,
      thinkingEnabled: shadow.querySelector('#tvn-thinking-enabled').checked,
      reasoningEffort: shadow.querySelector('#tvn-reasoning-effort').value || DEFAULT_SETTINGS.reasoningEffort
    });
    setSettingsNotice('info', '正在测试 DeepSeek API 连接...');
    try {
      const reply = await callDeepSeek(
        [{ role: 'user', content: '请只回复 OK' }],
        { temperature: 0, maxTokens: 16 }
      );
      setSettingsNotice('ok', `连接成功！模型响应：${reply.slice(0, 40)}`);
    } catch (err) {
      setSettingsNotice('err', err.message === 'NO_API_KEY' ? '请先输入 API Key' : `连接失败：${err.message}`);
    }
  });

  shadow.querySelector('#tvn-reset-queue').addEventListener('click', () => {
    storeSet(QUEUE_KEY, DEFAULT_QUEUE);
    setSettingsNotice('ok', '已清空项目/模块队列与本次完成缓存');
  });

  // ==================== Level 1: 我的办公室 ====================
  function initOfficePage() {
    primaryBtn.style.display = 'none';
    autopilotBtn.textContent = '🚀 一键托管全部';
    extraBtn.style.display = 'inline-block';
    extraBtn.textContent = '选择模块';

    const syncAutopilotUi = active => {
      autopilotBtn.textContent = active ? '停止托管' : '🚀 一键托管全部';
      autopilotBtn.className = active ? 'danger' : 'success';
      autopilotBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
    };

    const scanModules = () => {
      const buttons = [...document.querySelectorAll('#project-shixuetong-list .button-item')].filter(visible);
      return buttons.map((el, idx) => ({
        id: `${el.dataset.projectid || 'p'}_${el.dataset.studycircleid || idx}_${el.dataset.userid || ''}`,
        title: el.textContent.replace(/\s+/g, ' ').trim(),
        projectId: el.dataset.projectid || '',
        userId: el.dataset.userid || '',
        studyCircleId: el.dataset.studycircleid || '',
        el
      }));
    };

    const launchModule = target => {
      const found = scanModules().find(m => m.id === target.id || m.title === target.title);
      if (!found) {
        saveQueue({ active: false, fullAuto: false });
        syncAutopilotUi(false);
        showStatus('未找到待学习的模块入口，已暂停', { prefix: '⚠', tone: 'alert', syncTitle: true });
        return;
      }
      showStatus(`全自动 · 正在进入：${found.title.slice(0, 18)}...`, { prefix: '▶', syncTitle: true });
      found.el.click();
    };

    const openModulePicker = () => {
      const mods = scanModules();
      if (!mods.length) {
        showStatus('未检测到进行中的项目模块，请稍候加载', { tone: 'alert' });
        return;
      }
      customBody.innerHTML = `
        <div class="modal-header">
          <h2 class="modal-title">选择要顺序托管的项目模块</h2>
          <button type="button" class="modal-close" id="tvn-pick-close">×</button>
        </div>
        <div class="hint" style="margin-bottom:10px">全自动：自动顺序刷完每个模块的所有视频（学时不满自动循环重播至满学时），自动进入随堂小测并提交，自动生成并提交研修作业。无明文验证码、未配置 DeepSeek Key 或平台要求人工确认时会暂停并提醒。</div>
        <div class="module-list">
          ${mods.map((m, i) => `
            <label class="module-row">
              <input type="checkbox" data-idx="${i}" checked>
              <span>${escapeHtml(m.title)}</span>
            </label>`).join('')}
        </div>
        <div class="modal-footer">
          <button type="button" class="secondary" id="tvn-pick-cancel">取消</button>
          <button type="button" class="success" id="tvn-pick-start">🚀 开始一键托管</button>
        </div>`;
      customBackdrop.classList.add('open');
      const close = () => customBackdrop.classList.remove('open');
      customBody.querySelector('#tvn-pick-close').onclick = close;
      customBody.querySelector('#tvn-pick-cancel').onclick = close;
      customBody.querySelector('#tvn-pick-start').onclick = () => {
        requestNotifyPermission();
        enableFullAutoSettings();
        const picked = [...customBody.querySelectorAll('input[type="checkbox"]:checked')]
          .map(cb => mods[Number(cb.dataset.idx)])
          .filter(Boolean)
          .map(({ id, title, projectId, userId, studyCircleId }) => ({
            id, title, projectId, userId, studyCircleId, done: false
          }));
        if (!picked.length) return;
        close();
        saveQueue({
          active: true,
          fullAuto: true,
          scope: 'all',
          officeUrl: location.href,
          modules: picked,
          currentModuleIndex: 0,
          planUrl: '',
          returnCourseUrl: '',
          completedCourses: [],
          completedQuizzes: [],
          completedActivities: []
        });
        syncAutopilotUi(true);
        launchModule(picked[0]);
      };
    };

    extraBtn.addEventListener('click', openModulePicker);

    autopilotBtn.addEventListener('click', () => {
      const q = getQueue();
      if (q.active) {
        saveQueue({ active: false, fullAuto: false });
        syncAutopilotUi(false);
        showStatus('已停止全项目一键托管', { prefix: '', syncTitle: true });
        return;
      }
      requestNotifyPermission();
      enableFullAutoSettings();
      const mods = scanModules();
      if (!mods.length) {
        showStatus('项目列表尚未加载完成，请稍后再试', { tone: 'alert' });
        return;
      }
      const list = mods.map(({ id, title, projectId, userId, studyCircleId }) => ({
        id, title, projectId, userId, studyCircleId, done: false
      }));
      saveQueue({
        active: true,
        fullAuto: true,
        scope: 'all',
        officeUrl: location.href,
        modules: list,
        currentModuleIndex: 0,
        planUrl: '',
        returnCourseUrl: '',
        completedCourses: [],
        completedQuizzes: [],
        completedActivities: []
      });
      syncAutopilotUi(true);
      launchModule(list[0]);
    });

    // Auto-continue to next module when returning to My Office with an active queue
    let waited = 0;
    const poll = setInterval(() => {
      const mods = scanModules();
      waited += 500;
      if (!mods.length && waited < 15_000) return;
      clearInterval(poll);
      const q = getQueue();
      if (q.active && q.scope === 'all' && q.modules.length) {
        const nextIdx = q.modules.findIndex(m => !m.done);
        if (nextIdx === -1) {
          saveQueue({ active: false, fullAuto: false });
          syncAutopilotUi(false);
          showStatus('全自动完成：所有选中项目模块均已完成', { prefix: '✓', tone: 'done', syncTitle: true });
          notifyUser('教师网学习助手', '全自动托管结束：所有选中的项目模块已全部完成！');
          return;
        }
        saveQueue({ currentModuleIndex: nextIdx });
        syncAutopilotUi(true);
        showStatus(`全自动 · 即将进入下一模块 (${nextIdx + 1}/${q.modules.length})...`, { prefix: '▶', syncTitle: true });
        setTimeout(() => {
          if (getQueue().active) launchModule(q.modules[nextIdx]);
        }, 1200);
      } else if (mods.length) {
        syncAutopilotUi(false);
        showStatus(`检测到 ${mods.length} 个进行中模块`);
      }
    }, 500);
  }

  // ==================== Level 2: 学习计划（模块列表） ====================
  function initPlanPage() {
    primaryBtn.style.display = 'none';
    autopilotBtn.textContent = '🚀 一键托管本模块';

    const syncAutopilotUi = active => {
      autopilotBtn.textContent = active ? '停止托管' : '🚀 一键托管本模块';
      autopilotBtn.className = active ? 'danger' : 'success';
      autopilotBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
    };

    const scanPlanTasks = () => {
      const seenCourse = new Set();
      const courses = [];
      for (const a of document.querySelectorAll('a[href*="intoSelectCourseVideo"], a[href*="intoSelectCourseUrlVideo"], a[href*="courseIntoSelectCourseAiVideo"]')) {
        if (!visible(a)) continue;
        const href = a.href;
        const qs = new URLSearchParams(new URL(href).search);
        const key = qs.get('studyPlanLinkId') || qs.get('courseId') || href;
        if (seenCourse.has(key)) continue;
        seenCourse.add(key);
        const row = a.closest('li, tr, .plan-item, .course-item, div[class]') || a.parentElement;
        const rowText = (row?.textContent || a.textContent || '').replace(/\s+/g, ' ').trim();
        const done = /已完成|已合格|100%/.test(rowText);
        courses.push({ key, title: a.textContent.trim() || rowText.slice(0, 30), href, done, rowText });
      }

      const seenAct = new Set();
      const activities = [];
      for (const a of document.querySelectorAll('a[href*="activity/intoActivity"]')) {
        if (!visible(a)) continue;
        const href = a.href;
        const qs = new URLSearchParams(new URL(href).search);
        const key = qs.get('activityLinkId') || qs.get('activityId') || qs.get('id') || href;
        if (seenAct.has(key)) continue;
        seenAct.add(key);
        const row = a.closest('li, tr, .plan-item, .course-item, div[class]') || a.parentElement;
        const rowText = (row?.textContent || a.textContent || '').replace(/\s+/g, ' ').trim();
        const done = /已完成|已提交|已合格|优秀|良好/.test(rowText);
        activities.push({ key, title: a.textContent.trim() || rowText.slice(0, 30), href, done, rowText });
      }
      return { courses, activities };
    };

    const advancePlan = () => {
      const q = getQueue();
      if (!q.active) return;
      saveQueue({ planUrl: location.href });
      const { courses, activities } = scanPlanTasks();
      const nextCourse = courses.find(c => !c.done && !q.completedCourses.includes(c.key));
      if (nextCourse) {
        const doneCount = courses.filter(c => c.done || q.completedCourses.includes(c.key)).length;
        showStatus(`全自动 · 正在进入课程 (${doneCount + 1}/${courses.length})：${nextCourse.title.slice(0, 14)}`, {
          prefix: '▶',
          syncTitle: true
        });
        setTimeout(() => {
          if (getQueue().active) location.href = nextCourse.href;
        }, 1200);
        return;
      }

      const nextActivity = activities.find(a => !a.done && !q.completedActivities.includes(a.key));
      if (nextActivity) {
        showStatus(`全自动 · 视频课已完成，正在前往作业：${nextActivity.title.slice(0, 14)}`, {
          prefix: '▶',
          syncTitle: true
        });
        setTimeout(() => {
          if (getQueue().active) location.href = nextActivity.href;
        }, 1200);
        return;
      }

      // Entire module finished!
      if (q.scope === 'all' && q.modules.length) {
        const updatedModules = q.modules.map((m, idx) =>
          idx === q.currentModuleIndex ? { ...m, done: true } : m
        );
        const hasMore = updatedModules.some(m => !m.done);
        saveQueue({
          modules: updatedModules,
          completedCourses: [],
          completedQuizzes: [],
          completedActivities: [],
          active: hasMore
        });
        if (hasMore && q.officeUrl) {
          showStatus('全自动 · 本模块已完成，正在返回办公室切换下一模块...', { prefix: '✓', tone: 'done', syncTitle: true });
          setTimeout(() => { location.href = q.officeUrl; }, 1500);
          return;
        }
      }

      saveQueue({ active: false, fullAuto: false });
      syncAutopilotUi(false);
      showStatus('全自动完成：本模块所有课程与活动已全部处理完成', { prefix: '✓', tone: 'done', syncTitle: true });
      notifyUser('教师网学习助手', '全自动托管结束：当前学习模块的所有课程与活动已完成！');
    };

    autopilotBtn.addEventListener('click', () => {
      const q = getQueue();
      if (q.active) {
        saveQueue({ active: false, fullAuto: false });
        syncAutopilotUi(false);
        showStatus('已停止模块一键托管', { prefix: '', syncTitle: true });
        return;
      }
      requestNotifyPermission();
      enableFullAutoSettings();
      saveQueue({
        active: true,
        fullAuto: true,
        scope: q.scope === 'all' && q.modules.length ? 'all' : 'module',
        planUrl: location.href
      });
      syncAutopilotUi(true);
      advancePlan();
    });

    let waited = 0;
    const poll = setInterval(() => {
      const { courses, activities } = scanPlanTasks();
      waited += 500;
      if (!courses.length && !activities.length && waited < 15_000) return;
      clearInterval(poll);
      const q = getQueue();
      if (q.active) {
        syncAutopilotUi(true);
        advancePlan();
      } else {
        syncAutopilotUi(false);
        const todoCourses = courses.filter(c => !c.done).length;
        const todoActs = activities.filter(a => !a.done).length;
        showStatus(`待学课程 ${todoCourses}/${courses.length} · 活动 ${todoActs}/${activities.length}`);
      }
    }, 500);
  }

  // ==================== Level 3: 课程视频页 ====================
  function initVideoPage() {
    const rowSelector = '.course-con li[data-fid]';
    const videoSelector = '.playerContainer[data-ccvideoid] video[id^="cc_"], .playerContainer video:not(#videoopencv)';
    const playerTimeout = 30_000;
    const finishMessage = /^该视频已播放完成，系统已为您停止计时[!！。]?$/;
    const finishButton = /^ok[,，]我知道了[!！。]?$/i;
    const pauseNoticeMessage = /视频暂停，系统已为您停止计时/;
    const verifySuccessToast = /验证码校验成功|校验成功/;
    const verifyFailureToast = /验证码校验失败|请输入正确的验证码|请输入验证码/;

    const qs = new URLSearchParams(location.search);
    const currentCourseKey = qs.get('studyPlanLinkId') || qs.get('courseId') || location.href;
    const courseCode = qs.get('courseCode') || currentCourseKey;

    let timer = null;
    let toastObserver = null;
    let playback = null;
    let previous = null;
    let selection = null;
    let verification = null;
    let quizTransition = null;
    let loadingSince = 0;
    let lastRefreshAt = 0;
    let replayCycles = 0;
    let nativeAutoplay = false;
    let initialSelection = false;
    let lastAutoResumeAt = 0;

    const syncVideoAutopilotUi = () => {
      const active = getQueue().active;
      autopilotBtn.textContent = active ? '停止托管' : '🚀 一键托管';
      autopilotBtn.className = active ? 'danger' : 'success';
      autopilotBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
    };
    syncVideoAutopilotUi();

    function readCourseMinutes() {
      const minEl = document.querySelector('#courseStudyMinutesNumber');
      const bestEl = document.querySelector('#courseStudyBestMinutesNumber');
      if (!minEl || !bestEl) return { minutes: 0, best: 0, tracked: false };
      const minutes = parseFloat(minEl.textContent.trim());
      const best = parseFloat(bestEl.textContent.trim());
      if (!Number.isFinite(minutes) || !Number.isFinite(best) || best <= 0) {
        return { minutes: 0, best: 0, tracked: false };
      }
      return { minutes, best, tracked: true };
    }

    function maybeRefreshStudyTime(force = false) {
      const now = performance.now();
      if (!force && now - lastRefreshAt < 60_000) return;
      const refreshBtn = document.querySelector('.refreshTime, button.refresh-time') ||
        [...document.querySelectorAll('button, a')].find(el => el.textContent.trim() === '刷新学习时间');
      if (refreshBtn && visible(refreshBtn)) {
        lastRefreshAt = now;
        refreshBtn.click();
      }
    }

    function pickReplayRow(videos) {
      if (!videos.length) return null;
      if (videos.length > 1 && /推介片|导学|简介/.test(videos[0].textContent)) {
        return videos[1];
      }
      return videos[0];
    }

    function readNativeAutoplay() {
      try {
        const settings = JSON.parse(sessionStorage.getItem('PROJECTSETINFO'));
        return String(settings?.projectSet?.isVedioAutoPlay) === '1';
      } catch {
        return false;
      }
    }

    function show(message, prefix = '▶', tone = '') {
      showStatus(message, { prefix: timer ? prefix : '', tone, syncTitle: true });
    }

    function classifyVerificationDialog(dialog) {
      if (!dialog) return null;
      if (dialog.querySelector('#codepop2')) return 'codepop2';
      if (dialog.querySelector('#codepop1')) return 'codepop1';
      if (dialog.querySelector('#codepop3')) return 'codepop3';
      if ((dialog.querySelector('#code, #codespan') || dialog.querySelector('input')) &&
          /验证码/.test(dialog.textContent)) {
        return 'generic';
      }
      return null;
    }

    function isPauseNoticeDialog(dialog) {
      if (!dialog || !dialog.matches('.layui-layer.newLayer')) return false;
      if (!dialog.querySelector('#codepop4')) return false;
      if (!pauseNoticeMessage.test(dialog.textContent)) return false;
      const buttons = dialog.querySelectorAll('.layui-layer-btn a');
      return buttons.length === 1 &&
        buttons[0].matches('.layui-layer-btn0') &&
        finishButton.test(buttons[0].textContent.trim()) &&
        visible(buttons[0]);
    }

    // 全自动托管时自动关掉“视频暂停 / 停止计时 / 继续学习”等单按钮提示。
    function isAutoDismissibleNotice(dialog) {
      if (!dialog || !dialog.matches('.layui-layer')) return false;
      const text = (dialog.textContent || '').replace(/\s+/g, ' ');
      if (!/视频暂停|停止计时|继续学习/.test(text)) return false;
      const button = dialog.querySelector('.layui-layer-btn a.layui-layer-btn0') ||
        dialog.querySelector('.layui-layer-btn0');
      return !!button && visible(button) &&
        /^(ok|我知道了|确定|继续)/i.test(button.textContent.trim());
    }

    function inspectToastText(text) {
      if (!verification || !text) return;
      if (verifySuccessToast.test(text)) {
        verification.confirmed = true;
        verification.failed = false;
        captchaAutoState.lastSuccessAt = performance.now();
      } else if (verifyFailureToast.test(text)) {
        verification.failed = true;
        verification.confirmed = false;
      }
    }

    function scanVisibleToasts() {
      if (!verification) return;
      for (const toast of document.querySelectorAll('.layui-layer-msg')) {
        if (visible(toast)) inspectToastText(toast.textContent.trim());
      }
    }

    function startToastObserver() {
      if (toastObserver || !document.body) return;
      toastObserver = new MutationObserver(mutations => {
        if (!verification) return;
        for (const mutation of mutations) {
          for (const node of mutation.addedNodes) {
            if (!(node instanceof Element)) continue;
            if (node.matches('.layui-layer-msg')) {
              inspectToastText(node.textContent.trim());
            }
            for (const toast of node.querySelectorAll('.layui-layer-msg')) {
              inspectToastText(toast.textContent.trim());
            }
          }
        }
      });
      toastObserver.observe(document.body, { childList: true, subtree: true });
    }

    function stopToastObserver() {
      if (!toastObserver) return;
      toastObserver.disconnect();
      toastObserver = null;
    }

    function stop(message, { alert = false, done = false, stopQueue = false } = {}) {
      clearInterval(timer);
      timer = null;
      stopToastObserver();
      playback = null;
      previous = null;
      selection = null;
      verification = null;
      quizTransition = null;
      if (stopQueue) saveQueue({ active: false, fullAuto: false });
      primaryBtn.textContent = '开启连播';
      primaryBtn.setAttribute('aria-pressed', 'false');
      syncVideoAutopilotUi();
      if (statusEl.textContent !== message) statusEl.textContent = message;
      setTone(alert ? 'alert' : done ? 'done' : '');
      document.title = alert
        ? `⚠ ${message} - ${originalTitle}`
        : done
          ? `✓ ${message} - ${originalTitle}`
          : originalTitle;
      if (alert) {
        playAlertTone();
        notifyUser('教师网课程连播：需要处理', message);
      } else if (done) {
        notifyUser('教师网课程连播', message);
      }
    }

    function select(row) {
      const oldVideo = document.querySelector(videoSelector);
      if (oldVideo) previous = { video: oldVideo, source: oldVideo.currentSrc };
      playback = null;
      verification = null;
      loadingSince = performance.now();
      selection = row;
      initialSelection = false;
      show('正在载入视频');
      row.click();
    }

    function finishCourseAndAdvance(rows, doneMessage = '') {
      const settings = getSettings();
      const q = getQueue();
      // Check if an unfinished 课堂小测 (type_6) exists and autoQuiz is enabled (only when queue is active or user enabled quiz assist in queue)
      if (q.active && settings.autoQuiz) {
        const quizRow = rows.find(row => {
          if (!row.classList.contains('type_6')) return false;
          if (row.classList.contains('Learned2')) return false;
          const qKey = `${courseCode}:${row.dataset.fid}`;
          return !q.completedQuizzes.includes(qKey);
        });
        if (quizRow) {
          quizTransition = {
            row: quizRow,
            qKey: `${courseCode}:${quizRow.dataset.fid}`,
            startedAt: performance.now(),
            clickedRow: false,
            checkedClause: false
          };
          show('视频已播完，正在打开课堂小测...');
          quizRow.click();
          quizTransition.clickedRow = true;
          return;
        }
      }

      if (q.active && settings.autoNextCourse) {
        const planNavHref = document.querySelector('a[href*="intoStudentStudy"]')?.href || '';
        const targetPlan = q.planUrl || planNavHref;
        saveQueue({ completedCourses: pushUnique(q.completedCourses, currentCourseKey) });
        if (targetPlan) {
          stop(doneMessage ? `${doneMessage}，正在切换下一门课...` : '本课程已完成，正在返回模块切换下一门课...', { done: true });
          setTimeout(() => {
            if (getQueue().active) location.href = targetPlan;
          }, 1500);
          return;
        }
      }

      stop(doneMessage || '已播放到课程最后一个视频', { done: true });
    }

    function stepQuizTransition() {
      if (!quizTransition) return false;
      if (performance.now() - quizTransition.startedAt > 15_000) {
        quizTransition = null;
        const q = getQueue();
        saveQueue({ completedCourses: pushUnique(q.completedCourses, currentCourseKey) });
        const targetPlan = q.planUrl || document.querySelector('a[href*="intoStudentStudy"]')?.href;
        if (q.active && getSettings().autoNextCourse && targetPlan) {
          stop('课堂小测入口未就绪，已跳过并继续下一门课', { done: true });
          setTimeout(() => { if (getQueue().active) location.href = targetPlan; }, 1200);
        } else {
          stop('未能打开课堂小测，请手动点击「开始测试」', { alert: true });
        }
        return true;
      }
      const clause = document.querySelector('#clause');
      if (clause && !clause.checked && !quizTransition.checkedClause) {
        quizTransition.checkedClause = true;
        clause.click();
      }
      const testLink = document.querySelector('.courseTestBtn a[href*="intoCourseTest"]');
      if (testLink && visible(testLink)) {
        const href = testLink.href;
        saveQueue({
          returnCourseUrl: location.href,
          completedQuizzes: pushUnique(getQueue().completedQuizzes, quizTransition.qKey)
        });
        stop('正在进入课堂小测（DeepSeek 作答）...', { done: true });
        setTimeout(() => { location.href = href; }, 500);
        return true;
      }
      const disabledBtn = document.querySelector('.courseTestBtn button.btn-dis');
      if (disabledBtn && quizTransition.checkedClause && performance.now() - quizTransition.startedAt > 3000) {
        // Already exhausted attempts or test unavailable; mark done and continue
        const q = getQueue();
        saveQueue({
          completedQuizzes: pushUnique(q.completedQuizzes, quizTransition.qKey),
          completedCourses: pushUnique(q.completedCourses, currentCourseKey)
        });
        const targetPlan = q.planUrl || document.querySelector('a[href*="intoStudentStudy"]')?.href;
        quizTransition = null;
        if (q.active && getSettings().autoNextCourse && targetPlan) {
          stop('课堂小测无需作答，正在切换下一门课...', { done: true });
          setTimeout(() => { if (getQueue().active) location.href = targetPlan; }, 1200);
        } else {
          stop('已播放到课程最后一个视频', { done: true });
        }
      }
      return true;
    }

    function update() {
      if (stepQuizTransition()) return;

      const rows = [...document.querySelectorAll(rowSelector)];
      const videos = rows.filter(row => row.classList.contains('type_1'));
      const activeRows = rows.filter(row => row.classList.contains('active'));
      const active = activeRows[0];
      const video = [...document.querySelectorAll(videoSelector)].find(visible);
      const source = video?.currentSrc;

      const dialogs = [...document.querySelectorAll('.layui-layer, dialog[open], [role="dialog"], .problemcon.show')]
        .filter(dialog => !dialog.matches('.layui-layer-msg') && visible(dialog));

      const captchaDialog = dialogs.find(dialog => classifyVerificationDialog(dialog) !== null);
      if (captchaDialog) {
        const kind = classifyVerificationDialog(captchaDialog);
        const hasPlaintext = !!captchaDialog.querySelector('#codespan');
        if (!verification || verification.dialog !== captchaDialog) {
          verification = {
            kind,
            dialog: captchaDialog,
            openedAt: performance.now(),
            confirmed: false,
            failed: false,
            submittedAt: 0,
            pauseDismissedAt: 0,
            alerted: false
          };
          if (getSettings().autoCaptcha && hasPlaintext) {
            show('检测到验证码，正在自动填写', '⏳');
          } else {
            verification.alerted = true;
            playAlertTone();
            notifyUser('教师网课程连播：需要验证码', '请回到课程页手动完成验证，验证通过后将自动继续播放。');
          }
        }
        scanVisibleToasts();
        const autoOn = getSettings().autoCaptcha && hasPlaintext;
        const autoFilled = !verification.confirmed && autoOn && tryAutoFillCaptcha();
        if (autoFilled && captchaAutoState.lastSubmitAt) {
          verification.submittedAt = captchaAutoState.lastSubmitAt;
        } else if (autoOn && !autoFilled && !verification.alerted) {
          verification.alerted = true;
          playAlertTone();
          notifyUser('教师网课程连播：需要验证码', '自动填写未成功，请手动完成验证，通过后将自动继续播放。');
        }
        if (verification.confirmed) {
          show('验证已通过，正在等待弹窗关闭并续播', '⏳', 'done');
        } else if (verification.failed) {
          show(autoOn ? '验证码校验失败，正在自动换码重试…' : '验证码校验失败，请重新输入并提交',
            autoOn ? '⏳' : '⚠', 'alert');
        } else if (verification.kind === 'codepop3') {
          show('请手动确认继续学习，确认后自动续播', '⚠', 'alert');
        } else if (autoFilled) {
          show('已自动填写验证码，等待校验', '⏳');
        } else {
          show('请手动完成验证码，验证通过后自动续播', '⚠', 'alert');
        }
        return;
      }

      if (verification) {
        scanVisibleToasts();
        const sitePlaying = !!(video && !video.paused && !video.ended);
        const recentTrustedSubmit = verification.kind !== 'codepop2' &&
          verification.submittedAt > 0 &&
          performance.now() - verification.submittedAt < 5000;
        const verified = verification.confirmed ||
          (!verification.failed && (sitePlaying || recentTrustedSubmit));

        if (!verified) {
          stop('验证码弹窗已关闭但未确认验证通过，请手动确认后再开启连播', { alert: true });
          return;
        }

        if (dialogs.length === 1 && isPauseNoticeDialog(dialogs[0])) {
          if (!verification.pauseDismissedAt) {
            verification.pauseDismissedAt = performance.now();
            dialogs[0].querySelector('.layui-layer-btn a.layui-layer-btn0').click();
          } else if (performance.now() - verification.pauseDismissedAt > 5000) {
            stop('请关闭暂停提示后手动继续播放', { alert: true });
          }
          return;
        }

        if (dialogs.length > 0 &&
            !(getQueue().active && isAutoDismissibleNotice(dialogs[0]))) {
          stop('请先处理页面提示，再开启连播', { alert: true });
          return;
        }

        verification = null;
        if (playback && video && video === playback.video && video.paused && !video.ended) {
          playback.attempted = false;
        }
      }

      const dialog = dialogs[0];
      if (dialog) {
        const content = dialog.querySelector('.layui-layer-content');
        const buttons = dialog.querySelectorAll('.layui-layer-btn a');
        const confirmation = buttons[0];
        if (dialogs.length === 1 && playback?.endedAt && active === playback.row &&
            playback.video === video && playback.source === source &&
            dialog.matches('.layui-layer.newLayerAnim') &&
            finishMessage.test(content?.textContent.trim() ?? '') &&
            buttons.length === 1 && confirmation.matches('.layui-layer-btn0') &&
            finishButton.test(confirmation.textContent.trim()) && visible(confirmation)) {
          if (!playback.confirmedAt) {
            playback.confirmedAt = performance.now();
            confirmation.click();
          } else if (performance.now() - playback.confirmedAt > 5000) {
            stop('请确认视频播放完成，再开启连播', { alert: true });
          }
        } else if (getQueue().active && isAutoDismissibleNotice(dialog)) {
          const dismissButton = dialog.querySelector('.layui-layer-btn0');
          const dismissedAt = Number(dialog.dataset.tvnAutoDismissedAt || 0);
          if (!dismissedAt) {
            dialog.dataset.tvnAutoDismissedAt = String(performance.now());
            dismissButton.click();
            if (playback) playback.attempted = false;
            show('已自动关闭提示并继续播放', '▶');
            setTimeout(() => {
              const resumed = [...document.querySelectorAll(videoSelector)].find(visible);
              if (resumed && resumed.paused && !resumed.ended) {
                resumed.play().catch(() => {
                  resumed.muted = true;
                  resumed.play().catch(() => {});
                });
              }
            }, 700);
          } else if (performance.now() - dismissedAt > 5000) {
            stop('提示未能自动关闭，请手动处理后再继续', { alert: true });
          }
        } else {
          stop('请先处理页面提示，再开启连播', { alert: true });
        }
        return;
      }

      if (activeRows.length > 1) {
        stop('请在目录中选择一个视频');
        return;
      }
      if (selection && active === selection) selection = null;
      if (selection || !videos.length) {
        if (performance.now() - loadingSince > playerTimeout) {
          stop('视频目录未就绪，请手动选择视频', { alert: true });
        }
        return;
      }
      if (!videos.includes(active)) {
        if (playback) {
          stop('已离开视频，可重新开启连播');
        } else {
          select(videos[0]);
        }
        return;
      }
      if (initialSelection && !document.querySelector('.playerContainer') &&
          performance.now() - loadingSince > 1500) {
        select(active);
        return;
      }

      if (playback && (playback.row !== active || playback.video !== video || playback.source !== source)) {
        previous = playback;
        playback = null;
        loadingSince = performance.now();
      }
      if (!video || !source || (previous?.video === video && previous.source === source)) {
        if (performance.now() - loadingSince > playerTimeout) {
          stop('未载入支持的播放器，请手动播放', { alert: true });
        } else {
          show('正在载入视频');
        }
        return;
      }

      initialSelection = false;
      playback ??= { row: active, video, source, attempted: false, endedAt: 0, confirmedAt: 0 };

      const studyProgress = readCourseMinutes();
      const settings = getSettings();
      const queueActive = getQueue().active;

      if (studyProgress.tracked && settings.finishOnFullMinutes && studyProgress.minutes >= studyProgress.best) {
        finishCourseAndAdvance(rows, `本课已达学时上限 (${studyProgress.minutes}/${studyProgress.best} 分钟)`);
        return;
      }

      if (playback.endedAt) {
        const next = videos[videos.indexOf(active) + 1];
        const elapsed = performance.now() - (playback.confirmedAt || playback.endedAt);
        show('视频已结束，正在等待切换');
        if (elapsed < 900) return;
        if (!next) {
          maybeRefreshStudyTime(true);
          const fresh = readCourseMinutes();
          if (settings.repeatUntilFullMinutes && fresh.tracked && fresh.minutes < fresh.best) {
            const replayRow = pickReplayRow(videos);
            replayCycles++;
            if (replayRow && replayRow !== active) {
              show(`学时未满 (${fresh.minutes}/${fresh.best} 分钟)，自动循环重播第 ${replayCycles} 轮`);
              select(replayRow);
            } else if (replayRow === active && video) {
              playback.endedAt = 0;
              playback.confirmedAt = 0;
              playback.attempted = false;
              video.currentTime = 0;
              show(`学时未满 (${fresh.minutes}/${fresh.best} 分钟)，从头重播补足学时`);
              video.play().catch(() => {});
            } else {
              finishCourseAndAdvance(rows);
            }
          } else {
            finishCourseAndAdvance(rows);
          }
        } else if (nativeAutoplay) {
          if (elapsed > 8000) stop('站点未切换视频，请手动选择下一节', { alert: true });
        } else {
          select(next);
        }
        return;
      }

      if (video.error) {
        stop('视频加载失败，请在播放器中重试', { alert: true });
      } else if (!video.paused) {
        playback.attempted = true;
        maybeRefreshStudyTime(false);
        if (document.hidden) {
          show('页面已隐藏，请保持本窗口可见以继续计时', '⚠', 'alert');
        } else if (studyProgress.tracked) {
          const curIdx = videos.indexOf(active) + 1;
          const label = queueActive ? (getQueue().fullAuto ? '全自动' : '托管中') : '连播已开启';
          const cycleNote = replayCycles > 0 ? ` · 补学第${replayCycles}轮` : '';
          show(`${label} · ${studyProgress.minutes}/${studyProgress.best}分钟 (${curIdx}/${videos.length}${cycleNote})`);
        } else {
          show(queueActive ? (getQueue().fullAuto ? '全自动' : '托管中') : '连播已开启');
        }
      } else if (video.ended || playback.attempted) {
        if (queueActive && !video.ended && getQueue().fullAuto &&
            performance.now() - lastAutoResumeAt > 3000) {
          lastAutoResumeAt = performance.now();
          playback.attempted = false;
          show('全自动 · 检测到视频暂停，正在自动继续播放');
          video.play().catch(() => {
            video.muted = true;
            video.play().catch(() => {});
          });
          return;
        }
        show('点击播放器继续，播完后将切换', '⚠', 'alert');
      } else if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
        playback.attempted = true;
        show('正在启动播放');
        const request = playback;
        video.play().catch(() => {
          if (playback !== request) return;
          if (settings.muteAutoplayFallback && !video.muted) {
            video.muted = true;
            video.play().catch(() => {
              if (playback === request) show('点击播放器开始，播完后将切换', '⚠', 'alert');
            });
          } else {
            show('点击播放器开始，播完后将切换', '⚠', 'alert');
          }
        });
      } else if (performance.now() - loadingSince > playerTimeout) {
        stop('视频未就绪，请在播放器中重试', { alert: true });
      }
    }

    function startPlaybackLoop() {
      nativeAutoplay = readNativeAutoplay();
      initialSelection = true;
      loadingSince = performance.now();
      verification = null;
      quizTransition = null;
      primaryBtn.textContent = '关闭连播';
      primaryBtn.setAttribute('aria-pressed', 'true');
      startToastObserver();
      show('正在查找视频');
      timer = setInterval(update, 250);
      update();
    }

    document.addEventListener('click', event => {
      if (!timer || !event.isTrusted || !verification) return;
      const target = event.target instanceof Element ? event.target : null;
      if (!target || !verification.dialog?.contains(target)) return;
      if (target.closest('.layui-layer-btn0, button[type="submit"], input[type="submit"]')) {
        verification.submittedAt = performance.now();
        verification.failed = false;
      }
    }, true);

    document.addEventListener('ended', event => {
      if (!timer || !event.isTrusted || !playback) return;
      const video = event.target;
      if (video === playback.video && video.ended && video.currentSrc === playback.source &&
          playback.row.matches('.active') && !playback.endedAt) {
        playback.endedAt = performance.now();
      }
    }, true);

    document.addEventListener('visibilitychange', () => {
      if (timer) update();
    });

    primaryBtn.addEventListener('click', () => {
      if (timer) {
        stop('连播已关闭', { stopQueue: true });
        return;
      }
      requestNotifyPermission();
      startPlaybackLoop();
    });

    autopilotBtn.addEventListener('click', () => {
      const curQ = getQueue();
      if (curQ.active) {
        stop('已停止一键托管', { stopQueue: true });
        return;
      }
      requestNotifyPermission();
      enableFullAutoSettings();
      const planNavHref = document.querySelector('a[href*="intoStudentStudy"]')?.href || '';
      saveQueue({
        active: true,
        fullAuto: true,
        scope: curQ.scope === 'all' && curQ.modules.length ? 'all' : 'module',
        planUrl: curQ.planUrl || planNavHref
      });
      syncVideoAutopilotUi();
      if (!timer) startPlaybackLoop();
    });

    // If arriving from an active module queue: check whether we just came back from 课堂小测
    const q = getQueue();
    if (q.active) {
      extraBtn.style.display = 'inline-block';
      extraBtn.textContent = '跳过本课';
      extraBtn.onclick = () => {
        const curQ = getQueue();
        saveQueue({ completedCourses: pushUnique(curQ.completedCourses, currentCourseKey) });
        const targetPlan = curQ.planUrl || document.querySelector('a[href*="intoStudentStudy"]')?.href;
        if (targetPlan) location.href = targetPlan;
      };

      const returnedFromQuiz = q.returnCourseUrl &&
        new URL(q.returnCourseUrl).searchParams.get('courseCode') === courseCode &&
        q.completedQuizzes.some(k => k.startsWith(courseCode + ':'));
      if (returnedFromQuiz && getSettings().autoNextCourse) {
        saveQueue({
          returnCourseUrl: '',
          completedCourses: pushUnique(q.completedCourses, currentCourseKey)
        });
        const targetPlan = q.planUrl || document.querySelector('a[href*="intoStudentStudy"]')?.href;
        if (targetPlan) {
          showStatus('小测已完成，正在返回模块继续下一门课...', { prefix: '✓', tone: 'done', syncTitle: true });
          setTimeout(() => { if (getQueue().active) location.href = targetPlan; }, 1200);
          return;
        }
      }

      // Auto-start playback for queued courses
      setTimeout(() => {
        if (!timer && getQueue().active) startPlaybackLoop();
      }, 1000);
    }
  }

  // ==================== Level 3b: 随堂小测（选择题 DeepSeek 答题） ====================
  function initQuizPage() {
    primaryBtn.textContent = 'DeepSeek 答题';
    const syncQuizAutopilotUi = () => {
      const active = getQueue().active;
      autopilotBtn.style.display = 'inline-block';
      autopilotBtn.textContent = active ? '停止托管' : '🚀 一键托管';
      autopilotBtn.className = active ? 'danger' : 'success';
      autopilotBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
    };
    syncQuizAutopilotUi();
    autopilotBtn.addEventListener('click', () => {
      const q = getQueue();
      if (q.active) {
        saveQueue({ active: false, fullAuto: false });
        syncQuizAutopilotUi();
        showStatus('已停止一键托管', { prefix: '', syncTitle: true });
        return;
      }
      requestNotifyPermission();
      enableFullAutoSettings();
      saveQueue({
        active: true,
        fullAuto: true,
        planUrl: q.planUrl || document.querySelector('a[href*="intoStudentStudy"]')?.href || '',
        returnCourseUrl: q.returnCourseUrl || ''
      });
      syncQuizAutopilotUi();
      solveWithDeepSeek();
    });

    extraBtn.style.display = 'inline-block';
    extraBtn.textContent = '返回课程';
    extraBtn.addEventListener('click', () => {
      const q = getQueue();
      const back = document.querySelector('.result-con a[href*="intoSelectCourseVideo"]')?.href || q.returnCourseUrl || q.planUrl;
      if (back) location.href = back;
    });

    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    let running = false;

    const parseQuestions = () => {
      const items = [...document.querySelectorAll('.question-con .question-list .question-item')];
      return items.map((item, idx) => {
        const stem = (item.querySelector('strong')?.textContent || '').replace(/\s+/g, ' ').trim();
        const inputs = [...item.querySelectorAll('.option input[type="radio"], .option input[type="checkbox"]')];
        const multi = inputs.some(i => i.type === 'checkbox');
        const options = inputs.map((input, optIdx) => {
          const label = input.closest('label') || input.parentElement;
          const hasImg = !!label?.querySelector('img');
          const text = (label?.textContent || '').replace(/\s+/g, ' ').trim();
          return {
            letter: letters[optIdx] || String(optIdx + 1),
            input,
            text: text || (hasImg ? '[图片选项]' : ''),
            hasImg
          };
        });
        return {
          index: idx + 1,
          item,
          stem,
          multi,
          hasImageOption: options.some(o => o.hasImg && !o.text.replace('[图片选项]', '').trim()),
          options
        };
      });
    };

    const submitQuiz = delay => {
      const submitBtn = document.querySelector('.question-con input.submit, .question-con .submit');
      if (!submitBtn) {
        showStatus('未找到「提交答案」按钮，请手动提交', { prefix: '⚠', tone: 'alert', syncTitle: true });
        playAlertTone();
        return false;
      }
      setTimeout(() => {
        submitBtn.click();
        let confirmClicks = 0;
        const confirmTimer = setInterval(() => {
          if (clickVisibleConfirmDialog()) {
            confirmClicks += 1;
            if (confirmClicks >= 2) clearInterval(confirmTimer);
          }
        }, 600);
        setTimeout(() => clearInterval(confirmTimer), 6000);
      }, delay);
      return true;
    };

    const solveWithDeepSeek = async () => {
      if (running) return;
      const questions = parseQuestions();
      if (!questions.length) {
        showStatus('未检测到选择题列表，请等待题目加载', { tone: 'alert' });
        return;
      }
      const s = getSettings();
      if (!s.apiKey) {
        openSettingsModal('请先填写你的 DeepSeek API Key，保存后自动开始作答选择题。', saved => {
          if (saved.apiKey) solveWithDeepSeek();
        });
        return;
      }

      running = true;
      primaryBtn.disabled = true;
      showStatus(`正在调用 DeepSeek 解答 ${questions.length} 道选择题...`, { prefix: '⏳', syncTitle: true });

      try {
        const promptLines = questions.map(q => {
          const kind = q.multi ? '多选题' : '单选题/判断题';
          const opts = q.options.map(o => `${o.letter}. ${o.text}`).join('\n');
          return `第${q.index}题（${kind}）：${q.stem}\n${opts}`;
        }).join('\n\n');

        const raw = await callDeepSeek([
          {
            role: 'system',
            content: '你是严谨的中国中小学教师继续教育课程助教。请根据题目与选项给出最准确的答案。严格只返回一个 JSON 数组，不要输出任何额外文字或解释。格式示例：[{"index":1,"answers":["A"]},{"index":2,"answers":["A","C"]}]。单选题/判断题的 answers 数组只能有 1 个大写字母；多选题可有多个大写字母。'
          },
          {
            role: 'user',
            content: `请作答以下测试题并严格按 JSON 数组返回答案：\n\n${promptLines}`
          }
        ], { temperature: 0.1, maxTokens: 1500 });

        const parsed = extractJsonBlock(raw);
        if (!Array.isArray(parsed)) throw new Error('返回结果不是数组');

        let answeredCount = 0;
        let hasUncertain = false;

        for (const q of questions) {
          if (q.hasImageOption) hasUncertain = true;
          const ansObj = parsed.find(a => Number(a.index) === q.index);
          const picks = Array.isArray(ansObj?.answers)
            ? ansObj.answers.map(x => String(x).trim().toUpperCase().replace(/[^A-Z]/g, '')).filter(Boolean)
            : [];
          if (!picks.length) {
            hasUncertain = true;
            continue;
          }
          // Uncheck previous selections on checkboxes first
          if (q.multi) {
            for (const opt of q.options) {
              if (opt.input.checked) opt.input.click();
            }
          }
          let matched = 0;
          for (const letter of picks) {
            const targetOpt = q.options.find(o => o.letter === letter);
            if (targetOpt) {
              if (!targetOpt.input.checked) targetOpt.input.click();
              matched++;
              if (!q.multi) break;
            }
          }
          if (matched > 0) {
            answeredCount++;
            q.item.style.outline = '1px solid #bfdbfe';
            q.item.style.borderRadius = '6px';
          } else {
            hasUncertain = true;
          }
        }

        const autoSubmit = getSettings().autoSubmitQuiz;
        if (answeredCount < questions.length || hasUncertain) {
          if (autoSubmit) {
            showStatus(`全自动：已填答 ${answeredCount}/${questions.length} 题（含图片/未匹配项），继续提交...`, {
              prefix: '⏳',
              syncTitle: true
            });
            playAlertTone();
            notifyUser('教师网随堂小测', `全自动模式：已填答 ${answeredCount}/${questions.length} 题，正在提交。`);
            submitQuiz(400);
          } else {
            showStatus(`已填答 ${answeredCount}/${questions.length} 题（含图片或未匹配项），请核对后手动提交`, {
              prefix: '⚠',
              tone: 'alert',
              syncTitle: true
            });
            playAlertTone();
            notifyUser('教师网随堂小测', `已填答 ${answeredCount}/${questions.length} 题，请核对后提交。`);
          }
        } else if (autoSubmit) {
          showStatus(`已完成全部 ${answeredCount} 题，正在自动提交...`, { prefix: '▶', tone: 'done', syncTitle: true });
          submitQuiz(600);
        } else {
          showStatus(`已填答全部 ${answeredCount} 题，请核对后点击「提交答案」`, {
            prefix: '✓',
            tone: 'done',
            syncTitle: true
          });
          notifyUser('教师网随堂小测', `DeepSeek 已填答全部 ${answeredCount} 题，请核对后提交。`);
        }
      } catch (err) {
        showStatus(`DeepSeek 答题失败：${err.message.slice(0, 60)}`, { prefix: '⚠', tone: 'alert', syncTitle: true });
        playAlertTone();
      } finally {
        running = false;
        primaryBtn.disabled = false;
      }
    };

    primaryBtn.addEventListener('click', solveWithDeepSeek);

    // Watch for questions loading (and later result screen after submit)
    let autoTriggered = false;
    const watch = setInterval(() => {
      const resultCon = document.querySelector('.result-con');
      if (resultCon && visible(resultCon)) {
        clearInterval(watch);
        const q = getQueue();
        showStatus('随堂小测已提交完成', { prefix: '✓', tone: 'done', syncTitle: true });
        if (q.active) {
          const backLink = resultCon.querySelector('a[href*="intoSelectCourseVideo"]')?.href || q.returnCourseUrl || q.planUrl;
          if (backLink) {
            showStatus('小测已提交，正在返回继续下一门课...', { prefix: '✓', tone: 'done', syncTitle: true });
            setTimeout(() => { if (getQueue().active) location.href = backLink; }, 1500);
          }
        }
        return;
      }

      const questions = parseQuestions();
      if (questions.length && !autoTriggered) {
        autoTriggered = true;
        const q = getQueue();
        if (q.active && getSettings().autoQuiz) {
          solveWithDeepSeek();
        } else {
          showStatus(`检测到 ${questions.length} 道选择题，可点击「DeepSeek 答题」`);
        }
      }
    }, 500);
  }

  // ==================== Level 4: 研修作业 / 文本小作文 ====================
  function initActivityPage() {
    const qs = new URLSearchParams(location.search);
    const actKey = qs.get('activityLinkId') || qs.get('activityId') || qs.get('id') || location.href;

    primaryBtn.textContent = '小作文助手';
    const syncActivityAutopilotUi = () => {
      const active = getQueue().active;
      autopilotBtn.style.display = 'inline-block';
      autopilotBtn.textContent = active ? '停止托管' : '🚀 一键托管';
      autopilotBtn.className = active ? 'danger' : 'success';
      autopilotBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
    };
    syncActivityAutopilotUi();
    autopilotBtn.addEventListener('click', () => {
      const q = getQueue();
      if (q.active) {
        saveQueue({ active: false, fullAuto: false });
        syncActivityAutopilotUi();
        showStatus('已停止一键托管', { prefix: '', syncTitle: true });
        return;
      }
      requestNotifyPermission();
      enableFullAutoSettings();
      saveQueue({
        active: true,
        fullAuto: true,
        planUrl: q.planUrl || document.querySelector('a[href*="intoStudentStudy"]')?.href || ''
      });
      syncActivityAutopilotUi();
      autoRunEssay();
    });

    extraBtn.style.display = 'inline-block';
    extraBtn.textContent = '跳过并返回';

    const returnToPlan = markDone => {
      const q = getQueue();
      if (markDone) {
        saveQueue({ completedActivities: pushUnique(q.completedActivities, actKey) });
      }
      const planTarget = q.planUrl || document.querySelector('a[href*="intoStudentStudy"]')?.href;
      if (planTarget) {
        location.href = planTarget;
      } else {
        showStatus(markDone ? '已标记跳过当前作业，请手动返回学习计划' : '当前作业已处理，请手动返回学习计划', { tone: 'done' });
      }
    };

    extraBtn.addEventListener('click', () => returnToPlan(true));

    const getEditorHandles = () => {
      const form = document.querySelector('form#addJob');
      const titleInput = form?.querySelector('input[name="title"]') || document.querySelector('input[name="title"]');
      const layeditIframe = document.querySelector('.layediter iframe, iframe[id^="LAY_layedit_"]');
      const textarea = document.querySelector('textarea#demo, form#addJob textarea');
      const contentEditable = document.querySelector('[contenteditable="true"]');
      const submitBtn = document.querySelector('#submit');
      const draftBtn = document.querySelector('#submitDraft');
      return { form, titleInput, layeditIframe, textarea, contentEditable, submitBtn, draftBtn };
    };

    const readPromptSummary = () => {
      const pageTitle = (document.querySelector('.act-info h1.title, h1.title')?.textContent || document.title || '研修作业').trim();
      const blocks = [...document.querySelectorAll('.plan-box1, .explain-con, .act-explain, .act-info-item')]
        .filter(el => !el.classList.contains('hide'))
        .map(el => el.textContent.replace(/\s+/g, ' ').trim())
        .filter(Boolean);
      const uniqueText = blocks.join('\n').slice(0, 1800) || `活动标题：${pageTitle}`;
      return { pageTitle, promptText: uniqueText };
    };

    const fillPageEditor = (title, bodyText) => {
      const { titleInput, layeditIframe, textarea, contentEditable } = getEditorHandles();
      if (titleInput && title) {
        titleInput.value = title;
        titleInput.dispatchEvent(new Event('input', { bubbles: true }));
        titleInput.dispatchEvent(new Event('change', { bubbles: true }));
      }
      const html = textToParagraphHtml(bodyText);
      let filledBody = false;
      if (layeditIframe?.contentDocument?.body) {
        layeditIframe.contentDocument.body.innerHTML = html;
        layeditIframe.contentDocument.body.dispatchEvent(new Event('input', { bubbles: true }));
        filledBody = true;
      }
      if (textarea) {
        textarea.value = html || bodyText;
        textarea.dispatchEvent(new Event('input', { bubbles: true }));
        textarea.dispatchEvent(new Event('change', { bubbles: true }));
        filledBody = true;
      }
      if (!filledBody && contentEditable) {
        contentEditable.innerHTML = html;
        contentEditable.dispatchEvent(new Event('input', { bubbles: true }));
        filledBody = true;
      }
      return filledBody;
    };

    const generateEssayDraft = async (pageTitle, promptText, guide) => {
      const raw = await callDeepSeek([
        {
          role: 'system',
          content: '你是中小学教师研修写作助手。请根据作业说明撰写一篇真实、自然、有教学细节的研修作业草稿。请严格返回 JSON 对象：{"title":"作业标题","content":"正文内容，用换行分段，不要使用 Markdown 标题符号或星号"}。'
        },
        {
          role: 'user',
          content: `作业名称：${pageTitle}\n作业说明：${promptText}\n补充要求：${guide || '结构清晰，结合课堂实践，约 600 字'}`
        }
      ], { temperature: 0.7, maxTokens: 2000 });
      let title = pageTitle;
      let content = raw;
      try {
        const obj = extractJsonBlock(raw);
        if (obj?.title) title = String(obj.title).trim();
        if (obj?.content) content = String(obj.content).trim();
      } catch {}
      return { title, content };
    };

    const waitFor = (predicate, timeout) => new Promise(resolve => {
      const startedAt = performance.now();
      const tick = () => {
        let ok = false;
        try { ok = !!predicate(); } catch {}
        if (ok) return resolve(true);
        if (performance.now() - startedAt >= timeout) return resolve(false);
        setTimeout(tick, 350);
      };
      tick();
    });

    let autoEssayRunning = false;

    const autoRunEssay = async () => {
      if (autoEssayRunning) return;
      const q = getQueue();
      if (!q.active) {
        showStatus('请先点击「一键托管」再自动生成作业', { prefix: '⚠', tone: 'alert', syncTitle: true });
        return;
      }
      const settings = getSettings();
      if (!settings.apiKey) {
        showStatus('全自动作业需要 DeepSeek API Key，正在打开配置...', { prefix: '⚠', tone: 'alert', syncTitle: true });
        openSettingsModal('全自动模式需要 DeepSeek API Key 生成并提交研修作业；保存后会自动继续。', saved => {
          if (saved.apiKey) autoRunEssay();
        });
        return;
      }

      autoEssayRunning = true;
      try {
        const ready = await waitFor(() => !!getEditorHandles().submitBtn, 8000);
        if (!ready) throw new Error('未找到作业提交按钮');
        const { pageTitle, promptText } = readPromptSummary();
        showStatus('全自动 · 正在生成研修作业草稿...', '⏳');
        const { title, content } = await generateEssayDraft(pageTitle, promptText, settings.essayPromptExtra || '');
        if (!fillPageEditor(title, content)) throw new Error('未找到富文本编辑器');

        const { submitBtn } = getEditorHandles();
        showStatus('全自动 · 作业已填入，正在提交...', '▶');
        submitBtn.click();
        let confirmClicks = 0;
        const confirmTimer = setInterval(() => {
          if (clickVisibleConfirmDialog()) {
            confirmClicks += 1;
            if (confirmClicks >= 2) clearInterval(confirmTimer);
          }
        }, 700);
        setTimeout(() => clearInterval(confirmTimer), 7000);

        const submitted = await waitFor(() => {
          if (!document.querySelector('form#addJob')) return true;
          return /提交成功|保存成功|操作成功|正在审核/.test(document.body.textContent || '');
        }, 10000);

        if (!submitted) {
          showStatus('全自动 · 已点击提交但未检测到成功提示，请人工确认后再继续', {
            prefix: '⚠', tone: 'alert', syncTitle: true
          });
          playAlertTone();
          notifyUser('教师网研修作业', '自动提交后未检测到成功提示，请打开页面确认。');
          return;
        }

        saveQueue({ completedActivities: pushUnique(getQueue().completedActivities, actKey) });
        showStatus('全自动 · 研修作业已提交，正在返回学习计划...', { prefix: '✓', tone: 'done', syncTitle: true });
        notifyUser('教师网学习助手', '研修作业已自动生成并提交，继续下一项。');
        setTimeout(() => returnToPlan(false), 3000);
      } catch (err) {
        showStatus(`全自动作业失败：${err.message.slice(0, 60)}`, { prefix: '⚠', tone: 'alert', syncTitle: true });
        playAlertTone();
        notifyUser('教师网研修作业', '自动生成或提交失败，请检查 DeepSeek Key、网络或页面结构。');
      } finally {
        autoEssayRunning = false;
      }
    };

    const openEssayChoiceModal = () => {
      const { pageTitle, promptText } = readPromptSummary();
      const s = getSettings();
      const { submitBtn, draftBtn } = getEditorHandles();

      customBody.innerHTML = `
        <div class="modal-header">
          <h2 class="modal-title">文本小作文作业助手 · ${escapeHtml(pageTitle)}</h2>
          <button type="button" class="modal-close" id="tvn-essay-close">×</button>
        </div>
        <div class="prompt-box" id="tvn-essay-prompt">${escapeHtml(promptText)}</div>
        <div class="tabs">
          <button type="button" class="tab-btn active" data-tab="deepseek">🤖 用 DeepSeek 生成草稿</button>
          <button type="button" class="tab-btn" data-tab="paste">📋 自己粘贴 / 手动填写</button>
        </div>
        <div class="modal-msg" id="tvn-essay-msg"></div>
        <div id="tvn-tab-deepseek">
          <div class="field">
            <label for="tvn-essay-guide">补充要求（可选，如学科、年级、字数）</label>
            <input type="text" id="tvn-essay-guide" value="${escapeHtml(s.essayPromptExtra || '')}">
          </div>
          <div class="row" style="margin-bottom:12px">
            <button type="button" id="tvn-gen-essay">生成作业草稿</button>
            <button type="button" class="secondary" id="tvn-open-key-from-essay">⚙ 配置 DeepSeek API</button>
          </div>
        </div>
        <div id="tvn-tab-paste" style="display:none">
          <div class="hint" style="margin-bottom:10px">在下方直接粘贴或编辑你的标题与正文，点击「填入页面编辑器」即可无格式污染地写入富文本编辑器；也可以直接关闭弹窗到原页面手写。</div>
        </div>
        <div class="field">
          <label for="tvn-essay-title">作业标题</label>
          <input type="text" id="tvn-essay-title" placeholder="请输入或由 DeepSeek 生成标题">
        </div>
        <div class="field">
          <label for="tvn-essay-content">作业正文（提交前可自由修改）</label>
          <textarea id="tvn-essay-content" placeholder="生成后的草稿或你自己粘贴的文本会显示在这里..."></textarea>
        </div>
        <div class="modal-footer">
          <button type="button" class="secondary" id="tvn-essay-skip">跳过，继续下一项</button>
          <button type="button" class="secondary" id="tvn-essay-fill">仅填入页面编辑器</button>
          ${draftBtn ? '<button type="button" class="secondary" id="tvn-essay-draft">填入并存草稿</button>' : ''}
          ${submitBtn ? '<button type="button" class="success" id="tvn-essay-submit">填入并提交</button>' : ''}
        </div>`;

      customBackdrop.classList.add('open');

      const msgEl = customBody.querySelector('#tvn-essay-msg');
      const setMsg = (type, text) => {
        msgEl.className = 'modal-msg' + (type ? ' ' + type : '');
        msgEl.textContent = text || '';
      };

      const close = () => customBackdrop.classList.remove('open');
      customBody.querySelector('#tvn-essay-close').onclick = close;

      customBody.querySelectorAll('.tab-btn').forEach(btn => {
        btn.onclick = () => {
          customBody.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b === btn));
          const isDs = btn.dataset.tab === 'deepseek';
          customBody.querySelector('#tvn-tab-deepseek').style.display = isDs ? 'block' : 'none';
          customBody.querySelector('#tvn-tab-paste').style.display = isDs ? 'none' : 'block';
        };
      });

      customBody.querySelector('#tvn-open-key-from-essay').onclick = () => {
        openSettingsModal('配置 DeepSeek API Key 后即可生成作业草稿。');
      };

      customBody.querySelector('#tvn-gen-essay').onclick = async () => {
        const curSettings = getSettings();
        if (!curSettings.apiKey) {
          openSettingsModal('请先填写你的 DeepSeek API Key。');
          return;
        }
        const guide = customBody.querySelector('#tvn-essay-guide').value.trim();
        const genBtn = customBody.querySelector('#tvn-gen-essay');
        genBtn.disabled = true;
        setMsg('info', '正在调用 DeepSeek 生成草稿，请稍候...');
        try {
          const { title, content } = await generateEssayDraft(pageTitle, promptText, guide);
          customBody.querySelector('#tvn-essay-title').value = title;
          customBody.querySelector('#tvn-essay-content').value = content;
          setMsg('ok', '草稿已生成，请审核修改后再决定「填入编辑器」「存草稿」或「提交」。');
        } catch (err) {
          setMsg('err', `生成失败：${err.message}`);
        } finally {
          genBtn.disabled = false;
        }
      };

      const applyEditor = () => {
        const title = customBody.querySelector('#tvn-essay-title').value.trim();
        const body = customBody.querySelector('#tvn-essay-content').value.trim();
        if (!title || !body) {
          setMsg('err', '请先填写或生成标题与正文内容。');
          return false;
        }
        const ok = fillPageEditor(title, body);
        if (!ok) {
          setMsg('err', '未找到页面富文本编辑器，请手动复制上方内容粘贴。');
          return false;
        }
        return true;
      };

      customBody.querySelector('#tvn-essay-fill').onclick = () => {
        if (!applyEditor()) return;
        setMsg('ok', '已填入页面标题与正文，你可以关闭弹窗继续检查或自行提交。');
      };

      const draftAction = customBody.querySelector('#tvn-essay-draft');
      if (draftAction && draftBtn) {
        draftAction.onclick = () => {
          if (!applyEditor()) return;
          close();
          draftBtn.click();
          showStatus('已填入内容并点击存草稿', { tone: 'done' });
        };
      }

      const submitAction = customBody.querySelector('#tvn-essay-submit');
      if (submitAction && submitBtn) {
        submitAction.onclick = () => {
          if (!applyEditor()) return;
          close();
          submitBtn.click();
          saveQueue({ completedActivities: pushUnique(getQueue().completedActivities, actKey) });
          showStatus('已填入内容并提交作业', { prefix: '✓', tone: 'done', syncTitle: true });
          if (getQueue().active) {
            setTimeout(() => returnToPlan(false), 3000);
          }
        };
      }

      customBody.querySelector('#tvn-essay-skip').onclick = () => {
        close();
        returnToPlan(true);
      };
    };

    primaryBtn.addEventListener('click', openEssayChoiceModal);

    // Wait briefly for layedit to initialize, then check whether assignment form exists
    setTimeout(() => {
      const { form } = getEditorHandles();
      const q = getQueue();
      if (!form) {
        showStatus('当前活动无待提交文本表单（可能已提交）', { tone: 'done' });
        if (q.active) {
          setTimeout(() => returnToPlan(true), 1500);
        }
        return;
      }
      if (q.active) {
        syncActivityAutopilotUi();
        if (q.fullAuto && getSettings().autoEssaySubmit) {
          autoRunEssay();
          return;
        }
        playAlertTone();
        notifyUser('教师网研修作业', '视频课程已完成，请选择用 DeepSeek 生成小作文草稿或自己粘贴填写。');
        openEssayChoiceModal();
        return;
      }
      showStatus('待处理文本作业：点「🚀 一键托管」自动生成并提交，或点「小作文助手」手动填写', {
        prefix: '⚠',
        tone: 'alert',
        syncTitle: true
      });
    }, 900);
  }

  // 验证码也可能出现在小测、作业等非视频页；全局低频兜底，未开启时立即返回。
  setInterval(() => {
    try {
      tryAutoFillCaptcha();
    } catch {}
  }, 1200);

  // ==================== Route Dispatcher ====================
  if (isOfficePage) initOfficePage();
  else if (isPlanPage) initPlanPage();
  else if (isVideoPage) initVideoPage();
  else if (isQuizPage) initQuizPage();
  else if (isActivityPage) initActivityPage();
})();
