/**
 * 海康平台通用类型定义
 */

// API 响应基础类型
export interface ApiResponse<T = any> {
  code: string;
  msg: string;
  data?: T;
}

// 分页查询参数
export interface PaginationParams {
  pageNo: number;
  pageSize: number;
}

// 分页结果
export interface PagedResult<T> {
  total: number;
  list: T[];
}

// 海康平台配置
export interface HikvisionConfig {
  host: string;
  appKey: string;
  appSecret: string;
  httpsAgent?: any;
}

// 批量操作结果
export interface BatchResult {
  success: number;
  failed: number;
  details: BatchDetail[];
}

export interface BatchDetail {
  index: number;
  success: boolean;
  message?: string;
  data?: any;
}

// 增量同步参数
export interface IncrementSyncParams {
  startTime: string;
  endTime: string;
}

// 增量同步结果
export interface IncrementSyncResult {
  added: number;
  modified: number;
  deleted: number;
  items: any[];
}