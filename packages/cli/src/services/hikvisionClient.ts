/**
 * Hikvision 客户端工厂
 *
 * 组合 NodeHttpClient 和 API 创建完整客户端
 * 兼容 CLI 和 Server 使用
 */

import { NodeHttpClient } from 'hikvision-core-node';
import { PersonAPI } from 'hikvision-core-node';
import { CardAPI } from 'hikvision-core-node';
import { VehicleAPI } from 'hikvision-core-node';
import { GroupAPI } from 'hikvision-core-node';
import { PersonService } from 'hikvision-services';
import { CardService } from 'hikvision-services';
import { VehicleService } from 'hikvision-services';
import { HikvisionConfig } from 'hikvision-api-lib';
import type { CLIConfig } from '../utils/config';

export interface HikvisionClientWrapper {
  client: NodeHttpClient;
  personService: PersonService;
  cardService: CardService;
  vehicleService: VehicleService;
  groupService: GroupAPI;
}

/**
 * 将 CLIConfig 转换为 HikvisionConfig
 */
function toHikvisionConfig(cfg: CLIConfig | null): HikvisionConfig {
  if (!cfg) {
    throw new Error('配置无效，请先运行 hikvision-cli config set 进行配置');
  }
  return {
    host: cfg.host,
    appKey: cfg.appKey,
    appSecret: cfg.appSecret,
  };
}

/**
 * 创建 Hikvision 客户端实例（Node.js 版）
 */
export function createHikvisionClient(config: CLIConfig | null): HikvisionClientWrapper {
  const hikConfig = toHikvisionConfig(config);

  // 创建 NodeHttpClient
  const httpClient = new NodeHttpClient({
    host: hikConfig.host,
    appKey: hikConfig.appKey,
    appSecret: hikConfig.appSecret,
  });

  // 创建 API 实例（注入 IHttpClient）
  const personAPI = new PersonAPI(httpClient);
  const cardAPI = new CardAPI(httpClient);
  const vehicleAPI = new VehicleAPI(httpClient);
  const groupAPI = new GroupAPI(httpClient);

  // 创建 Service 实例（注入 API）
  const personService = new PersonService(personAPI);
  const cardService = new CardService(cardAPI);
  const vehicleService = new VehicleService(vehicleAPI);

  return {
    client: httpClient,
    personService,
    cardService,
    vehicleService,
    groupService: groupAPI,
  };
}

export type { HikvisionConfig } from 'hikvision-api-lib';