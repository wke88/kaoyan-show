# 考研Show - 构建与发布指南

## 环境准备

### 前置要求
- Node.js >= 18
- pnpm >= 8（推荐）或 npm >= 9
- 微信开发者工具（用于预览和发布）

### 安装依赖
```bash
pnpm install
# 或
npm install
```

---

## 开发模式

### 微信小程序（推荐）
```bash
pnpm dev:mp-weixin
# 或
npm run dev:mp-weixin
```

构建产物位于 `dist/dev/mp-weixin/`，使用微信开发者工具打开该目录进行预览。

### H5 开发模式
```bash
pnpm dev:h5
```
浏览器打开 `http://localhost:5173` 查看。

---

## 生产构建

### 构建微信小程序
```bash
pnpm build:mp-weixin
# 或
npm run build:mp-weixin
```

构建产物位于 `dist/build/mp-weixin/`。

### TypeScript 类型检查
```bash
pnpm type-check
```

---

## 发布流程

### 方式一：微信开发者工具手动上传
1. 执行 `pnpm build:mp-weixin`
2. 打开微信开发者工具
3. 导入 `dist/build/mp-weixin/` 目录
4. 点击"上传"按钮，填写版本号和备注

### 方式二：CI/CD 自动上传
使用 `miniprogram-ci` 工具自动上传：

```bash
# 安装 miniprogram-ci
pnpm add -D miniprogram-ci

# 配置环境变量
export WX_APPID=your-appid-here

# 将私钥文件放置于项目根目录
# private.key (从微信公众平台下载)

# 执行上传
node scripts/upload.js
```

---

## 发布前检查清单

- [ ] 替换 `src/manifest.json` 中的真实 AppID
- [ ] 配置 `src/config/env.ts` 中的生产环境 API 地址
- [ ] 确认 `scripts/upload.js` 中的 appid 正确
- [ ] 检查隐私协议页面是否完整
- [ ] 检查敏感权限申请说明（地理位置等）
- [ ] 真机预览性能分析
- [ ] 主包体积检查（< 2MB）：在微信开发者工具查看包大小分析

---

## 目录结构说明

```
dist/
├── dev/
│   └── mp-weixin/    # 开发版本（直接用微信开发者工具打开）
└── build/
    └── mp-weixin/    # 生产版本（压缩优化后）
```

---

## 常见问题

### Q: 构建后白屏？
检查 `src/manifest.json` 中的 `mp-weixin.appid` 是否正确填写。

### Q: API 请求失败？
检查 `src/config/env.ts` 中的 `baseURL` 是否配置正确，并在微信公众平台的"开发设置"中添加服务器域名白名单。

### Q: 分包加载失败？
确保 `src/pages.json` 中的 `subPackages` 路径与实际文件路径一致。
