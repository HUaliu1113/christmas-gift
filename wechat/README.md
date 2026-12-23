# Hello Miss Han 微信小程序

进入后展示咖啡品牌大图标 → 进入品牌主打产品 → 选择温度 / 糖度 / 奶底等 → 确认后发给指定微信联系人。

## 使用方式

1. 用 **微信开发者工具** 打开本目录（`wechat`）
2. AppID 可先用测试号 / 游客模式（`project.config.json` 中为 `touristappid`）
3. 编译预览即可体验完整流程

## 改菜单（只用改一份 JSON）

**日常维护只改这一份文件：** [`utils/menuData.js`](utils/menuData.js)  
（远程热更新可用同结构的 `config/menu.json` 上传到 HTTPS）

可改内容包括：

- `brands`：品牌、产品、价格、可选规格（`options`）
- `optionPresets`：温度 / 糖度 / 奶底等选项定义
- `defaultRecipientName`：默认接收人备注名
- `version` / `updatedAt`：版本号（改菜单时建议 +1，如 `1.0.1`）

改完后重新编译小程序即可。首页会显示「菜单 v版本 · 本地」。

### 可选：远程热更新（不重新发版）

1. 把菜单对象（与 `menu.js` 里导出的内容相同，可用 `menu.json`）上传到任意 **HTTPS** 地址
2. 在 `utils/menuData.js` 里填写：

```js
remoteMenuUrl: "https://你的域名/menu.json"
```

3. 在微信公众平台 → 开发管理 → 开发设置 → **request 合法域名** 中加入该域名  
   （开发阶段可在开发者工具里勾选「不校验合法域名」）
4. 用户打开小程序或在首页**下拉刷新**时，会拉取远程菜单并缓存

加载优先级：远程成功 → 用远程；失败 → 用上次缓存；再没有 → 用包内本地 JSON。

## 功能说明

| 页面 | 作用 |
|------|------|
| 首页 | 品牌大图标；可改接收人；下拉刷新菜单 |
| 产品列表 | 该品牌主打产品 |
| 定制口味 | 热/冰、糖度、杯型、奶底、浓缩等 |
| 确认订单 | 分享给微信好友或复制文字 |

## 关于「发给指定联系人」

微信小程序不能直接私信任意好友。流程是：设置接收人备注名 → 确认页分享/复制 → 手动发给该联系人。

## 目录结构

```
wechat/
  utils/menuData.js    ← 只改这一份维护菜单（本地）
  config/menu.json     ← 同结构，便于上传做远程热更新
  utils/data.js          菜单读写与订单文案
  utils/menuLoader.js    本地 / 缓存 / 远程加载
  pages/
    index/ products/ customize/ confirm/
```
