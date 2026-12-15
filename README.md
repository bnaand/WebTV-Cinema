# WebTV-Cinema

WebTV WebHome 首页，当前接入 WebTV 原生 SDK 与 3 个优先 JSON 点播站点。

## 当前实现
- 响应式深色影视首页，适配 Android 手机与宽屏。
- 真实目录：通过 WebTV Native SDK 的 `fm.req(url, options)` 请求站点 JSON API。
- 主要数据源：量子资源、闪电、百度（均为用户原始 tv.json 中的 type:1 JSON API）。
- 分类浏览：从站点 API 返回的 `class` 字段动态生成分类；读取 `list`、`pagecount`。
- 站内搜索：对当前主要站点发送 `wd` 搜索。
- 全站搜索：通过 `fm.search(keyword, { direct: true })` 交给 WebTV 原生搜索，仍可使用用户完整配置中的其他站点。
- 播放：点击影片后调用 `fm.vod(siteKey, vodId, title, pic)`，交给 WebTV 原生详情/播放链路。
- 最近观看：调用 `fm.history()`。
- 直播、收藏、设置：调用 WebTV 原生入口。

## 主要站点
| 名称 | 配置 key | API |
|---|---|---|
| 量子资源 | `2d50e74976a7802fd673d75738bce50e` | `https://cj.lziapi.com/api.php/provide/vod/from/lzm3u8/` |
| 闪电 | `5df752820b133e0e7b9ba6634e3f7dbb` | `https://sdzyapi.com/api.php/provide/vod/` |
| 百度 | `ef763a837d779012d8451f816f881188` | `https://api.apibdzy.com/api.php/provide/vod/` |

这三个 API 的 `?ac=list` JSON 响应已于 2026-12-15 检查，能返回 `list` 与 `class` 字段。不同时间、网络或站点策略可能导致后续不可用；页面会显示错误并允许切换数据源。

## 其他站点
没有把其余站点 API 全部复制进网页代码。它们仍保留在用户原始 Gitee `tv.json` 中，网页的“使用 WebTV 搜索全部已配置站点”入口会调用原生搜索，使用 WebTV 已导入配置中的站点。原始 Gitee 文件不会被本项目修改。

## 浏览器预览与 WebTV 运行
直接浏览器打开 GitHub Pages 只能预览界面。多数站点不允许跨域，浏览器预览可能无法加载数据。请在 WebTV App 内，以 WebHome 方式打开时测试，网页将通过 Native `fm.req()` 请求数据。

## SDK 接口依据
依据 WebTV 官方 `webhome-devkit` 文档：
- `fm.req(url, options)`：Native OkHttp JSON 请求，返回 `{ ok, status, body, error }`。
- `fm.vod(siteKey, vodId, title, pic)`：打开配置中对应 CSP/API 站点的原生详情/播放链路。
- `fm.search(keyword, { direct: true })`：原生全站搜索。
- `fm.history()`、`fm.openLive()`、`fm.openKeep()`、`fm.openSetting()`。

官方文档：<https://github.com/motao123/webtv/tree/main/webhome-devkit>

## WebTV 配置要求
WebHome 页面必须配置在 WebTV 支持的站点对象的 `homePage` 字段上。不要把普通 JSON API 站点直接改成 Spider，也不要替换用户现有点播站点。需按当前 WebTV 版本支持的方式单独添加 WebHome 入口，再将此 Pages URL 填入 `homePage`。

## 尚未实现
- 飞牛 NAS：等待实际媒体服务地址、协议与认证方式。
- 电视遥控器实机焦点优化：需在目标电视设备中验证。
- 自动探测 50 个源：目前只提供 3 个主要源；其余源由 WebTV 原生搜索保留备用。
