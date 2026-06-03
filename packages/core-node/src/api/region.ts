/**
 * 区域管理 API（Node.js 实现）
 * 
 * 实现 IRegionAPI 接口，使用 IHttpClient 发送请求
 */

import { IRegionAPI } from 'hikvision-api-lib';
import { IHttpClient } from 'hikvision-api-lib';
import { Region, CreateRegionDTO, UpdateRegionDTO, RegionQueryParams, RegionIncrementResult } from 'hikvision-api-lib';
import { PagedResult, BatchResult, BatchDetail } from 'hikvision-api-lib';

export class RegionAPI implements IRegionAPI {
  private http: IHttpClient;

  constructor(http: IHttpClient) {
    this.http = http;
  }

  /**
   * 获取根区域信息
   */
  async getRootRegion(): Promise<Region> {
    const response = await this.http.post<{
      indexCode: string;
      name: string;
      parentIndexCode: string;
      treeCode?: string;
    }>('/artemis/api/resource/v1/regions/root', {});

    if (response.code === '0') {
      const d = response.data;
      return {
        indexCode: d?.indexCode ?? '',
        name: d?.name ?? '',
        parentIndexCode: d?.parentIndexCode ?? '-1',
        treeCode: d?.treeCode,
      } as Region;
    }
    throw new Error(response.msg);
  }

  /**
   * 查询区域列表
   */
  async listRegions(params: RegionQueryParams): Promise<PagedResult<Region>> {
    const response = await this.http.post<{
      total: number;
      list: Region[];
    }>('/artemis/api/irds/v1/region/nodesByParams', {
      pageNo: params.pageNo,
      pageSize: params.pageSize,
      regionType: params.regionType,
      regionName: params.regionName,
      resourceType: params.resourceType,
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
   * 根据区域编号获取下一级区域列表v2
   */
  async getChildRegions(parentIndexCode: string): Promise<Region[]> {
    const response = await this.http.post<{ list: Region[] }>(
      '/artemis/api/irds/v1/region/childNodesByParentIndexCodes',
      { parentIndexCodes: [parentIndexCode], pageNo: 1, pageSize: 1000 }
    );

    if (response.code === '0') {
      return response.data?.list ?? [];
    }
    throw new Error(response.msg);
  }

  /**
   * 查询区域列表v2
   */
  async listRegionsV2(params: RegionQueryParams): Promise<PagedResult<Region>> {
    const response = await this.http.post<{
      total: number;
      list: Region[];
    }>('/artemis/api/resource/v1/region/advance/regionList', {
      pageNo: params.pageNo,
      pageSize: params.pageSize,
      parentIndexCode: params.parentIndexCode,
      regionName: params.regionName,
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
   * 根据区域编号获取下一级区域列表
   */
  async getChildRegionsV1(parentIndexCode: string): Promise<Region[]> {
    const response = await this.http.post<{ list: Region[] }>(
      '/artemis/api/resource/v1/region/child/list',
      { parentIndexCode, pageNo: 1, pageSize: 1000 }
    );

    if (response.code === '0') {
      return response.data?.list ?? [];
    }
    throw new Error(response.msg);
  }

  /**
   * 分页获取区域列表
   */
  async listRegionsByPage(pageNo: number, pageSize: number): Promise<PagedResult<Region>> {
    const response = await this.http.post<{
      total: number;
      list: Region[];
    }>('/artemis/api/resource/v1/region/page', { pageNo, pageSize });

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
   * 获取单个区域信息
   */
  async getRegionById(indexCode: string): Promise<Region> {
    const response = await this.http.post<{ region: Region }>(
      '/artemis/api/resource/v1/region/detail',
      { indexCode }
    );

    if (response.code === '0') {
      return response.data?.region ?? ({} as Region);
    }
    throw new Error(response.msg);
  }

  /**
   * 获取区域详情（根据编号）
   */
  async getRegionDetail(indexCode: string): Promise<Region> {
    const response = await this.http.post<{ regions: Region[] }>(
      '/artemis/api/resource/v1/region/detailByIndexCodes',
      { indexCodes: [indexCode] }
    );

    const d = response.data;
    if (response.code === '0' && d?.regions && d.regions.length > 0) {
      return d.regions[0];
    }
    throw new Error(response.msg);
  }

  /**
   * 批量删除区域
   */
  async batchDeleteRegions(indexCodes: string[]): Promise<BatchResult> {
    const response = await this.http.post<{
      successCount: number;
      failedCount: number;
      details: BatchDetail[];
    }>('/artemis/api/resource/v1/region/batch/delete', { indexCodes });

    if (response.code === '0') {
      const d = response.data;
      return {
        success: d?.successCount ?? 0,
        failed: d?.failedCount ?? 0,
        details: d?.details ?? [],
      };
    }
    throw new Error(response.msg);
  }

  /**
   * 批量添加区域
   */
  async batchAddRegions(regions: CreateRegionDTO[]): Promise<BatchResult> {
    const response = await this.http.post<{
      successes: { indexCode: string }[];
      failures: { code: string; msg: string }[];
    }>('/artemis/api/resource/v1/region/batch/add', regions);

    if (response.code === '0') {
      const d = response.data;
      return {
        success: d?.successes?.length ?? 0,
        failed: d?.failures?.length ?? 0,
        details: [
          ...(d?.successes?.map((s, i) => ({ index: i, success: true, data: s })) ?? []),
          ...(d?.failures?.map((f, i) => ({ index: i + (d?.successes?.length ?? 0), success: false, message: f.msg })) ?? []),
        ],
      };
    }
    throw new Error(response.msg);
  }

  /**
   * 修改区域
   */
  async updateRegion(indexCode: string, data: UpdateRegionDTO): Promise<void> {
    const response = await this.http.post(
      '/artemis/api/resource/v1/region/single/update',
      { indexCode, ...data }
    );

    if (response.code !== '0') {
      throw new Error(response.msg);
    }
  }

  /**
   * 增量获取区域数据
   */
  async syncRegionsIncrement(startTime: string, endTime: string): Promise<RegionIncrementResult> {
    const response = await this.http.post<{
      addedRegions: Region[];
      modifiedRegions: Region[];
      deletedRegionIndexCodes: string[];
    }>('/artemis/api/resource/v2/region/regionIncrement', { startTime, endTime });

    if (response.code === '0') {
      const d = response.data;
      return {
        added: d?.addedRegions ?? [],
        modified: d?.modifiedRegions ?? [],
        deleted: d?.deletedRegionIndexCodes ?? [],
      };
    }
    throw new Error(response.msg);
  }

  /**
   * 添加单个区域
   */
  async addRegion(data: CreateRegionDTO): Promise<Region> {
    const response = await this.http.post<{ indexCode: string }>(
      '/artemis/api/resource/v1/region/add',
      data
    );

    if (response.code === '0') {
      return {
        indexCode: response.data?.indexCode ?? '',
        name: data.name,
        parentIndexCode: data.parentIndexCode,
        regionType: data.regionType,
      } as Region;
    }
    throw new Error(response.msg);
  }
}