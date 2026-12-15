(function () {
  "use strict";
  var sdk = window.WebTVCinemaSDK;
  var toastEl = document.getElementById("toast");
  var toastTimer = null;
  var state = { sourceIndex: 0, classes: [], typeId: "", page: 1, keyword: "", busy: false, hasMore: false };
  function toast(message) {
    toastEl.textContent = message; toastEl.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 2800);
  }
  function escapeHtml(value) {
    return String(value === null || value === undefined ? "" : value).replace(/[&<>"']/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c];
    });
  }
  function safeImage(value) {
    var url = String(value || "");
    if (!/^https?:\/\//i.test(url)) return "";
    try {
      var fm = window.fm;
      if (fm && typeof fm.res === "function") return fm.res(url);
    } catch (error) {}
    return url;
  }
  function currentSource() { return sdk.sources[state.sourceIndex]; }
  function showStatus(message, isError) {
    var el = document.getElementById("catalog-status");
    el.textContent = message;
    el.className = isError ? "catalog-status error" : "catalog-status";
  }
  function renderSourceOptions() {
    var select = document.getElementById("source-select");
    select.innerHTML = sdk.sources.map(function (source, index) {
      return '<option value="' + index + '">' + escapeHtml(source.name) + '</option>';
    }).join("");
  }
  function renderCategories() {
    var host = document.getElementById("category-tabs");
    var visible = state.classes.filter(function (item) {
      var name = String(item.type_name || "");
      return !/伦理|写真|热舞|三级|擦边/.test(name);
    });
    var main = visible.filter(function (item) {
      return Number(item.type_pid || 0) === 0 && /电影|连续剧|电视剧|动漫|综艺|少儿|儿童/.test(String(item.type_name || ""));
    });
    if (!main.length) main = visible.slice(0, 8);
    var html = '<button class="category-tab' + (!state.typeId ? ' active' : '') + '" data-type="">最新</button>';
    main.forEach(function (item) {
      html += '<button class="category-tab' + (String(item.type_id) === String(state.typeId) ? ' active' : '') + '" data-type="' + escapeHtml(item.type_id) + '">' + escapeHtml(item.type_name) + '</button>';
    });
    host.innerHTML = html;
    host.querySelectorAll("[data-type]").forEach(function (button) {
      button.addEventListener("click", function () {
        state.typeId = button.getAttribute("data-type");
        state.keyword = "";
        state.page = 1;
        renderCategories();
        loadVideos(false);
      });
    });
  }
  function renderMovies(items, append) {
    var host = document.getElementById("movie-grid");
    var html = items.map(function (item) {
      var title = escapeHtml(item.vod_name || "未命名影片");
      var remark = escapeHtml(item.vod_remarks || item.type_name || "");
      var pic = safeImage(item.vod_pic);
      var image = pic ? '<img loading="lazy" src="' + escapeHtml(pic) + '" alt="' + title + '">' : '<div class="poster-placeholder">WEBTV</div>';
      return '<button class="movie-card" type="button" data-vod-id="' + escapeHtml(item.vod_id) + '" data-vod-title="' + title + '" data-vod-pic="' + escapeHtml(item.vod_pic || "") + '">' +
        '<span class="movie-poster">' + image + '</span><span class="movie-title">' + title + '</span><span class="movie-remark">' + remark + '</span></button>';
    }).join("");
    if (append) host.insertAdjacentHTML("beforeend", html); else host.innerHTML = html;
    host.querySelectorAll(".movie-card").forEach(function (card) {
      if (card.getAttribute("data-bound") === "1") return;
      card.setAttribute("data-bound", "1");
      card.addEventListener("click", function () {
        var item = { vod_id: card.getAttribute("data-vod-id"), vod_name: card.getAttribute("data-vod-title"), vod_pic: card.getAttribute("data-vod-pic") };
        sdk.playVod(currentSource().key, item).catch(function (error) { toast(error.message || "无法打开影片"); });
      });
    });
  }
  function responseList(data) {
    if (!data || typeof data !== "object") return [];
    if (Array.isArray(data.list)) return data.list;
    if (data.data && Array.isArray(data.data.list)) return data.data.list;
    return [];
  }
  function responseClasses(data) {
    if (data && Array.isArray(data.class)) return data.class;
    if (data && data.data && Array.isArray(data.data.class)) return data.data.class;
    return [];
  }
  async function loadVideos(append) {
    if (state.busy) return;
    state.busy = true;
    document.getElementById("catalog-refresh").disabled = true;
    document.getElementById("load-more").disabled = true;
    var source = currentSource();
    var params = { ac: "videolist", pg: state.page };
    if (state.typeId) params.t = state.typeId;
    if (state.keyword) params.wd = state.keyword;
    showStatus("正在从「" + source.name + "」读取影片目录…");
    try {
      var data = await sdk.request(sdk.apiUrl(source, params));
      var list = responseList(data);
      if (!append) {
        state.classes = responseClasses(data);
        renderCategories();
      }
      renderMovies(list, append);
      var pageCount = Number(data.pagecount || (data.data && data.data.pagecount) || 1);
      state.hasMore = state.page < pageCount && list.length > 0;
      document.getElementById("load-more").hidden = !state.hasMore;
      document.getElementById("source-status").textContent = "目录已响应";
      showStatus(list.length ? "已加载 " + list.length + " 条影片记录。点击海报可进入 WebTV 原生详情与播放。" : "这个分类暂时没有返回影片。");
      if (!list.length && !append) document.getElementById("movie-grid").innerHTML = "";
    } catch (error) {
      if (!append) document.getElementById("movie-grid").innerHTML = "";
      document.getElementById("source-status").textContent = "请求失败";
      showStatus("读取失败：" + (error.message || "未知错误") + "。可切换数据源，或使用 WebTV 原生搜索。", true);
      document.getElementById("load-more").hidden = true;
    } finally {
      state.busy = false;
      document.getElementById("catalog-refresh").disabled = false;
      document.getElementById("load-more").disabled = false;
    }
  }
  async function initializeCatalog() {
    var native = await sdk.ready(5000);
    if (!native) {
      document.getElementById("source-status").textContent = "浏览器预览";
      showStatus("浏览器预览不具备 WebTV 原生网络层。请在 WebTV App 内打开此 WebHome，才能读取站点目录。");
      return;
    }
    state.page = 1;
    loadVideos(false);
  }
  function openSearch(prefill) {
    var overlay = document.getElementById("search-overlay");
    overlay.hidden = false;
    var input = document.getElementById("search-input");
    input.value = prefill || "";
    setTimeout(function () { input.focus(); }, 30);
  }
  function formatProgress(item) {
    var pos = Number(item.position), dur = Number(item.duration);
    if (!(dur > 0) || !(pos >= 0)) return 0;
    return Math.max(0, Math.min(100, Math.round(pos / dur * 100)));
  }
  function renderHistory(items) {
    var host = document.getElementById("history-list");
    if (!items.length) {
      host.innerHTML = '<div class="empty-state"><div class="empty-icon">▷</div><h3>还没有观看记录</h3><p>开始观看后，最近播放内容会显示在这里。</p></div>';
      return;
    }
    host.innerHTML = items.slice(0, 6).map(function (item) {
      var title = escapeHtml(item.vodName || "未命名影片");
      var remark = escapeHtml(item.vodRemarks || "播放记录");
      var pic = safeImage(item.vodPic);
      var progress = formatProgress(item);
      return '<article class="history-card">' + (pic ? '<img class="history-poster" src="' + escapeHtml(pic) + '" alt="">' : '<div class="history-poster"></div>') +
        '<div class="history-info"><strong>' + title + '</strong><small>' + remark + '</small><div class="progress"><span style="width:' + progress + '%"></span></div><small>' + (progress ? "已观看 " + progress + "%" : "最近观看") + '</small></div></article>';
    }).join("");
  }
  async function refreshHistory() {
    try {
      var items = await sdk.history();
      renderHistory(items);
      if (!sdk.isNative()) toast("浏览器预览模式：连接 WebTV 后可读取真实历史。");
    } catch (error) { console.error("[WebTV Cinema] history", error); }
  }

  renderSourceOptions();
  document.getElementById("source-select").addEventListener("change", function () {
    state.sourceIndex = Number(this.value) || 0;
    state.typeId = ""; state.keyword = ""; state.page = 1;
    loadVideos(false);
  });
  document.getElementById("catalog-refresh").addEventListener("click", function () { state.page = 1; loadVideos(false); });
  document.getElementById("load-more").addEventListener("click", function () { if (state.hasMore && !state.busy) { state.page += 1; loadVideos(true); } });
  document.getElementById("search-toggle").addEventListener("click", function () { openSearch(""); });
  document.getElementById("nav-search").addEventListener("click", function () { openSearch(""); });
  document.getElementById("search-close").addEventListener("click", function () { document.getElementById("search-overlay").hidden = true; });
  document.getElementById("search-overlay").addEventListener("click", function (event) { if (event.target.id === "search-overlay") event.currentTarget.hidden = true; });
  document.getElementById("search-form").addEventListener("submit", function (event) {
    event.preventDefault();
    var keyword = document.getElementById("search-input").value.trim();
    if (!keyword) { toast("请先输入搜索关键词。"); return; }
    state.keyword = keyword; state.typeId = ""; state.page = 1;
    document.getElementById("search-overlay").hidden = true;
    document.getElementById("catalog-section").scrollIntoView({ behavior: "smooth" });
    loadVideos(false);
  });
  document.getElementById("native-search").addEventListener("click", function () {
    var keyword = document.getElementById("search-input").value.trim();
    if (!keyword) { toast("请先输入搜索关键词。"); return; }
    sdk.search(keyword).then(function (result) { if (result && result.ok === false) toast(result.message); }).catch(function (error) { toast(error.message || "原生搜索失败"); });
  });
  document.getElementById("settings-button").addEventListener("click", function () { sdk.openSetting().then(function (r) { if (r && !r.ok) toast(r.message); }); });
  document.getElementById("live-button").addEventListener("click", function () { sdk.openLive().then(function (r) { if (r && !r.ok) toast(r.message); }); });
  document.getElementById("nav-live").addEventListener("click", function () { sdk.openLive().then(function (r) { if (r && !r.ok) toast(r.message); }); });
  document.getElementById("nav-keep").addEventListener("click", function () { sdk.openKeep().then(function (r) { if (r && !r.ok) toast(r.message); }); });
  document.getElementById("history-refresh").addEventListener("click", refreshHistory);
  document.getElementById("explore-button").addEventListener("click", function () { document.getElementById("catalog-section").scrollIntoView({ behavior: "smooth" }); });
  document.querySelectorAll("[data-quick-category]").forEach(function (button) {
    button.addEventListener("click", function () { openSearch(button.getAttribute("data-quick-category")); });
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" || event.key === "Backspace") {
      var overlay = document.getElementById("search-overlay");
      if (!overlay.hidden) { overlay.hidden = true; event.preventDefault(); }
    }
  });
  window.addEventListener("fmsdk", function () { initializeCatalog(); refreshHistory(); }, { once: true });
  window.addEventListener("fmresume", function () { initializeCatalog(); refreshHistory(); });
  refreshHistory();
  initializeCatalog();
})();