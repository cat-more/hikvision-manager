/**
 * Node.js HTTP 客户端实现
 * 
 * 实现 IHttpClient 接口，使用 Node.js https 模块发送请求
 * 使用 crypto 模块生成海康平台签名
 */

import https from 'https';
import crypto from 'crypto';
import { IHttpClient, HttpResponse } from 'hikvision-api-lib';

export interface NodeHttpClientConfig {
  host: string;
  appKey: string;
  appSecret: string;
  /** 是否跳过 TLS 证书验证（仅用于测试环境） */
  skipTlsVerify?: boolean;
  /** 自定义 HTTPS Agent */
  httpsAgent?: https.Agent;
}

/**
 * 生成海康平台签名
 */
function generateSignature(appSecret: string, method: string, uri: string, contentType: string, timestamp: string): string {
  // 海康标准签名格式：METHOD + "\n" + Content-Type + "\n" + URI + "\n" + Timestamp
  // 注：如果海康 API 要求 timestamp 参与签名，取消下面注释并修改签名格式
  // const stringToSign = `${method.toUpperCase()}\n${contentType}\n${uri}\n${timestamp}`;
  const stringToSign = `${method.toUpperCase()}\n${contentType}\n${uri}`;
  return crypto
    .createHmac('sha256', appSecret)
    .update(stringToSign)
    .digest('base64');
}

/**
 * 重试配置
 */
const RETRY_CONFIG = {
  maxRetries: 3,
  retryDelay: 1000, // ms
  retryableCodes: [429, 500, 502, 503, 504],
};

/**
 * Node.js HTTP 客户端实现
 */
export class NodeHttpClient implements IHttpClient {
  private host: string;
  private appKey: string;
  private appSecret: string;
  private skipTlsVerify: boolean;
  private httpsAgent?: https.Agent;

  constructor(config: NodeHttpClientConfig) {
    this.host = config.host.includes(':') ? config.host : `${config.host}:443`;
    this.appKey = config.appKey;
    this.appSecret = config.appSecret;
    this.skipTlsVerify = config.skipTlsVerify ?? process.env.NODE_ENV !== 'production';
    this.httpsAgent = config.httpsAgent;
  }

  private getTimestamp(): string {
    // 海康 API 通常使用秒级时间戳
    return Math.floor(Date.now() / 1000).toString();
  }

  /**
   * 构建查询参数字符串
   */
  private buildQueryString(params?: Record<string, any>): string {
    if (!params) return '';
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        searchParams.append(key, String(value));
      }
    });
    return searchParams.toString();
  }

  /**
   * 带重试的请求
   */
  private async requestWithRetry<T>(options: { method: string; uri: string; data?: object; params?: object }): Promise<HttpResponse<T>> {
    let lastError: Error | null = null;

    for (let attempt = 0; attempt <= RETRY_CONFIG.maxRetries; attempt++) {
      try {
        return await this.doRequest<T>(options);
      } catch (error: any) {
        lastError = error;

        // 检查是否应该重试
        if (attempt < RETRY_CONFIG.maxRetries) {
          const shouldRetry =
            RETRY_CONFIG.retryableCodes.includes(error.statusCode) ||
            error.code === 'ECONNRESET' ||
            error.code === 'ETIMEDOUT';

          if (shouldRetry) {
            // 指数退避
            const delay = RETRY_CONFIG.retryDelay * Math.pow(2, attempt);
            await new Promise(resolve => setTimeout(resolve, delay));
            continue;
          }
        }

        throw error;
      }
    }

    throw lastError || new Error('Request failed after retries');
  }

  /**
   * 执行实际请求
   */
  private async doRequest<T>(options: { method: string; uri: string; data?: object; params?: object }): Promise<HttpResponse<T>> {
    // 构建 URI（GET 请求添加查询参数）
    let uri = options.uri;
    if (options.method === 'GET' && options.params) {
      const queryString = this.buildQueryString(options.params);
      uri = queryString ? `${options.uri}${options.uri.includes('?') ? '&' : '?'}${queryString}` : options.uri;
    }

    return new Promise((resolve, reject) => {
      const body = options.data ? JSON.stringify(options.data) : undefined;
      const headers = this.buildHeaders(options.method.toUpperCase(), uri, body);

      const reqOptions: https.RequestOptions = {
        hostname: this.host.split(':')[0],
        port: this.host.includes(':') ? this.host.split(':')[1] : 443,
        path: uri,
        method: options.method.toUpperCase(),
        headers,
        rejectUnauthorized: !this.skipTlsVerify,
      };

      if (this.httpsAgent) {
        reqOptions.agent = this.httpsAgent;
      }

      const req = https.request(reqOptions, (res) => {
        let dataStr = '';

        res.on('data', (chunk) => {
          dataStr += chunk;
        });

        res.on('end', () => {
          try {
            const response = JSON.parse(dataStr);
            // 如果响应状态码表示错误，抛出错误
            if (res.statusCode && res.statusCode >= 400) {
              const error: any = new Error(response.msg || response.message || `HTTP ${res.statusCode}`);
              error.statusCode = res.statusCode;
              error.response = response;
              reject(error);
              return;
            }
            resolve(response as HttpResponse<T>);
          } catch (e) {
            reject(new Error(`Invalid JSON response: ${dataStr}`));
          }
        });
      });

      req.on('error', (e) => {
        reject(e);
      });

      req.setTimeout(30000, () => {
        req.destroy();
        reject(new Error('Request timeout'));
      });

      if (body) {
        req.write(body);
      }

      req.end();
    });
  }

  private buildHeaders(method: string, uri: string, body?: string): Record<string, string> {
    const timestamp = this.getTimestamp();
    const contentType = 'application/json';
    const signature = generateSignature(this.appSecret, method, uri, contentType, timestamp);
    
    return {
      'Content-Type': contentType,
      'X-Ca-Key': this.appKey,
      'X-Ca-Timestamp': timestamp,
      'X-Ca-Signature': signature,
    };
  }

  async request<T>(options: { method: string; uri: string; data?: object; params?: object }): Promise<HttpResponse<T>> {
    return this.requestWithRetry<T>(options);
  }

  async get<T>(uri: string, params?: object): Promise<HttpResponse<T>> {
    return this.requestWithRetry<T>({ method: 'GET', uri, params });
  }

  async post<T>(uri: string, data?: object): Promise<HttpResponse<T>> {
    return this.request<T>({ method: 'POST', uri, data });
  }

  async put<T>(uri: string, data?: object): Promise<HttpResponse<T>> {
    return this.request<T>({ method: 'PUT', uri, data });
  }

  async delete<T>(uri: string): Promise<HttpResponse<T>> {
    return this.request<T>({ method: 'DELETE', uri });
  }
}