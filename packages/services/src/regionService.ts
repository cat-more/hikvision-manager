/**
 * 区域业务服务（平台无关）
 */

import { IRegionAPI } from 'hikvision-api-lib';
import { Region, CreateRegionDTO, UpdateRegionDTO, RegionQueryParams, RegionIncrementResult } from 'hikvision-api-lib';
import { PagedResult, BatchResult } from 'hikvision-api-lib';

export class RegionService {
  private regionAPI: IRegionAPI;

  constructor(regionAPI: IRegionAPI) {
    this.regionAPI = regionAPI;
  }

  /**
   * 获取根区域
   */
  async getRootRegion(): Promise<Region> {
    return this.regionAPI.getRootRegion();
  }

  /**
   * 查询区域列表
   */
  async list(params: RegionQueryParams): Promise<PagedResult<Region>> {
    return this.regionAPI.listRegions(params);
  }

  /**
   * 获取区域详情
   */
  async getById(indexCode: string): Promise<Region> {
    return this.regionAPI.getRegionById(indexCode);
  }

  /**
   * 获取下级区域
   */
  async getChildRegions(parentIndexCode: string): Promise<Region[]> {
    return this.regionAPI.getChildRegions(parentIndexCode);
  }

  /**
   * 获取区域详情（根据编号）
   */
  async getRegionDetail(indexCode: string): Promise<Region> {
    return this.regionAPI.getRegionDetail(indexCode);
  }

  /**
   * 批量添加区域
   */
  async batchAdd(regions: CreateRegionDTO[]): Promise<BatchResult> {
    return this.regionAPI.batchAddRegions(regions);
  }

  /**
   * 修改区域
   */
  async update(indexCode: string, data: UpdateRegionDTO): Promise<void> {
    return this.regionAPI.updateRegion(indexCode, data);
  }

  /**
   * 批量删除区域
   */
  async batchDelete(indexCodes: string[]): Promise<BatchResult> {
    return this.regionAPI.batchDeleteRegions(indexCodes);
  }

  /**
   * 增量同步
   */
  async syncIncrement(startTime: string, endTime: string): Promise<RegionIncrementResult> {
    return this.regionAPI.syncRegionsIncrement(startTime, endTime);
  }
}