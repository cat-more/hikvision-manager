/**
 * 资源 API 接口定义
 */

import { Resource, ResourceQueryParams, ResourceIncrementResult, ResourceDetailParams } from './types/resource';
import { PagedResult, BatchResult } from './types/common';

export interface IResourceAPI {
  // 资源查询
  listResources(params: ResourceQueryParams): Promise<PagedResult<Resource>>;
  listResourcesV2(params: ResourceQueryParams): Promise<PagedResult<Resource>>;
  getChildResources(parentIndexCode: string, parentResourceType?: string): Promise<Resource[]>;
  getChildResourcesV2(parentIndexCode: string, parentResourceType?: string): Promise<Resource[]>;
  getResourceList(regionIndexCode: string): Promise<Resource[]>;
  getResourceListV2(params: ResourceQueryParams): Promise<PagedResult<Resource>>;
  
  // 资源详情
  getResourceById(indexCode: string): Promise<Resource>;
  getResourcesDetail(params: ResourceDetailParams): Promise<Resource[]>;
  
  // 增量同步
  syncResourcesIncrement(startTime: string, endTime: string): Promise<ResourceIncrementResult>;
}