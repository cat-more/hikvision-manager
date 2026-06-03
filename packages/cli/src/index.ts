#!/usr/bin/env node
/**
 * CLI 入口文件
 */

import { Command } from 'commander';
import { config, ConfigManager } from './utils/config';
import { success, error, info } from './utils/output';
import * as fs from 'fs';
import * as path from 'path';

// 导入命令
import { personCommands } from './commands/person';
import { cardCommands } from './commands/card';
import { vehicleCommands } from './commands/vehicle';
import { groupCommands } from './commands/group';
import { orgCommands } from './commands/org';
import { syncCommands } from './commands/sync';
import { systemCommands } from './commands/system';
import { serviceCommands } from './commands/service';
import { bindingCommands } from './commands/binding';

const program = new Command();


// 动态读取 package.json 中的版本号
const packageJson = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../package.json'), 'utf-8'));


// 设置版本和描述
program
  .name('hikvision-cli')
  .description('海康威视平台管理 CLI 工具')
  .version(packageJson.version);

// 全局选项（注意：已移除 -k/-s 选项以防止密钥泄露到 shell 历史）
program
  .option('-h, --host <host>', '海康平台主机地址')
  .option('-f, --format <format>', '输出格式 (table|json|yaml)', 'table')
  .option('-v, --verbose', '详细输出');

// 配置命令
const configCmd = program
  .command('config')
  .description('管理 CLI 配置');

configCmd
  .command('show', { isDefault: true })
  .description('显示完整配置（敏感信息已脱敏）')
  .action(() => {
    const cfg = config.get();
    if (!cfg) {
      console.log('⚠️ 未检测到配置');
      return;
    }
    console.log(JSON.stringify(config.maskSensitive(cfg), null, 2));
  });

configCmd
  .command('keys')
  .description('显示所有可配置的项')
  .action(() => {
    const keys = ConfigManager.getSupportedKeys();
    console.log('可配置项：');
    console.log('  hikvision.host        - 海康平台地址');
    console.log('  hikvision.appKey      - 海康 AppKey');
    console.log('  hikvision.appSecret   - 海康 AppSecret');
    console.log('  cli.outputFormat      - 输出格式 (table|json|yaml)');
    console.log('  cli.pageSize          - 分页大小');
    console.log('  cli.logLevel          - 日志级别 (debug|info|warn|error)');
    console.log('  apiServer.port        - API Server 端口');
    console.log('  web.port              - Web 端口');
    console.log('  manager.port          - Manager 端口');
    console.log('  manager.corsOrigins  - CORS 允许的源 (逗号分隔)');
    console.log('  auth.apiKey           - API 认证密钥');
  });

configCmd
  .command('set')
  .description('设置配置项')
  .argument('<key>', '配置键 (host|appKey|appSecret|outputFormat|pageSize|logLevel|serverPort|webPort|managerPort|serverCorsOrigins|serverApiKey)')
  .argument('<value>', '配置值')
  .action((key, value) => {
    config.update(key, value);
    success(`配置已更新: ${key} = ${value}`);
  });

configCmd
  .command('reset')
  .description('重置为默认配置')
  .action(() => {
    config.reset();
    success('配置已重置为默认值');
  });

// 人员命令
program.addCommand(personCommands);

// 卡片命令
program.addCommand(cardCommands);

// 车辆命令
program.addCommand(vehicleCommands);

// 分组命令
program.addCommand(groupCommands);

// 组织命令
program.addCommand(orgCommands);

// 同步命令
program.addCommand(syncCommands);

// 系统命令
program.addCommand(systemCommands);

// 服务控制命令
program.addCommand(serviceCommands);

// 绑定管理命令
program.addCommand(bindingCommands);

// 全局前置检查：确保已配置
function checkConfig(): void {
  const command = process.argv[2];
  if (command === 'config' || command === '--help' || command === '-h' || command === 'version' || command === '--version') {
    return;
  }
  if (!config.isConfigured()) {
    ConfigManager.promptConfig();
    process.exit(1);
  }
}

checkConfig();

// 解析命令行
program.parse();