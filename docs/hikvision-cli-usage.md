# 海康威视平台 CLI 工具使用手册

## 📦 安装

已配置全局命令 `hikvision-cli`，直接使用即可。

```bash
hikvision-cli --help
```

---

## 🏗️ 服务架构

### 端口配置

| 服务 | 端口 | 说明 |
|------|------|------|
| **Manager** | 3001 | 管理服务，独立运行，控制 API Server 启停 |
| **API Server** | 3000 | 业务 API 服务 |
| **Web Frontend** | 3030 | Web 前端界面 |

> 配置文件位于 `~/.hikvision-manager/config.json` 或通过 `hikvision-cli config` 管理。

---

## 🔧 全局参数

| 参数 | 说明 |
|------|------|
| `-h, --host <host>` | 海康平台主机地址 |
| `-f, --format <format>` | 输出格式 (table/json/yaml)，默认 table |
| `-v, --verbose` | 详细输出 |
| `-V, --version` | 显示版本号 |

> ⚠️ AppKey/AppSecret 不再通过命令行参数传递，请使用 `hikvision-cli config set` 配置。

---

## 📋 命令总览

| 命令 | 说明 |
|------|------|
| `person` | 人员管理 |
| `card` | 卡片管理 |
| `vehicle` | 车辆管理 |
| `group` | 车辆群组管理 |
| `org` | 组织管理 |
| `sync` | 数据同步 |
| `system` | 系统管理 |
| `service` | API Server 服务控制 |
| `binding` | 绑定关系管理（人员-卡片/人员-车辆） |
| `config` | 配置管理 |

---

## 👤 人员管理 (person)

### 查询人员列表
```bash
hikvision-cli person list [选项]
```
**选项：**
| 参数 | 说明 |
|------|------|
| `-p, --page <page>` | 页码，默认 1 |
| `-s, --size <size>` | 每页数量，默认 20 |
| `-n, --name <name>` | 姓名搜索（模糊） |
| `-ph, --phone <phone>` | 手机号搜索 |
| `-id, --id-card <idCard>` | 身份证号搜索 |
| `-o, --org <orgIndexCode>` | 组织 ID |
| `-on, --org-name <orgName>` | 组织名称（模糊搜索） |
| `-g, --gender <gender>` | 性别 (1:男, 2:女) |

**示例：**
```bash
hikvision-cli person list -p 1 -s 20
hikvision-cli person list -n 张三
hikvision-cli person list -on 生产部
```

---

### 新增人员
```bash
hikvision-cli person add [选项]
```
**选项：**
| 参数 | 说明 |
|------|------|
| `-n, --name <name>` | 姓名 ★必填 |
| `-p, --phone <phone>` | 手机号 ★必填 |
| `-i, --id-card <idCard>` | 身份证号 |
| `-o, --org <orgIndexCode>` | 组织 ID ★必填 |
| `-on, --org-path <orgPath>` | 组织路径（如：保洁 或 外部人员/保安保洁/保洁） |
| `-g, --gender <gender>` | 性别 (1:男, 2:女)，默认 1 |
| `-e, --email <email>` | 邮箱 |
| `-c, --card-no <cardNo>` | 卡号 |
| `-j, --job-no <jobNo>` | 工号 |
| `-ph, --photo <photoPath>` | 照片文件路径（jpg/png） |

**示例：**
```bash
hikvision-cli person add -n 张三 -p 13800138000 -o 0dd1a0cfaf5c4fc582c4d9a235a407eb
hikvision-cli person add -n 李四 -p 13900139000 -on 生产部 -j 2025001
```

---

### 查询人员详情
```bash
hikvision-cli person get [personId] [选项]
```
**选项：**
| 参数 | 说明 |
|------|------|
| `-i, --id <personId>` | 人员 ID |
| `-n, --name <name>` | 姓名（需配合 -o 或 -on） |
| `-o, --org <orgIndexCode>` | 组织 ID |
| `-on, --org-name <orgName>` | 组织名称 |

**示例：**
```bash
hikvision-cli person get a912fb09c0b940e3be6bfab6d2307230
hikvision-cli person get -n 张三 -on 生产部
```

---

### 修改人员
```bash
hikvision-cli person update [personId] [选项]
```
**选项：**
| 参数 | 说明 |
|------|------|
| `-n, --name <name>` | 姓名 |
| `-p, --phone <phone>` | 手机号 |
| `-i, --id-card <idCard>` | 身份证号 |
| `-o, --org <orgIndexCode>` | 组织 ID |
| `-on, --org-name <orgName>` | 组织名称 |
| `-g, --gender <gender>` | 性别 (1:男, 2:女) |
| `-s, --status <status>` | 状态 (0:正常, 1:禁用, 2:离职) |
| `-j, --job-no <jobNo>` | 工号 |

**示例：**
```bash
hikvision-cli person update a912fb09c0b940e3be6bfab6d2307230 -n 新名字
```

---

### 删除人员
```bash
hikvision-cli person delete [personId] [选项]
```
**选项：**
| 参数 | 说明 |
|------|------|
| `-n, --name <name>` | 姓名（需配合 -o 或 -on） |
| `-o, --org <orgIndexCode>` | 组织 ID |
| `-on, --org-name <orgName>` | 组织名称 |

**示例：**
```bash
hikvision-cli person delete a912fb09c0b940e3be6bfab6d2307230
hikvision-cli person delete -n 张三 -on 生产部
```

---

### 获取组织列表
```bash
hikvision-cli person orgs [选项]
```
**选项：**
| 参数 | 说明 |
|------|------|
| `-n, --name <name>` | 按名称筛选（模糊匹配） |

**示例：**
```bash
hikvision-cli person orgs
hikvision-cli person orgs -n 生产
```

---

### 更新人员照片
```bash
hikvision-cli person update-photo [personId] [选项]
```
**选项：**
| 参数 | 说明 |
|------|------|
| `-i, --id <personId>` | 人员 ID |
| `-n, --name <name>` | 姓名（需配合组织） |
| `-o, --org <orgIndexCode>` | 组织 ID |
| `-on, --org-name <orgName>` | 组织名称 |
| `-f, --file <filePath>` | 照片文件路径 ★必填 |

**示例：**
```bash
hikvision-cli person update-photo a912fb09c0b940e3be6bfab6d2307230 -f /path/to/photo.jpg
```

---

### 添加/替换人员照片
```bash
hikvision-cli person add-photo [personId] [选项]
```
> 无照片时添加，有照片时替换。

**选项：**
| 参数 | 说明 |
|------|------|
| `-i, --id <personId>` | 人员 ID |
| `-n, --name <name>` | 姓名（需配合组织） |
| `-o, --org <orgIndexCode>` | 组织 ID |
| `-on, --org-name <orgName>` | 组织名称 |
| `-f, --file <filePath>` | 照片文件路径 ★必填 |

**示例：**
```bash
hikvision-cli person add-photo a912fb09c0b940e3be6bfab6d2307230 -f /path/to/photo.jpg
```

---

### 删除人员照片
```bash
hikvision-cli person delete-photo [personId] [选项]
```
**选项：**
| 参数 | 说明 |
|------|------|
| `-i, --id <personId>` | 人员 ID |
| `-n, --name <name>` | 姓名（需配合组织） |
| `-o, --org <orgIndexCode>` | 组织 ID |
| `-on, --org-name <orgName>` | 组织名称 |

**示例：**
```bash
hikvision-cli person delete-photo a912fb09c0b940e3be6bfab6d2307230
```

---

### 查询已删除人员
```bash
hikvision-cli person deleted [选项]
```
**选项：**
| 参数 | 说明 |
|------|------|
| `-s, --start <startTime>` | 开始时间（yyyy-MM-dd） |
| `-e, --end <endTime>` | 结束时间（yyyy-MM-dd） |

**示例：**
```bash
hikvision-cli person deleted -s 2026-05-01 -e 2026-05-21
```

---

## 💳 卡片管理 (card)

### 查询卡片列表
```bash
hikvision-cli card list [选项]
```
**选项：**
| 参数 | 说明 |
|------|------|
| `-p, --page <page>` | 页码，默认 1 |
| `-s, --size <size>` | 每页数量，默认 20 |
| `-c, --card-no <cardNo>` | 卡号搜索 |
| `-n, --name <name>` | 人员姓名搜索 |
| `-o, --org <orgIndexCode>` | 组织 ID |
| `-st, --status <status>` | 卡状态 (0:正常, 1:挂失, 2:注销) |

**示例：**
```bash
hikvision-cli card list
hikvision-cli card list -c 587
hikvision-cli card list -st 1
```

---

### 开卡并绑定
```bash
hikvision-cli card bind [选项]
```
**选项：**
| 参数 | 说明 |
|------|------|
| `-c, --card-no <cardNo>` | 卡号 ★必填 |
| `-p, --person-id <personId>` | 人员 ID |
| `-n, --name <name>` | 人员姓名（需配合 -o 或 -on） |
| `-o, --org <orgIndexCode>` | 组织 ID |
| `-on, --org-name <orgName>` | 组织名称 |
| `-r, --role <roleCode>` | 卡号类型/角色代码 |
| `-d, --valid-date <date>` | 有效日期（yyyy-MM-dd） |

**示例：**
```bash
hikvision-cli card bind -c 588 -p a912fb09c0b940e3be6bfab6d2307230
hikvision-cli card bind -c 589 -n 张三 -on 生产部
```

---

### 退卡（解绑）
```bash
hikvision-cli card unbind [选项]
```
**选项：**
| 参数 | 说明 |
|------|------|
| `-c, --card-no <cardNo>` | 卡号 |
| `-p, --person-id <personId>` | 人员 ID |
| `-n, --name <name>` | 人员姓名（需配合组织） |
| `-o, --org <orgIndexCode>` | 组织 ID |
| `-on, --org-name <orgName>` | 组织名称 |

**示例：**
```bash
hikvision-cli card unbind -c 588
```

---

### 批量挂失
```bash
hikvision-cli card loss [选项]
```
**选项：**
| 参数 | 说明 |
|------|------|
| `-f, --file <filePath>` | 包含卡号的文件路径 |

**示例：**
```bash
hikvision-cli card loss -f /path/to/card-list.txt
```

---

### 批量解挂
```bash
hikvision-cli card unloss [选项]
```
**选项：**
| 参数 | 说明 |
|------|------|
| `-f, --file <filePath>` | 包含卡号的文件路径 |

**示例：**
```bash
hikvision-cli card unloss -f /path/to/card-list.txt
```

---

## 🚗 车辆管理 (vehicle)

### 查询车辆列表
```bash
hikvision-cli vehicle list [选项]
```
**选项：**
| 参数 | 说明 |
|------|------|
| `-p, --page <page>` | 页码，默认 1 |
| `-s, --size <size>` | 每页数量，默认 20 |
| `-n, --plate <plateNo>` | 车牌号搜索 |
| `-g, --group <groupId>` | 车辆群组 ID |
| `-st, --status <status>` | 状态 (0:正常, 1:禁用) |

**示例：**
```bash
hikvision-cli vehicle list
hikvision-cli vehicle list -n 京A
```

---

### 添加/更新车辆
```bash
hikvision-cli vehicle add [选项]
```
**选项：**
| 参数 | 说明 |
|------|------|
| `-p, --plate <plateNo>` | 车牌号 ★必填 |
| `-t, --type <type>` | 车辆类型 (main:小型车, temp:临时车) |
| `-n, --name <name>` | 车辆名称 |
| `-c, --color <color>` | 车辆颜色 |
| `-b, --brand <brand>` | 车辆品牌 |
| `-g, --group <groupId>` | 车辆群组 ID |

**示例：**
```bash
hikvision-cli vehicle add -p 京A12345 -t main
```

---

### 批量添加车辆
```bash
hikvision-cli vehicle batch-add [选项]
```
**选项：**
| 参数 | 说明 |
|------|------|
| `-f, --file <filePath>` | 包含车辆信息的文件路径 ★必填 |

**示例：**
```bash
hikvision-cli vehicle batch-add -f /path/to/vehicles.json
```

---

### 修改车辆
```bash
hikvision-cli vehicle update [选项]
```
**选项：**
| 参数 | 说明 |
|------|------|
| `-i, --id <vehicleId>` | 车辆 ID |
| `-p, --plate <plateNo>` | 车牌号 |
| `-n, --name <name>` | 车辆名称 |
| `-c, --color <color>` | 车辆颜色 |
| `-st, --status <status>` | 状态 (0:正常, 1:禁用) |

---

### 删除车辆
```bash
hikvision-cli vehicle delete [选项]
```
**选项：**
| 参数 | 说明 |
|------|------|
| `-i, --id <vehicleId>` | 车辆 ID |
| `-p, --plate <plateNo>` | 车牌号 |

---

### 增量同步车辆
```bash
hikvision-cli vehicle sync [选项]
```
**选项：**
| 参数 | 说明 |
|------|------|
| `-s, --start <startTime>` | 开始时间（ISO8601格式） |
| `-e, --end <endTime>` | 结束时间（ISO8601格式） |

**示例：**
```bash
hikvision-cli vehicle sync
hikvision-cli vehicle sync -s 2026-05-22T00:00:00+08:00 -e 2026-05-22T08:00:00+08:00
```

---

### 车辆群组管理
```bash
hikvision-cli vehicle car-group [选项] [command]
```
详细子命令见 `group` 命令。

---

### 停车场基础信息查询
```bash
hikvision-cli vehicle parking
```

---

## 🔧 车辆群组管理 (group)

### 查询车辆群组列表
```bash
hikvision-cli group list
```

**示例：**
```bash
hikvision-cli group list
```

---

### 添加车辆群组
```bash
hikvision-cli group add [选项]
```
**选项：**
| 参数 | 说明 |
|------|------|
| `-n, --name <name>` | 群组名称 ★必填 |
| `-r, --region <regionIndexCode>` | 区域编号，默认 `root00000000` |

**示例：**
```bash
hikvision-cli group add -n VIP车辆
hikvision-cli group add -n 月卡车 -r root00000000
```

---

### 修改车辆群组
```bash
hikvision-cli group update <groupId> [选项]
```
**选项：**
| 参数 | 说明 |
|------|------|
| `-n, --name <name>` | 新群组名称 ★必填 |

**示例：**
```bash
hikvision-cli group update abc123 -n 员工车辆
```

---

### 删除车辆群组
```bash
hikvision-cli group delete <groupId>
```

**示例：**
```bash
hikvision-cli group delete abc123
```

---

## 📁 组织管理 (org)

### 查询组织列表
```bash
hikvision-cli org list
```

**示例：**
```bash
hikvision-cli org list
```

---

### 查询组织详情
```bash
hikvision-cli org get <orgIndexCode>
```

**示例：**
```bash
hikvision-cli org get 0dd1a0cfaf5c4fc582c4d9a235a407eb
```

---

### 获取根组织
```bash
hikvision-cli org root
```

**示例：**
```bash
hikvision-cli org root
```

---

### 搜索组织
```bash
hikvision-cli org search [选项]
```
**选项：**
| 参数 | 说明 |
|------|------|
| `-n, --name <name>` | 组织名称（模糊搜索） |
| `-l, --level <level>` | 层级 |

**示例：**
```bash
hikvision-cli org search -n 生产
hikvision-cli org search -l 2
```

---

### 获取下级组织
```bash
hikvision-cli org children <orgIndexCode>
```

**示例：**
```bash
hikvision-cli org children 0dd1a0cfaf5c4fc582c4d9a235a407eb
```

---

### 添加组织
```bash
hikvision-cli org add [选项]
```
**选项：**
| 参数 | 说明 |
|------|------|
| `-n, --name <name>` | 组织名称 ★必填 |
| `-p, --parent <parentIndexCode>` | 父组织 ID，默认 `root000000` |
| `-f, --file <file>` | 从 JSON 文件读取（支持批量） |

**示例：**
```bash
# 添加单个组织
hikvision-cli org add -n 新部门 -p root000000

# 批量添加（从文件）
hikvision-cli org add -f /path/to/orgs.json
```

**JSON 文件格式：**
```json
[
  {"orgName": "部门A", "parentIndexCode": "root000000"},
  {"orgName": "部门B", "parentIndexCode": "root000000"}
]
```

---

### 修改组织
```bash
hikvision-cli org update <orgIndexCode> [选项]
```
**选项：**
| 参数 | 说明 |
|------|------|
| `-n, --name <name>` | 新组织名称 |
| `-p, --parent <parentIndexCode>` | 新父组织 ID |

**示例：**
```bash
hikvision-cli org update 0dd1a0cfaf5c4fc582c4d9a235a407eb -n 新部门名称
```

---

### 删除组织（批量）
```bash
hikvision-cli org delete <orgIndexCodes...>
```

**示例：**
```bash
# 删除单个
hikvision-cli org delete 0dd1a0cfaf5c4fc582c4d9a235a407eb

# 批量删除
hikvision-cli org delete org1 org2 org3
```

---

### 增量同步组织
```bash
hikvision-cli org sync [选项]
```
**选项：**
| 参数 | 说明 |
|------|------|
| `-s, --start <startTime>` | 开始时间（ISO8601格式） |
| `-e, --end <endTime>` | 结束时间（ISO8601格式） |

**示例：**
```bash
# 默认同步最近1小时
hikvision-cli org sync

# 指定时间范围
hikvision-cli org sync -s 2026-05-01T00:00:00+08:00 -e 2026-05-22T23:59:59+08:00
```

---

## 🔄 数据同步 (sync)

### 同步人员数据
```bash
hikvision-cli sync persons [选项]
```
**选项：**
| 参数 | 说明 |
|------|------|
| `-s, --start <startTime>` | 开始时间（yyyy-MM-dd HH:mm:ss） |
| `-e, --end <endTime>` | 结束时间（yyyy-MM-dd HH:mm:ss） |

**示例：**
```bash
hikvision-cli sync persons -s 2026-05-01 -e 2026-05-21
```

---

### 同步卡片数据
```bash
hikvision-cli sync cards [选项]
```

**选项：**
| 参数 | 说明 |
|------|------|
| `-s, --start <startTime>` | 开始时间 |
| `-e, --end <endTime>` | 结束时间 |

---

### 同步车辆数据
```bash
hikvision-cli sync vehicles [选项]
```

**选项：**
| 参数 | 说明 |
|------|------|
| `-s, --start <startTime>` | 开始时间 |
| `-e, --end <endTime>` | 结束时间 |

---

### 全量同步
```bash
hikvision-cli sync full
```

---

## ⚙️ 系统管理 (system)

### 测试连接
```bash
hikvision-cli system test
```

**示例：**
```bash
hikvision-cli system test
```

---

### 显示当前配置
```bash
hikvision-cli system config
```
> 敏感信息已脱敏。

---

## 🔧 配置管理 (config)

### 显示完整配置
```bash
hikvision-cli config show
```
> 敏感信息已脱敏显示。

---

### 显示所有可配置的项
```bash
hikvision-cli config keys
```

**输出示例：**
```
可配置项：
  hikvision.host        - 海康平台地址
  hikvision.appKey      - 海康 AppKey
  hikvision.appSecret   - 海康 AppSecret
  cli.outputFormat      - 输出格式 (table|json|yaml)
  cli.pageSize          - 分页大小
  cli.logLevel          - 日志级别 (debug|info|warn|error)
  apiServer.port        - API Server 端口
  web.port              - Web 端口
  manager.port          - Manager 端口
  manager.corsOrigins  - CORS 允许的源 (逗号分隔)
  auth.apiKey           - API 认证密钥
```

---

### 设置配置项
```bash
hikvision-cli config set <key> <value>
```

**示例：**
```bash
hikvision-cli config set hikvision.host https://192.168.1.100
hikvision-cli config set hikvision.appKey your_app_key
hikvision-cli config set hikvision.appSecret your_app_secret
hikvision-cli config set cli.outputFormat json
```

---

### 重置配置
```bash
hikvision-cli config reset
```

---

## 📡 API Server 服务控制 (service)

### 查询服务状态
```bash
hikvision-cli service status
```

---

### 启动 API Server
```bash
hikvision-cli service start
```

---

### 停止 API Server
```bash
hikvision-cli service stop
```

---

### 重启 API Server
```bash
hikvision-cli service restart
```

---

### 查看 Manager 服务信息
```bash
hikvision-cli service info
```

---

## 🔗 绑定关系管理 (binding)

### 人员-卡片绑定 (person-card)

#### 查询绑定列表
```bash
hikvision-cli binding person-card list [选项]
```
**选项：**
| 参数 | 说明 |
|------|------|
| `-p, --page <page>` | 页码，默认 1 |
| `-s, --size <size>` | 每页数量，默认 20 |
| `-n, --name <name>` | 人员姓名 |

**示例：**
```bash
hikvision-cli binding person-card list
hikvision-cli binding person-card list -n 张三
```

---

#### 绑定人员到卡片
```bash
hikvision-cli binding person-card bind [选项]
```
**选项：**
| 参数 | 说明 |
|------|------|
| `-c, --card-no <cardNo>` | 卡号 ★必填 |
| `-p, --person-id <personId>` | 人员 ID |
| `-n, --name <name>` | 人员姓名（需配合组织） |
| `-o, --org <orgIndexCode>` | 组织 ID |
| `-on, --org-name <orgName>` | 组织名称 |

**示例：**
```bash
hikvision-cli binding person-card bind -c 588 -p a912fb09c0b940e3be6bfab6d2307230
```

---

#### 解绑人员与卡片
```bash
hikvision-cli binding person-card unbind [选项]
```
**选项：**
| 参数 | 说明 |
|------|------|
| `-c, --card-no <cardNo>` | 卡号 |
| `-p, --person-id <personId>` | 人员 ID |
| `-n, --name <name>` | 人员姓名（需配合组织） |
| `-o, --org <orgIndexCode>` | 组织 ID |
| `-on, --org-name <orgName>` | 组织名称 |

**示例：**
```bash
hikvision-cli binding person-card unbind -c 588
```

---

### 人员-车辆绑定 (person-vehicle)

#### 查询绑定列表
```bash
hikvision-cli binding person-vehicle list [选项]
```
**选项：**
| 参数 | 说明 |
|------|------|
| `-p, --page <page>` | 页码，默认 1 |
| `-s, --size <size>` | 每页数量，默认 20 |
| `-n, --name <name>` | 人员姓名 |
| `-pl, --plate <plateNo>` | 车牌号 |

**示例：**
```bash
hikvision-cli binding person-vehicle list
hikvision-cli binding person-vehicle list -n 张三
```

---

#### 绑定人员到车辆（设置车主）
```bash
hikvision-cli binding person-vehicle bind [选项]
```
**选项：**
| 参数 | 说明 |
|------|------|
| `-v, --vehicle-id <vehicleId>` | 车辆 ID |
| `-pl, --plate <plateNo>` | 车牌号 |
| `-p, --person-id <personId>` | 人员 ID |
| `-n, --name <name>` | 人员姓名（需配合组织） |
| `-o, --org <orgIndexCode>` | 组织 ID |
| `-on, --org-name <orgName>` | 组织名称 |

**示例：**
```bash
hikvision-cli binding person-vehicle bind -pl 京A12345 -n 张三 -on 生产部
```

---

#### 解绑人员与车辆（清除车主）
```bash
hikvision-cli binding person-vehicle unbind [选项]
```
**选项：**
| 参数 | 说明 |
|------|------|
| `-v, --vehicle-id <vehicleId>` | 车辆 ID |
| `-pl, --plate <plateNo>` | 车牌号 |

**示例：**
```bash
hikvision-cli binding person-vehicle unbind -pl 京A12345
```

---

## 📝 完整工作流程示例

```bash
# 1. 配置海康平台连接
hikvision-cli config set hikvision.host 127.0.0.1:18443
hikvision-cli config set hikvision.appKey your_app_key
hikvision-cli config set hikvision.appSecret your_app_secret

# 2. 测试连接
hikvision-cli system test

# 3. 查看所有人员
hikvision-cli person list -p 1 -s 50

# 4. 添加人员
hikvision-cli person add -n 张三 -p 13800138000 -o 组织ID

# 5. 绑定卡片
hikvision-cli card bind -c 卡号 -p 人员ID

# 6. 添加车辆
hikvision-cli vehicle add -p 京A12345 -t main

# 7. 设置车辆车主
hikvision-cli binding person-vehicle bind -pl 京A12345 -n 张三 -on 生产部

# 8. 启动 API Server
hikvision-cli service start

# 9. 查看 API Server 状态
hikvision-cli service status
```

---

## 🔍 常见问题

### Q: 如何获取组织 ID？
```bash
hikvision-cli person orgs
```

### Q: 如何查找人员 ID？
```bash
hikvision-cli person list -n 张三
```

### Q: 如何以 JSON 格式输出？
```bash
hikvision-cli person list -f json
```

### Q: AppKey/AppSecret 如何配置？
```bash
hikvision-cli config set hikvision.appKey your_app_key
hikvision-cli config set hikvision.appSecret your_app_secret
```

### Q: 如何查看当前配置？
```bash
hikvision-cli config show
```