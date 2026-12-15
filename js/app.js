(function () {
  "use strict";
  var sdk = window.WebTVCinemaSDK;
  var toastEl = document.getElementById("toast");
  var toastTimer;
  function toast(message) {
    toastEl.textContent = message; toastEl.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 2600);
  }
  function openSearch(prefill) {
    var overlay = document.getElementById("search-overlay"), input = document.getElementById("search-input");
    overlay.hidden = false; input.value = prefill || ""; setTimeout(function () { input.focus(); }, 30);
  }
  async function runNative(action) {
    try { var result = await action(); if (result && result.ok === false) toast(result.message); }
    catch (error) { console.error("[WebTV Cinema]", error); toast("操作失败：" + (error && error.message ? error.message : "请检查 WebTV 连接")); }
  }
  function formatProgress(item) {
    var pos = Number(item.position), dur = Number(item.duration);
    if (!(dur > 0) || !(pos >= 0)) return 0;
    return Math.max(0, Math.min(100, Math.round(pos / dur * 100)));
  }
  function renderHistory(items) {
    var host = document.getElementById("history-list");
    if (!items.length) {
      host.innerHTML = '<div class="empty-state"><div class="empty-icon">▷</div><h3>还没有观看记录</h3><p>导入点播配置并开始观看后，最近播放内容会显示在这里。</p></div>'; return;
    }
    host.innerHTML = items.slice(0, 6).map(function (item) {
      var title = escapeHtml(item.vodName || "未命名影片"), remark = escapeHtml(item.vodRemarks || "播放记录");
      var pic = safeUrl(item.vodPic), progress = formatProgress(item);
      return '<article class="history-card">' +
        (pic ? '<img class="history-poster" src="' + pic + '" alt="">' : '<div class="history-poster"></div>') +
        '<div class="history-info"><strong>' + title + '</strong><small>' + remark + '</small>' +
        '<div class="progress"><span style="width:' + progress + '%"></span></div>' +
        '<small>' + (progress ? "已观看 " + progress + "%" : "最近观看") + '</small></div></article>';
    }).join("");
  }
  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c];
    });
  }
  function safeUrl(value) {
    try { var url = new URL(String(value || ""), location.href); return (url.protocol === "http:" || url.protocol === "https:") ? escapeHtml(url.href) : ""; }
    catch (_) { return ""; }
  }
  async function refreshHistory() {
    try {
      var items = await sdk.history(); renderHistory(items);
      if (!sdk.isNative()) toast("浏览器预览模式：连接 WebTV 后可读取真实历史。");
    } catch (error) { console.error("[WebTV Cinema] history", error); toast("读取观看记录失败，请检查 WebTV 版本和配置。"); }
  }
  document.getElementById("search-toggle").addEventListener("click", function () { openSearch(""); });
  document.getElementById("nav-search").addEventListener("click", function () { openSearch(""); });
  document.getElementById("search-close").addEventListener("click", function () { document.getElementById("search-overlay").hidden = true; });
  document.getElementById("search-overlay").addEventListener("click", function (event) { if (event.target.id === "search-overlay") event.currentTarget.hidden = true; });
  document.getElementById("search-form").addEventListener("submit", function (event) {
    event.preventDefault(); var keyword = document.getElementById("search-input").value.trim();
    if (!keyword) { toast("请先输入搜索关键词。"); return; }
    runNative(function () { return sdk.search(keyword); });
  });
  document.getElementById("settings-button").addEventListener("click", function () { runNative(function () { return sdk.openSetting(); }); });
  document.getElementById("live-button").addEventListener("click", function () { runNative(function () { return sdk.openLive(); }); });
  document.getElementById("nav-live").addEventListener("click", function () { runNative(function () { return sdk.openLive(); }); });
  document.getElementById("nav-keep").addEventListener("click", function () { runNative(function () { return sdk.openKeep(); }); });
  document.getElementById("history-refresh").addEventListener("click", refreshHistory);
  document.getElementById("explore-button").addEventListener("click", function () { openSearch(""); });
  document.querySelectorAll("[data-search]").forEach(function (button) { button.addEventListener("click", function () { openSearch(button.getAttribute("data-search")); }); });
  document.getElementById("kids-button").addEventListener("click", function () { openSearch("儿童"); });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" || event.key === "Backspace") {
      var overlay = document.getElementById("search-overlay");
      if (!overlay.hidden) { overlay.hidden = true; event.preventDefault(); }
    }
  });
  window.addEventListener("fmsdk", refreshHistory, { once: true });
  window.addEventListener("fmresume", refreshHistory);
  refreshHistory();
})();
