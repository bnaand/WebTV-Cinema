# WebTV-Cinema

手机优先的独立 WebHome 首页初版，面向 WebTV v5.17.14。

## 当前实现
- 响应式首页布局：手机优先，宽屏自动扩展。
- 搜索入口：调用文档定义的 `fm.search(keyword, { direct: true })`。
- 最近观看：调用 `fm.history()`，使用文档定义的 `vodName`、`vodPic`、`vodRemarks`、`position`、`duration` 字段。
- 原生直播、收藏、设置入口：分别调用 `fm.openLive()`、`fm.openKeep()`、`fm.openSetting()`。
- 监听 `fmsdk` 和 `fmresume` 事件刷新历史。
- 浏览器预览时显示空状态，不伪造影片或播放地址。

## 本地预览
直接用浏览器打开 `index.html` 即可预览视觉布局。浏览器预览不具备 WebTV 原生 SDK，因此原生搜索、直播、收藏和设置按钮会提示未连接。

## 部署
将整个目录上传到 GitHub 仓库，在 Settings -> Pages 中选择从 `main` 分支的根目录部署。部署完成后，首页地址为：
`https://你的用户名.github.io/仓库名/`

## WebTV 接入
WebHome 必须挂载在点播配置的某个站点上。仓库文档给出的站点对象形态为：

```json
{
  "key": "webtv_cinema",
  "name": "WebTV Cinema",
  "type": 3,
  "api": "csp_Builtin",
  "homePage": "https://你的用户名.github.io/仓库名/"
}
```

注意：以上只是 `sites` 数组中的站点对象示例，不是完整点播 JSON。由于目前尚无配置，不能直接导入这段片段。等准备好配置时，再按 WebTV 实际导入格式合并。

## 尚未实现
- 真实影视推荐/分类数据：需要用户提供可用且合法的内容配置。
- 直接从 WebHome 内调用 CSP 站点列表：当前不自行假设 SDK 提供该接口。
- 飞牛 NAS：先预留入口，等确认 NAS 的实际服务协议、地址和认证方式再接入。
- 自定义遥控器几何焦点导航：当前使用语义化按钮和浏览器焦点顺序，后续在电视端实机验证后补强。
