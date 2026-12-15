/* WebTV WebHome SDK adapter and primary source registry.
   Primary APIs are standard JSON CMS endpoints verified on 2026-12-15.
   The remaining sources stay in the user's original tv.json and can still
   be reached through WebTV's native all-site search. */
(function () {
  "use strict";
  var PRIMARY_SOURCES = [
    { key: "2d50e74976a7802fd673d75738bce50e", name: "量子资源", api: "https://cj.lziapi.com/api.php/provide/vod/from/lzm3u8/" },
    { key: "5df752820b133e0e7b9ba6634e3f7dbb", name: "闪电", api: "https://sdzyapi.com/api.php/provide/vod/" },
    { key: "ef763a837d779012d8451f816f881188", name: "百度", api: "https://api.apibdzy.com/api.php/provide/vod/" }
  ];
  function waitForFm(timeoutMs) {
    if (window.fm) return Promise.resolve(window.fm);
    return new Promise(function (resolve) {
      var done = false;
      var timer = setTimeout(function () { if (!done) { done = true; resolve(null); } }, timeoutMs || 5000);
      window.addEventListener("fmsdk", function () {
        if (!done) { done = true; clearTimeout(timer); resolve(window.fm || null); }
      }, { once: true });
    });
  }
  function makeApiUrl(source, params) {
    var query = [], key;
    for (key in params) if (Object.prototype.hasOwnProperty.call(params, key) && params[key] !== null && params[key] !== undefined && params[key] !== "") {
      query.push(encodeURIComponent(key) + "=" + encodeURIComponent(String(params[key])));
    }
    return source.api + (source.api.indexOf("?") >= 0 ? "&" : "?") + query.join("&");
  }
  function parseBody(body) {
    if (typeof body === "string") {
      try { return JSON.parse(body); } catch (error) { throw new Error("站点返回的不是有效 JSON"); }
    }
    return body || {};
  }
  async function request(url) {
    var fm = await waitForFm(5000);
    if (fm && typeof fm.req === "function") {
      var response = await fm.req(url, { method: "GET", responseType: "json", timeout: 25 });
      if (!response || response.ok !== true) throw new Error((response && response.error) || ("HTTP " + (response ? response.status : "请求失败")));
      return parseBody(response.body);
    }
    if (typeof window.fetch === "function") {
      var browserResponse = await window.fetch(url, { method: "GET" });
      if (!browserResponse.ok) throw new Error("HTTP " + browserResponse.status);
      return parseBody(await browserResponse.text());
    }
    throw new Error("当前环境没有可用的网络请求能力");
  }
  async function history() {
    var fm = await waitForFm();
    if (!fm || typeof fm.history !== "function") return [];
    var result = await fm.history();
    return Array.isArray(result) ? result : [];
  }
  async function search(keyword) {
    var fm = await waitForFm();
    if (!fm || typeof fm.search !== "function") return { ok: false, message: "当前环境未连接 WebTV 原生搜索。" };
    await fm.search(keyword, { direct: true });
    return { ok: true };
  }
  async function openNative(name) {
    var fm = await waitForFm();
    if (!fm || typeof fm[name] !== "function") return { ok: false, message: "当前环境未连接 WebTV 原生功能。" };
    await fm[name]();
    return { ok: true };
  }
  async function playVod(sourceKey, vod) {
    var fm = await waitForFm();
    if (!fm || typeof fm.vod !== "function") throw new Error("请在 WebTV App 的 WebHome 中打开影片");
    await fm.vod(sourceKey, String(vod.vod_id), vod.vod_name || "", vod.vod_pic || "");
  }
  window.WebTVCinemaSDK = {
    sources: PRIMARY_SOURCES,
    ready: waitForFm,
    isNative: function () { return !!(window.fm || window.fongmi || window.fongmiBridge); },
    isTV: function () { return !!(window.fongmiClient && window.fongmiClient.isLeanback); },
    request: request,
    apiUrl: makeApiUrl,
    history: history,
    search: search,
    playVod: playVod,
    openLive: function () { return openNative("openLive"); },
    openKeep: function () { return openNative("openKeep"); },
    openSetting: function () { return openNative("openSetting"); }
  };
})();