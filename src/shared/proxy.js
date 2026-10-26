/**
 * One-time cleanup for proxy overrides set by older RIX versions.
 * New versions never change browser proxy settings; AI requests follow the browser's current route.
 */
(function (root) {
  'use strict';

  const XAI = (root.XAI = root.XAI || {});
  const P = (XAI.proxy = {});

  P.isAvailable = function isAvailable() {
    const nav = root.navigator || (typeof navigator !== 'undefined' ? navigator : null);
    const ios = !!(nav && (/iPhone|iPad|iPod/i.test(nav.userAgent || '') ||
      (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1)));
    if (ios || typeof chrome === 'undefined') return false;
    const settings = chrome.proxy && chrome.proxy.settings;
    return !!(settings && typeof settings.clear === 'function');
  };

  P.clearLegacyOverride = async function clearLegacyOverride() {
    if (!P.isAvailable()) return { ok: true, skipped: true };
    try {
      // ChromeSetting.clear releases this extension's value and restores the prior browser setting.
      await chrome.proxy.settings.clear({});
      return { ok: true };
    } catch (error) {
      return { ok: false, message: String((error && error.message) || error) };
    }
  };
})(typeof window !== 'undefined' ? window : self);