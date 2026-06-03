/**
 * 区域 API 接口定义
 */

import { Region, CreateRegionDTO, UpdateRegionDTO, RegionQueryParams, RegionIncrementResult } from './types/region';
import { PagedResult, BatchResult } from './types/common';

export interface IRegionAPI {
  // 区域查询
  listRegions(params: RegionQueryParams): Promise<PagedResult<Region>>;
  getRegionById(indexCode: string): Promise<Region>;
  getRootRegion(): Promise<Region>;
  getChildRegions(parentIndexCode: string): Promise<Region[]>;
  getRegionDetail(indexCode: string): Promise<Region>;
  
  // 区域 CRUD
  addRegion(data: CreateRegionDTO): Promise<Region>;
  batchAddRegions(regions: CreateRegionDTO[]): Promise<BatchResult>;
  updateRegion(indexCode: string, data: UpdateRegionDTO): Promise<void>;
  batchDeleteRegions(indexCodes: string[]): Promise<BatchResult>;
  
  // 增量同步
  syncRegionsIncrement(startTime: string, endTime: string): Promise<RegionIncrementResult>;
}