/**
 * 分组管理命令
 */

import { Command } from 'commander';
import { config } from '../utils/config';
import { success, error, formatOutput } from '../utils/output';
import { createHikvisionClient } from '../services/hikvisionClient';

export const groupCommands = new Command()
  .command('group')
  .description('车辆群组管理');

// 查询分组列表
groupCommands
  .command('list')
  .description('查询车辆群组列表')
  .action(async () => {
    try {
      const client = createHikvisionClient(config.getCLI());
      
      const result = await client.vehicleService.listGroups();
      console.log(formatOutput(result));
    } catch (err: any) {
      error(`查询分组失败: ${err.message || err}`);
    }
  });

// 添加分组
groupCommands
  .command('add')
  .description('添加车辆群组')
  .option('-n, --name <name>', '分组名称')
  .option('-t, --type <type>', '分组类型 (0:内部, 1:外部)', '0')
  .option('-d, --desc <desc>', '描述')
  .action(async (options) => {
    try {
      const client = createHikvisionClient(config.getCLI());
      
      const result = await client.vehicleService.addGroup({
        groupName: options.name,
        groupType: options.type as '0' | '1',
        description: options.desc,
      });
      
      success('分组添加成功！');
      console.log(formatOutput(result));
    } catch (err: any) {
      error(`添加分组失败: ${err.message || err}`);
    }
  });

// 修改分组
groupCommands
  .command('update')
  .description('修改车辆群组')
  .argument('<groupId>', '分组 ID')
  .option('-n, --name <name>', '分组名称')
  .option('-t, --type <type>', '分组类型 (0:内部, 1:外部)')
  .option('-d, --desc <desc>', '描述')
  .action(async (groupId, options) => {
    try {
      const client = createHikvisionClient(config.getCLI());
      
      await client.vehicleService.updateGroup(groupId, {
        groupName: options.name,
        groupType: options.type as '0' | '1',
        description: options.desc,
      });
      
      success('分组已更新');
    } catch (err: any) {
      error(`修改分组失败: ${err.message || err}`);
    }
  });

// 删除分组
groupCommands
  .command('delete')
  .description('删除车辆群组')
  .argument('<groupId>', '分组 ID')
  .action(async (groupId) => {
    try {
      const client = createHikvisionClient(config.getCLI());
      
      await client.vehicleService.deleteGroup(groupId);
      success('分组已删除');
    } catch (err: any) {
      error(`删除分组失败: ${err.message || err}`);
    }
  });
