/**
 * 区域相关类型定义
 */

import { PaginationParams } from './common';

// 区域实体
export interface Region {
  indexCode: string;
  name: string;
  parentIndexCode: string;
  treeCode?: string;
  regionType?: number; // 0: 普通区域, 1: 级联区域, 2: 楼栋单元
  available?: boolean; // 是否有权限
  level?: number;
  children?: Region[];
}

// 新增区域参数
export interface CreateRegionDTO {
  name: string;
  parentIndexCode: string;
  regionType?: number;
  indexCode?: string; // 可选：指定区域ID，为空则自动生成
}

// 更新区域参数
export interface UpdateRegionDTO {
  name?: string;
  parentIndexCode?: string;
}

// 区域查询参数
export interface RegionQueryParams extends PaginationParams {
  parentIndexCode?: string;
  regionType?: number;
  regionName?: string;
  resourceType?: string; // camera, encodeDevice 等
}

// 增量同步结果
export interface RegionIncrementResult {
  added: Region[];
  modified: Region[];
  deleted: string[];
}