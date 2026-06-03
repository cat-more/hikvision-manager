/**
 * 系统管理命令
 */

import { Command } from 'commander';
import { config } from '../utils/config';
import { success, error, info, formatOutput } from '../utils/output';

export const systemCommands = new Command()
  .command('system')
  .description('系统管理');

// 测试连接
systemCommands
  .command('test')
  .description('测试与海康平台连接')
  .action(async () => {
    try {
      const cfg = config.getCLI();
      if (!cfg) {
        error('未检测到配置，请先运行 `hikvision-cli config set` 进行配置');
        return;
      }
      info(`正在连接海康平台: ${cfg.host}...`);
      
      // 这里可以调用一个简单的 API 测试连接
      // 暂时用组织查询作为连接测试
      const { createHikvisionClient } = await import('../services/hikvisionClient');
      const client = createHikvisionClient(cfg);
      
      const orgs = await client.personService.getOrganizations();
      
      success(`连接成功！平台返回 ${orgs.length} 个组织`);
    } catch (err: any) {
      error(`连接失败: ${err.message || err}`);
    }
  });

// 显示配置
systemCommands
  .command('config')
  .description('显示当前配置（敏感信息已脱敏）')
  .action(() => {
    const cfg = config.getCLI();
    if (!cfg) {
      info('⚠️ 未检测到配置，请运行 `hikvision-cli config set` 进行配置');
      return;
    }
    console.log('📋 当前配置（敏感信息已脱敏）:');
    console.log(formatOutput(config.maskSensitive(cfg)));
  });

// 显示帮助
systemCommands
  .command('help')
  .description('显示帮助信息')
  .action(() => {
    console.log(`
📖 Hikvision CLI 使用帮助

🔧 基本用法:
  hikvision-cli <command> [options]

📋 可用命令:

  person        人员管理
    add         新增人员
    list        查询人员列表
    get         查询人员详情
    update      修改人员
    delete      删除人员
    orgs        获取组织列表

  card          卡片管理
    bind        绑定卡片（将卡片与人员绑定）
    list        查询卡片列表
    unbind      退卡
    loss        批量挂失
    unloss      批量解挂

  vehicle       车辆管理
    add         添加/更新车辆
    batch-add   批量添加车辆
    list        查询车辆列表
    get         查询车辆详情
    delete      删除车辆
    groups      查询车辆群组
    add-group   添加车辆群组
    delete-group 删除车辆群组

  group         车辆群组管理
    list        查询分组列表
    add         添加分组
    update      修改分组
    delete      删除分组

  org           组织管理
    list        查询组织列表
    get         查询组织详情
    search      搜索组织

  sync          数据同步
    persons     同步人员数据
    cards       同步卡片数据
    vehicles    同步车辆数据
    full        全量同步

  system        系统管理
    test        测试连接
    config      显示配置
    help        显示帮助

💡 全局选项:
  -h, --host <host>      海康平台主机地址
  -k, --key <key>        App Key
  -s, --secret <secret>  App Secret
  -f, --format <format>  输出格式 (table|json|yaml)
  -v, --verbose          详细输出

📄 示例:
  # 新增人员
  hikvision-cli person add -n "张三" -p "13800138000" -o "root00000000"

  # 查询人员列表
  hikvision-cli person list -p 1 -s 20

  # 批量开卡
  hikvision-cli card issue -f cards.json

  # 测试连接
  hikvision-cli system test

  # 全量同步
  hikvision-cli sync full

`);
  });
