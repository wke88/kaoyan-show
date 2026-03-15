# 考研Show

> 考研版 OfferShow - 打破考研信息差，助力上岸之路

## 项目简介

**考研Show** 是一款面向考研人群的微信小程序，核心目标是打破考研信息差，帮助考研人获取真实的院校录取数据、备考经验、复试爆料等关键信息。

## 核心功能

- 🎯 **录取爆料** - 聚合真实录取数据，院校/专业/分数全透明
- 🔥 **经验社区** - 备考经验交流，复试攻略分享
- 📊 **院校分析** - 历年录取趋势，专业分布统计
- ⏰ **调剂信息** - 实时更新调剂缺额，科学择校
- 📅 **考研日历** - 关键时间节点提醒
- 📚 **备考资料** - 参考书、视频课、笔记、真题汇总

## 技术栈

- **前端框架**: uni-app + Vue 3 + TypeScript
- **状态管理**: Pinia + pinia-plugin-persistedstate
- **构建工具**: Vite 5
- **目标平台**: 微信小程序

## 快速开始

```bash
# 安装依赖
npm install

# 开发模式（微信小程序）
npm run dev:mp-weixin

# 生产构建
npm run build:mp-weixin
```

详细构建与发布说明见 [BUILD.md](./BUILD.md)。

## 项目结构

```
src/
├── api/           # API 接口定义
├── config/        # 环境配置
├── stores/        # Pinia 状态管理
├── utils/         # 工具函数
└── pages/         # 页面文件
    ├── index/        # 首页
    ├── expose/       # 爆料广场
    ├── info/         # 考研信息
    ├── community/    # 社区
    ├── profile/      # 个人中心
    ├── login/        # 登录
    ├── sub-expose/   # 爆料子包
    ├── sub-community/# 社区子包
    └── sub-search/   # 搜索子包
```

## License

MIT
