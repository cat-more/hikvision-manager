/**
 * 绑定管理命令
 */

import { Command } from 'commander';
import { config } from '../utils/config';
import { success, error, formatOutput } from '../utils/output';
import { createHikvisionClient } from '../services/hikvisionClient';

export const bindingCommands = new Command()
  .command('binding')
  .description('绑定关系管理（人员-卡片/人员-车辆）');

/**
 * 人员-卡片绑定
 */
const personCard = bindingCommands
  .command('person-card')
  .description('人员-卡片绑定');

personCard
  .command('list')
  .description('查询人员-卡片绑定列表')
  .option('-p, --page <page>', '页码', '1')
  .option('-s, --size <size>', '每页数量', '50')
  .action(async (options) => {
    try {
      const client = createHikvisionClient(config.getCLI());

      // 查询所有卡片，过滤有 personId 的
      const result: any = await client.cardService.list({
        pageNo: parseInt(options.page),
        pageSize: parseInt(options.size),
      });

      const cards = (result?.data?.list || result?.list || [])
        .filter((c: any) => c.personId);

      if (cards.length === 0) {
        console.log('暂无绑定记录');
        return;
      }

      console.log(`\n🪪 人员-卡片绑定列表 (共 ${cards.length} 条)\n`);
      console.log('  人员ID                      人员姓名           卡号                  绑定状态');
      console.log('  ─────────────────────────────────────────────────────────────────────────────');

      for (const c of cards) {
        console.log(`  ${c.personId}  ${(c.personName || '-').substring(0, 10).padEnd(12)}  ${c.cardNo.padEnd(20)}  ${statusText(c.status)}`);
      }
    } catch (err: any) {
      error(`查询失败: ${err.message || err}`);
    }
  });

personCard
  .command('bind')
  .description('绑定人员到卡片')
  .option('-pid, --person-id <personId>', '人员 ID')
  .option('-n, --person-name <personName>', '人员姓名')
  .option('-c, --card-no <cardNo>', '卡号')
  .action(async (options) => {
    try {
      const client = createHikvisionClient(config.getCLI());
      let personId = options.personId;

      if (!personId && options.personName) {
        personId = await findPersonIdByName(client, options.personName);
        if (!personId) {
          error(`未找到名为 "${options.personName}" 的人员`);
          return;
        }
      }

      if (!personId || !options.cardNo) {
        error('请指定 --person-id (或 --person-name) 和 --card-no');
        return;
      }

      await client.cardService.bind({
        startDate: new Date().toISOString().split('T')[0],
        endDate: '2037-12-31',
        cards: [{ cardNo: options.cardNo, personId, cardType: 0 }],
      });

      success(`绑定成功：人员 ${personId} → 卡片 ${options.cardNo}`);
    } catch (err: any) {
      error(`绑定失败: ${err.message || err}`);
    }
  });

personCard
  .command('unbind')
  .description('解绑人员与卡片')
  .option('-pid, --person-id <personId>', '人员 ID')
  .option('-n, --person-name <personName>', '人员姓名')
  .option('-c, --card-no <cardNo>', '卡号')
  .action(async (options) => {
    try {
      const client = createHikvisionClient(config.getCLI());
      let personId = options.personId;

      if (!personId && options.personName) {
        personId = await findPersonIdByName(client, options.personName);
        if (!personId) {
          error(`未找到名为 "${options.personName}" 的人员`);
          return;
        }
      }

      if (!personId || !options.cardNo) {
        error('请指定 --person-id (或 --person-name) 和 --card-no');
        return;
      }

      await client.cardService.unbind(options.cardNo, personId);
      success(`解绑成功：人员 ${personId} ←→ 卡片 ${options.cardNo}`);
    } catch (err: any) {
      error(`解绑失败: ${err.message || err}`);
    }
  });

/**
 * 人员-车辆绑定
 */
const personVehicle = bindingCommands
  .command('person-vehicle')
  .description('人员-车辆绑定');

personVehicle
  .command('list')
  .description('查询人员-车辆绑定列表')
  .option('-p, --page <page>', '页码', '1')
  .option('-s, --size <size>', '每页数量', '50')
  .action(async (options) => {
    try {
      const client = createHikvisionClient(config.getCLI());

      // 使用 advance 接口，通过 personIds 过滤
      const allBindings: any[] = [];
      let pageNo = 1;
      const pageSize = 100;

      while (true) {
        const result: any = await (client.vehicleService as any).list({
          pageNo,
          pageSize,
          isBandPerson: 1,
        });

        const vehicles = result?.data?.list || result?.list || [];
        if (vehicles.length === 0) break;

        const bound = vehicles.filter((v: any) => v.personId);
        allBindings.push(...bound);

        if (vehicles.length < pageSize) break;
        pageNo++;
      }

      if (allBindings.length === 0) {
        console.log('暂无绑定记录');
        return;
      }

      console.log(`\n🚗 人员-车辆绑定列表 (共 ${allBindings.length} 条)\n`);
      console.log('  车辆ID                      车牌号      人员ID                      人员姓名');
      console.log('  ─────────────────────────────────────────────────────────────────────────────');

      for (const v of allBindings.slice(0, parseInt(options.size))) {
        console.log(`  ${v.vehicleId}  ${(v.plateNo || '-').padEnd(10)}  ${v.personId}  ${v.personName || '-'}`);
      }
    } catch (err: any) {
      error(`查询失败: ${err.message || err}`);
    }
  });

personVehicle
  .command('bind')
  .description('绑定人员到车辆（设置车辆的车主）')
  .option('-vid, --vehicle-id <vehicleId>', '车辆 ID')
  .option('-l, --plate-no <plateNo>', '车牌号（与 --vehicle-id 二选一）')
  .option('-pid, --person-id <personId>', '人员 ID')
  .option('-n, --person-name <personName>', '人员姓名')
  .action(async (options) => {
    try {
      const client = createHikvisionClient(config.getCLI());

      // 获取车辆 ID
      let vehicleId = options.vehicleId;
      if (!vehicleId && options.plateNo) {
        const v: any = await client.vehicleService.getByPlateNo(options.plateNo);
        vehicleId = v?.vehicleId;
        if (!vehicleId) {
          error(`未找到车牌为 "${options.plateNo}" 的车辆`);
          return;
        }
      }

      // 获取人员 ID
      let personId = options.personId;
      if (!personId && options.personName) {
        personId = await findPersonIdByName(client, options.personName);
        if (!personId) {
          error(`未找到名为 "${options.personName}" 的人员`);
          return;
        }
      }

      if (!vehicleId || !personId) {
        error('请指定车辆 ID (--vehicle-id 或 --plate-no) 和人员 ID (--person-id 或 --person-name)');
        return;
      }

      // 获取车辆信息用于更新
      const vehicle: any = await client.vehicleService.getById(vehicleId);

      // 通过 saveOrUpdate 绑定人员（personId 字段即为绑定）
      await client.vehicleService.saveOrUpdate({
        plateNo: vehicle.plateNo,
        vehicleType: vehicle.vehicleType,
        vehicleColor: vehicle.vehicleColor,
        vehicleModel: vehicle.vehicleModel,
        personId,
      });

      success(`绑定成功：车辆 ${vehicleId} → 人员 ${personId}`);
    } catch (err: any) {
      error(`绑定失败: ${err.message || err}`);
    }
  });

personVehicle
  .command('unbind')
  .description('解绑人员与车辆（清除车辆的车主）')
  .option('-vid, --vehicle-id <vehicleId>', '车辆 ID')
  .option('-l, --plate-no <plateNo>', '车牌号（与 --vehicle-id 二选一）')
  .action(async (options) => {
    try {
      const client = createHikvisionClient(config.getCLI());

      // 获取车辆 ID
      let vehicleId = options.vehicleId;
      if (!vehicleId && options.plateNo) {
        const v: any = await client.vehicleService.getByPlateNo(options.plateNo);
        vehicleId = v?.vehicleId;
        if (!vehicleId) {
          error(`未找到车牌为 "${options.plateNo}" 的车辆`);
          return;
        }
      }

      if (!vehicleId) {
        error('请指定 --vehicle-id 或 --plate-no');
        return;
      }

      // 获取车辆信息
      const vehicle: any = await client.vehicleService.getById(vehicleId);

      // 通过 saveOrUpdate 解绑（personId 置空）
      await client.vehicleService.saveOrUpdate({
        plateNo: vehicle.plateNo,
        vehicleType: vehicle.vehicleType,
        vehicleColor: vehicle.vehicleColor,
        vehicleModel: vehicle.vehicleModel,
        personId: '',
      });

      success(`解绑成功：车辆 ${vehicleId} 已清除车主`);
    } catch (err: any) {
      error(`解绑失败: ${err.message || err}`);
    }
  });

// ============ 内部辅助函数 ============

async function findPersonIdByName(
  client: ReturnType<typeof createHikvisionClient>,
  personName: string
): Promise<string | null> {
  const list: any = await client.personService.list({
    pageNo: 1,
    pageSize: 50,
    personName,
  });

  const persons = list?.data?.list || list?.list || [];
  if (persons.length === 0) return null;
  if (persons.length === 1) return persons[0].personId;

  console.log(`找到 ${persons.length} 条匹配记录，请使用 --person-id 指定：`);
  for (const p of persons) {
    console.log(`  ${p.personId}  ${p.personName}  ${p.phoneNo || '-'}`);
  }
  return null;
}

function statusText(status?: number): string {
  if (status === 0) return '正常';
  if (status === 1) return '挂失';
  if (status === 2) return '退卡';
  if (status === 3) return '损坏';
  return '未知';
}