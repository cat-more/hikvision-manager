/**
 * 资源相关类型定义
 */

import { PaginationParams } from './common';

// 资源实体
export interface Resource {
  indexCode: string;
  name: string;
  resourceType: string; // camera, encodeDevice, alarmHost, etc.
  parentIndexCode?: string;
  parentResourceType?: string;
  regionIndexCode?: string;
  regionPath?: string;
  available?: boolean;
  createTime?: string;
  updateTime?: string;
  [key: string]: any; // 扩展字段
}

// 资源查询参数
export interface ResourceQueryParams extends PaginationParams {
  resourceType?: string;
  parentIndexCode?: string;
  parentResourceType?: string;
  regionIndexCode?: string;
  name?: string;
  indexCodes?: string[];
}

// 批量查询资源详情
export interface ResourceDetailParams {
  indexCodes: string[];
  resourceType: string;
}

// 增量同步结果
export interface ResourceIncrementResult {
  added: Resource[];
  modified: Resource[];
  deleted: string[];
}