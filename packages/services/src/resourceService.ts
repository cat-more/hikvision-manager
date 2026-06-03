/**
 * 资源业务服务（平台无关）
 */

import { IResourceAPI } from 'hikvision-api-lib';
import { Resource, ResourceQueryParams, ResourceIncrementResult, ResourceDetailParams } from 'hikvision-api-lib';
import { PagedResult } from 'hikvision-api-lib';

export class ResourceService {
  private resourceAPI: IResourceAPI;

  constructor(resourceAPI: IResourceAPI) {
    this.resourceAPI = resourceAPI;
  }

  /**
   * 查询资源列表
   */
  async list(params: ResourceQueryParams): Promise<PagedResult<Resource>> {
    return this.resourceAPI.listResources(params);
  }

  /**
   * 查询资源列表v2
   */
  async listV2(params: ResourceQueryParams): Promise<PagedResult<Resource>> {
    return this.resourceAPI.listResourcesV2(params);
  }

  /**
   * 获取下级资源
   */
  async getChildResources(parentIndexCode: string, parentResourceType?: string): Promise<Resource[]> {
    return this.resourceAPI.getChildResources(parentIndexCode, parentResourceType);
  }

  /**
   * 获取下级资源v2
   */
  async getChildResourcesV2(parentIndexCode: string, parentResourceType?: string): Promise<Resource[]> {
    return this.resourceAPI.getChildResourcesV2(parentIndexCode, parentResourceType);
  }

  /**
   * 获取资源列表
   */
  async getResourceList(regionIndexCode: string): Promise<Resource[]> {
    return this.resourceAPI.getResourceList(regionIndexCode);
  }

  /**
   * 获取资源详情
   */
  async getById(indexCode: string): Promise<Resource> {
    return this.resourceAPI.getResourceById(indexCode);
  }

  /**
   * 批量获取资源详情
   */
  async getResourcesDetail(params: ResourceDetailParams): Promise<Resource[]> {
    return this.resourceAPI.getResourcesDetail(params);
  }

  /**
   * 增量同步
   */
  async syncIncrement(startTime: string, endTime: string): Promise<ResourceIncrementResult> {
    return this.resourceAPI.syncResourcesIncrement(startTime, endTime);
  }
}