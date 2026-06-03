# Hikvision CLI - 海康威视平台命令行工具

基于海康威视 Artemis API 的命令行管理工具，适合批量操作和自动化脚本。

## 📦 全局安装

```bash
# 1. 进入 cli 目录
cd ~/codes/hikvision-manager/packages/cli

# 2. 构建 TypeScript
npm run build

# 3. 链接到全局
npm link

# 4. 然后就可以全局使用了
hikvision-cli --help
```

## 🔧 快速配置

```bash
# 配置海康平台连接
hikvision-cli config set hikvision.host 127.0.0.1:18443
hikvision-cli config set hikvision.appKey your_app_key
hikvision-cli config set hikvision.appSecret your_app_secret

# 查看当前配置
hikvision-cli config show

# 查看所有可配置项
hikvision-cli config keys
```

## 🚀 基础使用

```bash
# 测试连接
hikvision-cli system test

# 人员管理
hikvision-cli person list
hikvision-cli person add -n 张三 -p 13800138000 -o 组织ID

# 卡片管理
hikvision-cli card list
hikvision-cli card bind -c 588 -p 人员ID

# 车辆管理
hikvision-cli vehicle list
hikvision-cli vehicle add -p 京A12345 -t main

# 服务控制
hikvision-cli service status
hikvision-cli service start
```

## 📋 命令总览

| 命令 | 说明 |
|------|------|
| `config` | 配置管理 |
| `person` | 人员管理 |
| `card` | 卡片管理 |
| `vehicle` | 车辆管理 |
| `group` | 车辆群组管理 |
| `org` | 组织管理 |
| `sync` | 数据同步 |
| `system` | 系统管理 |
| `service` | API Server 服务控制 |
| `binding` | 绑定关系管理（人员-卡片/人员-车辆） |

## 🔐 安全说明

- AppKey/AppSecret 不通过命令行参数传递（防止泄露到 shell 历史）
- 敏感信息存储在 `~/.hikvision-manager/config.json`
- 配置显示时敏感信息自动脱敏

## 📚 详细文档

- 完整使用手册：[docs/hikvision-cli-usage.md](../../docs/hikvision-cli-usage.md)

## 🔧 本地开发

```bash
# 构建
npm run build

# 链接到全局
npm link

# 测试
node dist/index.js --help
```