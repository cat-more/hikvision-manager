/**
 * 数据同步命令
 */

import { Command } from 'commander';
import { config } from '../utils/config';
import { success, error, formatOutput } from '../utils/output';
import { createHikvisionClient } from '../services/hikvisionClient';

export const syncCommands = new Command()
  .command('sync')
  .description('数据同步');

// 同步人员数据
syncCommands
  .command('persons')
  .description('同步人员数据（增量）')
  .option('-s, --start <startTime>', '开始时间 (YYYY-MM-DD HH:mm:ss)')
  .option('-e, --end <endTime>', '结束时间 (YYYY-MM-DD HH:mm:ss)', new Date().toISOString().slice(0, 19))
  .action(async (options) => {
    try {
      const client = createHikvisionClient(config.getCLI());
      
      const result = await client.personService.syncIncrement(
        options.start || new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().slice(0, 19),
        options.end
      );
      
      console.log('📊 人员增量同步结果:');
      console.log(`  ✅ 新增: ${result.added.length} 条`);
      console.log(`  🔄 修改: ${result.modified.length} 条`);
      console.log(`  ❌ 删除: ${result.deleted.length} 条`);
      
      if (result.added.length > 0) {
        console.log('\n新增人员:');
        console.log(formatOutput(result.added));
      }
      if (result.modified.length > 0) {
        console.log('\n修改人员:');
        console.log(formatOutput(result.modified));
      }
    } catch (err: any) {
      error(`同步人员数据失败: ${err.message || err}`);
    }
  });

// 同步卡片数据
syncCommands
  .command('cards')
  .description('同步卡片数据（增量）')
  .option('-s, --start <startTime>', '开始时间 (YYYY-MM-DD HH:mm:ss)')
  .option('-e, --end <endTime>', '结束时间 (YYYY-MM-DD HH:mm:ss)', new Date().toISOString().slice(0, 19))
  .action(async (options) => {
    try {
      const client = createHikvisionClient(config.getCLI());
      
      const result = await client.cardService.syncIncrement(
        options.start || new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().slice(0, 19),
        options.end
      );
      
      console.log('📊 卡片增量同步结果:');
      console.log(`  ✅ 新增: ${result.added.length} 条`);
      console.log(`  🔄 修改: ${result.modified.length} 条`);
      console.log(`  ❌ 删除: ${result.deleted.length} 条`);
      
      if (result.added.length > 0) {
        console.log('\n新增卡片:');
        console.log(formatOutput(result.added));
      }
    } catch (err: any) {
      error(`同步卡片数据失败: ${err.message || err}`);
    }
  });

// 同步车辆数据
syncCommands
  .command('vehicles')
  .description('同步车辆数据（增量）')
  .option('-s, --start <startTime>', '开始时间 (YYYY-MM-DD HH:mm:ss)')
  .option('-e, --end <endTime>', '结束时间 (YYYY-MM-DD HH:mm:ss)', new Date().toISOString().slice(0, 19))
  .action(async (options) => {
    try {
      const client = createHikvisionClient(config.getCLI());
      
      const result = await client.vehicleService.syncIncrement(
        options.start || new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().slice(0, 19),
        options.end
      );
      
      console.log('📊 车辆增量同步结果:');
      console.log(`  ✅ 新增: ${result.added.length} 条`);
      console.log(`  🔄 修改: ${result.modified.length} 条`);
      console.log(`  ❌ 删除: ${result.deleted.length} 条`);
      
      if (result.added.length > 0) {
        console.log('\n新增车辆:');
        console.log(formatOutput(result.added));
      }
    } catch (err: any) {
      error(`同步车辆数据失败: ${err.message || err}`);
    }
  });

// 全量同步
syncCommands
  .command('full')
  .description('全量同步所有数据')
  .action(async () => {
    try {
      const client = createHikvisionClient(config.getCLI());
      
      console.log('🔄 开始全量同步...');
      
      // 同步人员
      console.log('\n📋 同步人员...');
      let page = 1;
      let allPersons: any[] = [];
      while (true) {
        const result = await client.personService.list({ pageNo: page, pageSize: 100 });
        allPersons = allPersons.concat(result.list);
        if (result.list.length < 100) break;
        page++;
      }
      console.log(`  ✅ 人员: ${allPersons.length} 条`);
      
      // 同步卡片
      console.log('\n📇 同步卡片...');
      page = 1;
      let allCards: any[] = [];
      while (true) {
        const result = await client.cardService.list({ pageNo: page, pageSize: 100 });
        allCards = allCards.concat(result.list);
        if (result.list.length < 100) break;
        page++;
      }
      console.log(`  ✅ 卡片: ${allCards.length} 条`);
      
      // 同步车辆
      console.log('\n🚗 同步车辆...');
      page = 1;
      let allVehicles: any[] = [];
      while (true) {
        const result = await client.vehicleService.list({ pageNo: page, pageSize: 100 });
        allVehicles = allVehicles.concat(result.list);
        if (result.list.length < 100) break;
        page++;
      }
      console.log(`  ✅ 车辆: ${allVehicles.length} 条`);
      
      console.log('\n✅ 全量同步完成！');
      console.log(`总计: ${allPersons.length + allCards.length + allVehicles.length} 条记录`);
    } catch (err: any) {
      error(`全量同步失败: ${err.message || err}`);
    }
  });
