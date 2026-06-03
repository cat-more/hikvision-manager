/**
 * 资源管理 API（Node.js 实现）
 * 
 * 实现 IResourceAPI 接口，使用 IHttpClient 发送请求
 */

import { IResourceAPI } from 'hikvision-api-lib';
import { IHttpClient } from 'hikvision-api-lib';
import { Resource, ResourceQueryParams, ResourceIncrementResult, ResourceDetailParams } from 'hikvision-api-lib';
import { PagedResult } from 'hikvision-api-lib';

export class ResourceAPI implements IResourceAPI {
  private http: IHttpClient;

  constructor(http: IHttpClient) {
    this.http = http;
  }

  /**
   * 查询资源列表
   */
  async listResources(params: ResourceQueryParams): Promise<PagedResult<Resource>> {
    const response = await this.http.post<{
      total: number;
      list: Resource[];
    }>('/artemis/api/resource/v1/resource/advance/resourceList', {
      pageNo: params.pageNo,
      pageSize: params.pageSize,
      resourceType: params.resourceType,
      parentIndexCode: params.parentIndexCode,
      name: params.name,
    });

    if (response.code === '0') {
      const d = response.data;
      return {
        total: d?.total ?? 0,
        list: d?.list ?? [],
      };
    }
    throw new Error(response.msg);
  }

  /**
   * 查询资源列表v2
   */
  async listResourcesV2(params: ResourceQueryParams): Promise<PagedResult<Resource>> {
    const response = await this.http.post<{
      total: number;
      list: Resource[];
    }>('/artemis/api/resource/v2/resource/advance/resourceList', {
      pageNo: params.pageNo,
      pageSize: params.pageSize,
      resourceType: params.resourceType,
      parentIndexCode: params.parentIndexCode,
      name: params.name,
    });

    if (response.code === '0') {
      const d = response.data;
      return {
        total: d?.total ?? 0,
        list: d?.list ?? [],
      };
    }
    throw new Error(response.msg);
  }

  /**
   * 根据区域获取下级资源列表
   */
  async getChildResources(parentIndexCode: string, parentResourceType?: string): Promise<Resource[]> {
    const response = await this.http.post<{ list: Resource[] }>(
      '/artemis/api/resource/v1/resource/childList',
      { parentIndexCode, parentResourceType }
    );

    if (response.code === '0') {
      return response.data?.list ?? [];
    }
    throw new Error(response.msg);
  }

  /**
   * 根据区域获取下级资源列表v2
   */
  async getChildResourcesV2(parentIndexCode: string, parentResourceType?: string): Promise<Resource[]> {
    const response = await this.http.post<{ list: Resource[] }>(
      '/artemis/api/resource/v1/resource/child/list',
      { parentIndexCode, parentResourceType }
    );

    if (response.code === '0') {
      return response.data?.list ?? [];
    }
    throw new Error(response.msg);
  }

  /**
   * 获取资源列表
   */
  async getResourceList(regionIndexCode: string): Promise<Resource[]> {
    const response = await this.http.post<{ list: Resource[] }>(
      '/artemis/api/resource/v1/resource/resourceList',
      { regionIndexCode, pageNo: 1, pageSize: 1000 }
    );

    if (response.code === '0') {
      return response.data?.list ?? [];
    }
    throw new Error(response.msg);
  }

  /**
   * 获取资源列表v2
   */
  async getResourceListV2(params: ResourceQueryParams): Promise<PagedResult<Resource>> {
    const response = await this.http.post<{
      total: number;
      list: Resource[];
    }>('/artemis/api/resource/v1/resource/list', {
      pageNo: params.pageNo,
      pageSize: params.pageSize,
      resourceType: params.resourceType,
      parentIndexCode: params.parentIndexCode,
      regionIndexCode: params.regionIndexCode,
    });

    if (response.code === '0') {
      const d = response.data;
      return {
        total: d?.total ?? 0,
        list: d?.list ?? [],
      };
    }
    throw new Error(response.msg);
  }

  /**
   * 获取单个资源信息
   */
  async getResourceById(indexCode: string): Promise<Resource> {
    const response = await this.http.post<{ resource: Resource }>(
      '/artemis/api/resource/v1/resource/detail',
      { indexCode }
    );

    if (response.code === '0') {
      return response.data?.resource ?? ({} as Resource);
    }
    throw new Error(response.msg);
  }

  /**
   * 根据编号查询资源详细信息
   */
  async getResourcesDetail(params: ResourceDetailParams): Promise<Resource[]> {
    const response = await this.http.post<{ resources: Resource[] }>(
      '/artemis/api/resource/v1/resource/detailByIndexCodes',
      { indexCodes: params.indexCodes, resourceType: params.resourceType }
    );

    if (response.code === '0') {
      const d = response.data;
      return d?.resources ?? [];
    }
    throw new Error(response.msg);
  }

  /**
   * 增量获取资源数据
   */
  async syncResourcesIncrement(startTime: string, endTime: string): Promise<ResourceIncrementResult> {
    const response = await this.http.post<{
      addedResources: Resource[];
      modifiedResources: Resource[];
      deletedResourceIndexCodes: string[];
    }>('/artemis/api/resource/v2/resource/resourceIncrement', { startTime, endTime });

    if (response.code === '0') {
      const d = response.data;
      return {
        added: d?.addedResources ?? [],
        modified: d?.modifiedResources ?? [],
        deleted: d?.deletedResourceIndexCodes ?? [],
      };
    }
    throw new Error(response.msg);
  }
}