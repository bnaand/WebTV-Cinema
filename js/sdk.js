/* WebTV v5.17.14 WebHome SDK adapter.
   Only documented APIs are called. Browser preview uses safe fallbacks. */
(function () {
  "use strict";
  function waitForFm(timeoutMs) {
    if (window.fm) return Promise.resolve(window.fm);
    return new Promise(function (resolve) {
      var done = false;
      var timer = setTimeout(function () { if (!done) { done = true; resolve(null); } }, timeoutMs || 2500);
      window.addEventListener("fmsdk", function () {
        if (!done) { done = true; clearTimeout(timer); resolve(window.fm || null); }
      }, { once: true });
    });
  }
  window.WebTVCinemaSDK = {
    ready: waitForFm,
    isNative: function () { return !!(window.fm || window.fongmi || window.fongmiBridge); },
    isTV: function () { return !!(window.fongmiClient && window.fongmiClient.isLeanback); },
    async history() {
      var fm = await waitForFm();
      if (!fm || typeof fm.history !== "function") return [];
      var result = await fm.history();
      return Array.isArray(result) ? result : [];
    },
    async search(keyword) {
      var fm = await waitForFm();
      if (!fm || typeof fm.search !== "function") return { ok: false, message: "当前是浏览器预览，尚未连接 WebTV 原生搜索。" };
      await fm.search(keyword, { direct: true });
      return { ok: true };
    },
    async openLive() {
      var fm = await waitForFm();
      if (!fm || typeof fm.openLive !== "function") return { ok: false, message: "当前环境未连接 WebTV，直播入口将在 App 内使用。" };
      await fm.openLive(); return { ok: true };
    },
    async openKeep() {
      var fm = await waitForFm();
      if (!fm || typeof fm.openKeep !== "function") return { ok: false, message: "当前环境未连接 WebTV 原生收藏页。" };
      await fm.openKeep(); return { ok: true };
    },
    async openSetting() {
      var fm = await waitForFm();
      if (!fm || typeof fm.openSetting !== "function") return { ok: false, message: "当前环境未连接 WebTV 原生设置页。" };
      await fm.openSetting(); return { ok: true };
    }
  };
})();
