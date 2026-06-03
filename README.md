# Hikvision Manager - 海康威视平台管理应用

基于海康威视 Artemis API，使用 TypeScript 开发的管理应用，提供三种访问方式：

- **Web 应用** - 可视化界面，适合日常管理和操作
- **CLI 工具** - 命令行操作，适合批量操作和自动化脚本
- **OpenClaw 技能** - 自然语言交互，适合 AI 助手调用

## 📁 项目结构

```
hikvision-manager/
├── packages/
│   ├── core/           # 核心业务逻辑（共享）
│   │   ├── src/
│   │   │   ├── api/    # API 客户端
│   │   │   ├── services/ # 业务服务
│   │   │   ├── types/  # 类型定义
│   │   │   └── utils/  # 工具函数
│   │   └── package.json
│   │
│   ├── web/            # Web 应用
│   │   ├── src/
│   │   │   ├── components/
│   │   │   ├── pages/
│   │   │   ├── hooks/
│   │   │   └── store/
│   │   └── package.json
│   │
│   ├── cli/            # CLI 工具
│   │   ├── src/
│   │   │   ├── commands/
│   │   │   ├── utils/
│   │   │   └── services/
│   │   └── package.json
│   │
│   ├── server/         # API Server + Manager 服务
│   │   ├── src/
│   │   │   ├── index.ts    # API Server 主程序
│   │   │   └── manager.ts  # Manager 服务（独立管理）
│   │   ├── dist/
│   │   │   ├── index.js    # API Server 编译输出
│   │   │   └── manager.js  # Manager 编译输出
│   │   ├── config.json     # 服务配置文件
│   │   └── package.json
│   │
│   └── skills/         # OpenClaw 技能
│       ├── src/
│       │   ├── commands/
│       │   └── utils/
│       └── package.json
│
└── package.json
```

## 🚀 快速开始

### 1. 安装依赖

```bash
cd ~/codes/hikvision-manager
npm run install:all
```

### 2. 配置环境变量

在 `packages/server/config.json` 中配置：
只使用cli，只需要设置海康平台地址、appKey:、appSecret
```json
{
  "apiServer": {
    "port": 3000
  },
  "web": {
    "port": 3030
  },
  "hikvision": {
    "host": "127.0.0.1:18443",
    "appKey": "",
    "appSecret": ""
  },
  "manager": {
    "port": 3001,
    "corsOrigins": [
      "127.0.0.1"
    ]
  },
  "auth": {
    "apiKey": ""  
  }
}
```

### 3. 启动服务

#### 方式一：独立启动（推荐）

```bash
# 启动 Manager 服务（端口 3001）
cd packages/server && node dist/manager.js

# 启动 API Server（端口 3000）
cd packages/server && node dist/index.js

# 启动 Web 前端（端口 3030）
cd packages/web && npm run dev
```

#### 方式二：通过 Manager 控制

1. 启动 Manager 服务（端口 3001）
2. 访问 http://localhost:3030 前端页面
3. 通过前端"系统设置"页面控制 API Server 启停

### 4. 构建 CLI 工具

```bash
cd packages/cli
npm run build
node dist/index.js person list
```

### 5. 构建 OpenClaw 技能

```bash
cd packages/skills
npm run build
```

## 📦 核心功能

### 人员管理
- 新增/修改/删除人员
- 批量导入人员
- 查询人员列表和详情
- 组织管理

### 卡片管理
- 批量开卡/退卡
- 卡片状态管理（挂失/解挂）
- 查询卡片列表

### 车辆管理
- 新增/修改/删除车辆
- 车辆群组管理
- 查询车辆列表

### 绑定关系
- 人员与卡片绑定
- 人员与车辆绑定
- 批量绑定操作

## 🏗️ 服务架构

### 端口说明

| 服务 | 端口 | 说明 |
|------|------|------|
| **Manager** | 3001 | 管理服务，独立运行，控制 API Server 启停 |
| **API Server** | 3000 | 业务 API 服务，提供人员/卡片/车辆等接口 |
| **Web Frontend** | 3030 | Web 前端界面 |

### 架构特点

1. **Manager 服务独立运行** - 即使 API Server 停止，Manager 仍可被访问
2. **Manager 控制 API Server** - 通过 `/api/manager/start|stop|restart` 接口控制
3. **前端自动切换模式** - API 可用时直接调用，不可用时通过 Manager 控制

### 服务控制流程

```
前端 (3030)
    │
    ├─ API 可用 → 直接调用 /api/service/*
    │
    └─ API 不可用 → 调用 Manager (3001) /api/manager/*
                        │
                        └─ fork 启动 API Server (3000)
```

## 🔧 技术栈

| 类别 | 技术 |
|------|------|
| 核心框架 | TypeScript |
| 前端框架 | React 18 + Vite |
| UI 框架 | Ant Design 5 |
| 状态管理 | Zustand |
| HTTP 客户端 | Axios |
| CLI 工具 | Commander |
| 数据验证 | Zod |

## 📄 许可证

MIT