/**
 * @hikvision/core-node - 海康威视平台 Node.js 版核心包
 *
 * 提供 Node.js HTTP 客户端实现和各 API 实现
 * HTTP 客户端通过 IHttpClient 接口供 services 层使用
 */

export { NodeHttpClient, NodeHttpClientConfig } from './nodeHttpClient';
export { PersonAPI } from './api/person';
export { CardAPI } from './api/card';
export { VehicleAPI } from './api/vehicle';
export { GroupAPI } from './api/group';
export { RegionAPI } from './api/region';
export { ResourceAPI } from './api/resource';
export { createHikvisionClient, HikvisionClientWrapper } from './clientFactory';

// 错误类型（BatchResult 和 BatchDetail 从 api 包导入）
export {
  HikvisionError,
  AuthError,
  BusinessError,
  NotFoundError,
  NetworkError,
  TimeoutError,
  isRetryableError,
  formatErrorMessage,
} from './errors';