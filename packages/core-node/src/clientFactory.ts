/**
 * Hikvision 客户端工厂
 * 
 * 组合 NodeHttpClient 和 API 创建完整客户端
 * 兼容 CLI 和 Server 使用
 */

import { NodeHttpClient, NodeHttpClientConfig } from './nodeHttpClient';
import { PersonAPI } from './api/person';
import { CardAPI } from './api/card';
import { VehicleAPI } from './api/vehicle';
import { GroupAPI } from './api/group';
import { RegionAPI } from './api/region';
import { ResourceAPI } from './api/resource';
import { PersonService, CardService, VehicleService, RegionService, ResourceService } from 'hikvision-services';
import { HikvisionConfig } from 'hikvision-api-lib';

export interface HikvisionClientWrapper {
  client: NodeHttpClient;
  personService: PersonService;
  cardService: CardService;
  vehicleService: VehicleService;
  groupService: GroupAPI;
  regionService: RegionService;
  resourceService: ResourceService;
}

/**
 * 创建 Hikvision 客户端实例（Node.js 版）
 */
export function createHikvisionClient(config: HikvisionConfig): HikvisionClientWrapper {
  // 创建 NodeHttpClient
  const httpClient = new NodeHttpClient({
    host: config.host,
    appKey: config.appKey,
    appSecret: config.appSecret,
  });
  
  // 创建 API 实例（注入 IHttpClient）
  const personAPI = new PersonAPI(httpClient);
  const cardAPI = new CardAPI(httpClient);
  const vehicleAPI = new VehicleAPI(httpClient);
  const groupAPI = new GroupAPI(httpClient);
  const regionAPI = new RegionAPI(httpClient);
  const resourceAPI = new ResourceAPI(httpClient);
  
  // 创建 Service 实例（注入 API）
  const personService = new PersonService(personAPI);
  const cardService = new CardService(cardAPI);
  const vehicleService = new VehicleService(vehicleAPI);
  const regionService = new RegionService(regionAPI);
  const resourceService = new ResourceService(resourceAPI);
  
  return {
    client: httpClient,
    personService,
    cardService,
    vehicleService,
    groupService: groupAPI,
    regionService,
    resourceService,
  };
}