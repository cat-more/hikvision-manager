/**
 * 统一错误类型定义
 * 用于海康平台 API 调用错误的分类和处理
 */

/**
 * 基础错误类
 */
export class HikvisionError extends Error {
  constructor(
    message: string,
    public code: string = 'UNKNOWN',
    public statusCode?: number,
    public details?: Record<string, any>
  ) {
    super(message);
    this.name = 'HikvisionError';
  }
}

/**
 * 认证错误
 */
export class AuthError extends HikvisionError {
  constructor(message: string, details?: Record<string, any>) {
    super(message, 'AUTH_ERROR', 401, details);
    this.name = 'AuthError';
  }
}

/**
 * 业务逻辑错误
 */
export class BusinessError extends HikvisionError {
  constructor(message: string, details?: Record<string, any>) {
    super(message, 'BUSINESS_ERROR', 400, details);
    this.name = 'BusinessError';
  }
}

/**
 * 资源未找到错误
 */
export class NotFoundError extends HikvisionError {
  constructor(resource: string, identifier: string) {
    super(`${resource} not found: ${identifier}`, 'NOT_FOUND', 404, { resource, identifier });
    this.name = 'NotFoundError';
  }
}

/**
 * 网络错误
 */
export class NetworkError extends HikvisionError {
  constructor(message: string, details?: Record<string, any>) {
    super(message, 'NETWORK_ERROR', undefined, details);
    this.name = 'NetworkError';
  }
}

/**
 * 超时错误
 */
export class TimeoutError extends HikvisionError {
  constructor(timeout: number) {
    super(`Request timeout after ${timeout}ms`, 'TIMEOUT', undefined, { timeout });
    this.name = 'TimeoutError';
  }
}

// 注意：BatchResult 类型定义在 hikvision-api-lib 的 common.ts 中
// 此处仅导出便于 core-node 内部使用

/**
 * 判断错误是否可重试
 */
export function isRetryableError(error: any): boolean {
  if (error instanceof NetworkError) return true;
  if (error instanceof TimeoutError) return true;
  if (error.statusCode && [429, 500, 502, 503, 504].includes(error.statusCode)) {
    return true;
  }
  return false;
}

/**
 * 格式化错误信息用于显示
 */
export function formatErrorMessage(error: any): string {
  if (error instanceof HikvisionError) {
    return error.message;
  }
  if (error.response?.msg) {
    return error.response.msg;
  }
  if (error.message) {
    return error.message;
  }
  return '未知错误';
}