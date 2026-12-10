/**
 * 入口：事件绑定与生命周期管理。
 *
 * 监听目标：
 *  1. 弹层打开时自动弹出 AI 面板（核心）
 *  2. X 是 SPA，弹层节点会被 React 反复重建 —— 用轮询 + 节点身份比对来感知
 */
(function (root) {
  'use strict';

  const XAI = (root.XAI = root.XAI || {});
  const U = XAI.utils;
  const D = XAI.detector;
  const P = XAI.panel;
  const T = (source, values) => XAI.i18n ? XAI.i18n.t(source, values) :
    source.replace(/\{(\w+)\}/g, (match, key) => values && values[key] !== undefined ? values[key] : match);

  if (!U.isXDomain()) return;
  if (window.__xaiInited) return; // 防重复注入
  window.__xaiInited = true;

  let cfg = XAI.defaults;
  let lastComposer = null; // 记录上一次的弹层节点，识别「新开/重开」
  let replyClick = null; // 一次性兜底，只供紧接着打开的回复弹层消费
  let pendingOpenTimer = 0;
  let watcherRevision = 0;
  let lastDetectionSignature = '';

  function debugLog(stage, details) {
    if (!cfg.debug) return;
    console.info('[RIX diagnostic]', stage, details || {});
  }
  XAI.debugLog = debugLog;

  /* ------------------------------------------------------------------ *
   * 初始化
   * ------------------------------------------------------------------ */

  async function init() {
    cfg = await XAI.getConfig();
    refreshLocale();
    debugLog('content-script-initialized', {
      hostname: location.hostname,
      enabled: cfg.enabled,
      userAgent: navigator.userAgent,
    });

    // SPA 路由切换后配置可能变了
    if (chrome.storage && chrome.storage.onChanged && typeof chrome.storage.onChanged.addListener === 'function') {
      chrome.storage.onChanged.addListener(async (changes, area) => {
        if (area === 'local' && changes[XAI.storageKey]) {
          cfg = changes[XAI.storageKey].newValue || XAI.defaults;
          Promise.resolve().then(refreshLocale);
          applyEnabled();
        }
      });
    } else {
      debugLog('storage-change-listener-unavailable');
    }

    document.addEventListener('click', onClick, true);

    applyEnabled();
    startWatcher();
  }

  function applyEnabled() {
    if (!cfg.enabled) {
      invalidatePendingOpen();
      lastComposer = null;
      replyClick = null;
      P.close();
    }
  }

  function refreshLocale() {
    if (XAI.i18n && !P.isOpen()) XAI.i18n.setLocale(cfg.uiLang || 'auto');
  }

  function invalidatePendingOpen() {
    watcherRevision++;
    if (pendingOpenTimer) clearTimeout(pendingOpenTimer);
    pendingOpenTimer = 0;
  }

  /* ------------------------------------------------------------------ *
   * 弹层监听（核心）
   * ------------------------------------------------------------------ */

  function startWatcher() {
    // 与 detector 的编辑器选择器保持一致；本地常量而非 D.SEL，
    // 避免测试环境（detector 被 mock）下 D.SEL 未定义导致 watcher 崩溃。
    const EDITOR_SELECTOR = [
      '[data-testid="tweetTextarea_0"]',
      '[data-testid="tweetTextarea_1"]',
      'div[role="textbox"][contenteditable="true"]',
      'div[DraftEditor-editor][contenteditable="true"]',
      'div[contenteditable="true"][role="textbox"]',
    ].join(',');
    // 用 400ms 轮询足够灵敏且开销极低；
    // MutationObserver 在 X 这种全量重渲染页面上会被淹没，得不偿失。
    setInterval(() => {
      if (!cfg.enabled) return;
      const detectedComposer = D.findComposer();
      const editorCount = document.querySelectorAll(EDITOR_SELECTOR).length;
      const dialogCount = document.querySelectorAll('[role="dialog"], [data-testid="sheetDialog"]').length;
      const editor = detectedComposer && detectedComposer.editor;
      const dialog = detectedComposer && detectedComposer.dialog;
      // 测试环境的 composer/editor 可能是普通 mock 对象（无 getAttribute），
      // 签名与日志只对真实 DOM 元素取属性。
      const isEl = (el) => !!(el && typeof el.getAttribute === 'function');
      const attr = (el, name) => (isEl(el) ? (el.getAttribute(name) || '') : '');
      const detectionSignature = detectedComposer
        ? `composer:${detectedComposer.isReply}:${attr(editor, 'data-testid')}:${attr(dialog, 'data-testid')}`
        : `none:${editorCount}:${dialogCount}`;
      if (detectionSignature !== lastDetectionSignature) {
        lastDetectionSignature = detectionSignature;
        if (isEl(editor) || isEl(dialog)) {
          debugLog('composer-detection', {
            found: !!detectedComposer,
            isReply: !!(detectedComposer && detectedComposer.isReply),
            editorCount,
            dialogCount,
            editorTag: editor && editor.tagName,
            editorTestId: attr(editor, 'data-testid'),
            editorRole: attr(editor, 'role'),
            editorContentEditable: attr(editor, 'contenteditable'),
            dialogTag: dialog && dialog.tagName,
            dialogRole: attr(dialog, 'role'),
            dialogTestId: attr(dialog, 'data-testid'),
          });
        }
      }
      const hasFreshReplyClick = replyClick && replyClick.expiresAt >= Date.now();
      // 移动版 X 的回复弹层有时不带可识别的 aria-label 或上下文条；
      // 紧随已确认的原生回复按钮出现的弹层，可用这次点击作为回复类型证据。
      const knownOpenDialog = detectedComposer && detectedComposer.dialog && P.isOpenFor(detectedComposer.dialog);
      const composer = detectedComposer && detectedComposer.dialog && !detectedComposer.isReply &&
        (hasFreshReplyClick || knownOpenDialog)
        ? Object.assign({}, detectedComposer, { isReply: true })
        : detectedComposer;

      // 只跟真实回复容器走：支持 role=dialog 弹层和 Orion iOS 的整页 compose；
      // 时间线顶部的内联编辑器不算。
      // 否则发完评论回到列表页，弹层关闭 -> 内联编辑器被当成「新弹层」，
      // 会误开面板并自动生成（2026-10-17 用户实测踩中）
      if (!composer || !composer.dialog || !composer.isReply) {
        if (lastComposer) {
          invalidatePendingOpen();
          lastComposer = null;
          replyClick = null;
          if (P.isOpen()) P.close();
        }
        if (composer && composer.dialog && !composer.isReply) {
          replyClick = null;
          if (P.isOpen()) P.close();
        }
        if (replyClick && Date.now() > replyClick.expiresAt) replyClick = null;
        return;
      }

      // 弹层节点变了 → 认为是新开的一次发帖
      const node = composer.dialog || composer.editor;
      if (node !== lastComposer) {
        invalidatePendingOpen();
        lastComposer = node;
        const revision = watcherRevision;
        const fallback = replyClick;

        // 弹层刚挂上，React 可能还没渲染完推文内容，等一拍再提取
        pendingOpenTimer = setTimeout(async () => {
          pendingOpenTimer = 0;
          if (!cfg.enabled || revision !== watcherRevision) return;
          let fresh = D.findComposer();
          if (fresh && fresh.dialog && !fresh.isReply && fallback && fallback.expiresAt >= Date.now()) {
            fresh = Object.assign({}, fresh, { isReply: true });
          }
          if (!fresh || !fresh.isReply || fresh.dialog !== node) {
            if (replyClick === fallback) replyClick = null;
            return;
          }

          let tweet = D.extractTargetTweet(fresh);
          if (!tweet && fallback && fallback.expiresAt >= Date.now()) tweet = fallback.tweet;
          // 读不到回复对象且没有回复按钮点击兜底：不开空面板。
          // 260ms 内 React 可能还没渲染完推文，重置 lastComposer 让下个轮询周期重试，
          // 推文一旦可提取即正常开面板（Orion/移动端的 replyClick 兜底链路不受影响）。
          if (!tweet) {
            lastComposer = null;
            return;
          }
          try {
            const opened = await P.open(fresh, tweet);
            debugLog('panel-open-result', {
              opened,
              isReply: !!fresh.isReply,
              hasTweet: !!tweet,
              hasEditor: !!fresh.editor,
            });
            if (opened) {
              if (tweet && replyClick === fallback) replyClick = null;
              P.autoGenerate();
            } else if (replyClick === fallback && fallback && fallback.expiresAt < Date.now()) {
              replyClick = null;
            }
          } catch (e) {
            debugLog('panel-open-error', { message: String(e && e.message || e) });
            U.toast(T('打开回复面板失败：{error}', { error: String(e.message || e) }), 'err');
          }
        }, 260);
      } else if (P.isOpen()) {
        const hint = hasFreshReplyClick ? replyClick.tweet : null;
        P.refreshTarget(composer, hint);
      }
    }, 400);
  }

  /* ------------------------------------------------------------------ *
   * 点击：缓存被回复推文 + 快捷键
   * ------------------------------------------------------------------ */

  function onClick(e) {
    if (!cfg.enabled) return;

    // 缓存点击「回复」时所在的时间线推文，作为兜底数据源
    if (D.isReplyButton(e.target)) {
      const art = D.findTweetArticle(e.target);
      const t = D.extractTweetFromArticle(art);
      replyClick = t ? { tweet: t, expiresAt: Date.now() + 10000 } : null;
      debugLog('reply-button-click', {
        testId: e.target.closest('[data-testid]') && e.target.closest('[data-testid]').getAttribute('data-testid'),
        label: e.target.getAttribute('aria-label'),
        articleFound: !!art,
        tweetFound: !!t,
      });
      return;
    }

    // 快捷键：Esc 关面板已在 panel.js 处理
  }

  /* ------------------------------------------------------------------ */

  init().catch((error) => {
    console.error('[RIX] content initialization failed', error);
    debugLog('content-initialization-error', { message: String(error && error.message || error) });
  });
})(typeof window !== 'undefined' ? window : self);
