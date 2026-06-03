/**
 * HTTP 客户端接口定义
 * 
 * 抽象 HTTP 请求能力，供不同平台实现：
 * - Node.js: 使用 https 模块
 * - Browser: 使用 fetch API
 */

export interface HttpRequestOptions {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  uri: string;
  data?: object;
  headers?: Record<string, string>;
}

export interface HttpResponse<T = any> {
  code: string;
  msg: string;
  data?: T;
}

export interface IHttpClient {
  /**
   * 通用请求方法
   */
  request<T>(options: HttpRequestOptions): Promise<HttpResponse<T>>;

  /**
   * GET 请求
   */
  get<T>(uri: string, params?: object): Promise<HttpResponse<T>>;

  /**
   * POST 请求
   */
  post<T>(uri: string, data?: object): Promise<HttpResponse<T>>;

  /**
   * PUT 请求
   */
  put<T>(uri: string, data?: object): Promise<HttpResponse<T>>;

  /**
   * DELETE 请求
   */
  delete<T>(uri: string): Promise<HttpResponse<T>>;
}