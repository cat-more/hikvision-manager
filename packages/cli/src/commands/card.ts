/**
 * 卡片管理命令
 */

import { Command } from 'commander';
import { config } from '../utils/config';
import { success, error, formatOutput, formatBatchResult } from '../utils/output';
import { createHikvisionClient } from '../services/hikvisionClient';
import { validateJsonFile } from '../utils/validation';

export const cardCommands = new Command()
  .command('card')
  .description('卡片管理');

// 开卡并绑定（开卡+绑定一体）
cardCommands
  .command('bind')
  .description('开卡并绑定（开卡+绑定一体）')
  .option('-f, --file <file>', 'JSON 文件路径')
  .option('-c, --card-no <cardNo>', '卡号')
  .option('-p, --person-id <personId>', '人员 ID')
  .option('-n, --person-name <personName>', '人员姓名')
  .option('-o, --org <orgIndexCode>', '组织 ID')
  .option('-on, --org-name <orgName>', '组织名称')
  .option('-t, --type <type>', '卡类型 (0:普通, 1:临时, 2:特殊)')
  .option('-e, --expire <expire>', '过期时间')
  .action(async (options) => {
    try {
      const client = createHikvisionClient(config.getCLI());
      
      // 如果指定了人员姓名，需要先查找人员 ID
      let personId = options.personId;
      if (!personId && options.personName) {
        personId = await findPersonIdByName(client, options.personName, options.org, options.orgName);
        if (!personId) {
          error(`未找到名为 "${options.personName}" 的人员`);
          return;
        }
      }
      
      if (!personId || !options.cardNo) {
        error('请指定人员 ID (--person-id 或 --person-name) 和卡号 (--card-no)');
        return;
      }
      
      const result = await client.cardService.bind({ 
        startDate: new Date().toISOString().split('T')[0], 
        endDate: '2037-12-31', 
        cards: [{ cardNo: options.cardNo, personId, cardType: options.type ? parseInt(options.type) : undefined }] 
      });
      console.log(formatBatchResult(result));
    } catch (err: any) {
      error(`绑定卡片失败: ${err.message || err}`);
    }
  });

// 查询卡片列表
cardCommands
  .command('list')
  .description('查询卡片列表')
  .option('-p, --page <page>', '页码', '1')
  .option('-s, --size <size>', '每页数量', '20')
  .option('-c, --card-no <cardNo>', '卡号搜索')
  .option('-pid, --person-id <personId>', '人员 ID')
  .option('-n, --person-name <personName>', '人员姓名（模糊搜索）')
  .option('-t, --type <type>', '卡类型')
  .option('-st, --status <status>', '状态 (0:正常, 1:挂失, 2:退卡, 3:损坏)')
  .action(async (options) => {
    try {
      const client = createHikvisionClient(config.getCLI());
      
      const result = await client.cardService.list({
        pageNo: parseInt(options.page),
        pageSize: parseInt(options.size),
        cardNo: options.cardNo,
        personId: options.personId,
        personName: options.personName,
        cardType: options.type as '0' | '1' | '2',
        status: options.status as '0' | '1' | '2' | '3',
      });
      
      console.log(formatOutput(result));
    } catch (err: any) {
      error(`查询卡片失败: ${err.message || err}`);
    }
  });

// 退卡（解绑）
cardCommands
  .command('unbind')
  .description('退卡（解绑人员与卡片）')
  .option('-f, --file <file>', 'JSON 文件路径')
  .option('-c, --card-no <cardNo>', '卡号')
  .option('-p, --person-id <personId>', '人员 ID')
  .option('-n, --person-name <personName>', '人员姓名')
  .option('-o, --org <orgIndexCode>', '组织 ID')
  .option('-on, --org-name <orgName>', '组织名称')
  .action(async (options) => {
    try {
      const client = createHikvisionClient(config.getCLI());
      
      if (options.file) {
        const fs = await import('fs');
        // 验证 JSON 文件格式和内容
        const validated = validateJsonFile(fs.readFileSync(options.file, 'utf-8'), {
          requiredFields: ['cards'],
          maxSize: 5 * 1024 * 1024, // 5MB
        });
        const data = JSON.parse(validated.content);
        const result = await client.cardService.batchUnbind(data.cards);
        console.log(formatBatchResult(result));
      } else if (options.cardNo) {
        let personId = options.personId;
        if (!personId && options.personName) {
          personId = await findPersonIdByName(client, options.personName, options.org, options.orgName);
          if (!personId) {
            error(`未找到名为 "${options.personName}" 的人员`);
            return;
          }
        }
        
        if (!personId) {
          error('请指定 --person-id 或 --person-name');
          return;
        }
        
        await client.cardService.unbind(options.cardNo, personId);
        success('退卡成功');
      } else {
        error('请指定 --file 或 --card-no');
      }
    } catch (err: any) {
      error(`退卡失败: ${err.message || err}`);
    }
  });

// 挂失
cardCommands
  .command('loss')
  .description('批量挂失')
  .option('-f, --file <file>', 'JSON 文件路径')
  .option('-c, --card-no <cardNo>', '卡号')
  .action(async (options) => {
    try {
      const client = createHikvisionClient(config.getCLI());
      
      if (options.file) {
        const fs = await import('fs');
        // 验证 JSON 文件格式和内容
        const validated = validateJsonFile(fs.readFileSync(options.file, 'utf-8'), {
          requiredFields: ['cards'],
          maxSize: 5 * 1024 * 1024, // 5MB
        });
        const data = JSON.parse(validated.content);
        const result = await client.cardService.batchLoss(data.cards);
        console.log(formatBatchResult(result));
      } else if (options.cardNo) {
        await client.cardService.loss(options.cardNo);
        success('挂失成功');
      } else {
        error('请指定 --file 或 --card-no');
      }
    } catch (err: any) {
      error(`挂失失败: ${err.message || err}`);
    }
  });

// 解挂
cardCommands
  .command('unloss')
  .description('批量解挂')
  .option('-f, --file <file>', 'JSON 文件路径')
  .option('-c, --card-no <cardNo>', '卡号')
  .action(async (options) => {
    try {
      const client = createHikvisionClient(config.getCLI());
      
      if (options.file) {
        const fs = await import('fs');
        // 验证 JSON 文件格式和内容
        const validated = validateJsonFile(fs.readFileSync(options.file, 'utf-8'), {
          requiredFields: ['cards'],
          maxSize: 5 * 1024 * 1024, // 5MB
        });
        const data = JSON.parse(validated.content);
        const result = await client.cardService.batchUnloss(data.cards);
        console.log(formatBatchResult(result));
      } else if (options.cardNo) {
        await client.cardService.unloss(options.cardNo);
        success('解挂成功');
      } else {
        error('请指定 --file 或 --card-no');
      }
    } catch (err: any) {
      error(`解挂失败: ${err.message || err}`);
    }
  });

// ============ 内部辅助函数 ============

async function findPersonIdByName(
  client: ReturnType<typeof createHikvisionClient>,
  personName: string,
  orgIndexCode?: string,
  orgName?: string
): Promise<string | null> {
  // 如果有 orgName，先查 orgIndexCode
  let targetOrgCode = orgIndexCode;
  if (orgName && !targetOrgCode) {
    const orgs = await client.personService.getOrganizations();
    const found = orgs.find(o => o.orgName === orgName);
    if (!found) {
      return null;
    }
    targetOrgCode = found.orgIndexCode;
  }

  const list = await client.personService.list({
    pageNo: 1,
    pageSize: 50,
    personName,
    orgIndexCode: targetOrgCode,
  });

  const persons = (list as any).list ?? [];
  if (persons.length === 0) {
    return null;
  }
  if (persons.length === 1) {
    return persons[0].personId;
  }
  
  console.log(`找到 ${persons.length} 条匹配记录，请使用 --person-id 指定：`);
  for (const p of persons) {
    console.log(`  ${p.personId}  ${p.personName}  ${p.phoneNo || '-'}  org: ${p.orgIndexCode}`);
  }
  return null;
}