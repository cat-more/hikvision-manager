/**
 * HikvisionClient 接口定义
 * 所有客户端实现必须实现此接口
 */

import { ApiResponse } from './types/common';

export interface HikvisionClient {
  /**
   * 通用请求方法
   */
  request<T>(method: string, uri: string, data?: object): Promise<ApiResponse<T>>;

  /**
   * GET 请求
   */
  get<T>(uri: string, params?: object): Promise<ApiResponse<T>>;

  /**
   * POST 请求
   */
  post<T>(uri: string, data?: object): Promise<ApiResponse<T>>;

  /**
   * PUT 请求
   */
  put<T>(uri: string, data?: object): Promise<ApiResponse<T>>;

  /**
   * DELETE 请求
   */
  delete<T>(uri: string): Promise<ApiResponse<T>>;
}