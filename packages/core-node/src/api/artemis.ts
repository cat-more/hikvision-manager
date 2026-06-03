/**
 * Hikvision Artemis API 客户端
 * 
 * 封装海康平台 API 请求，处理签名、错误、重试等
 */

import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse, AxiosHeaders } from 'axios';
import { SignatureGenerator } from '../utils/signature';
import { HikvisionConfig, ApiResponse } from 'hikvision-api-lib';

// HikvisionError 本地定义（不导出，仅内部使用）
class HikvisionError extends Error {
  code?: string;
  statusCode?: number;
  
  constructor(message: string, code?: string, statusCode?: number) {
    super(message);
    this.name = 'HikvisionError';
    this.code = code;
    this.statusCode = statusCode;
  }
}

export class HikvisionClient {
  private config: HikvisionConfig;
  private client: AxiosInstance;
  private signatureGenerator: SignatureGenerator;

  constructor(config: HikvisionConfig) {
    this.config = config;
    this.signatureGenerator = new SignatureGenerator(config.appKey, config.appSecret);
    
    // 处理 host 是否包含端口
    const hostWithPort = config.host.includes(':') ? config.host : `${config.host}:443`;
    
    this.client = axios.create({
      baseURL: `https://${hostWithPort}`,
      timeout: 30000,
      headers: {
        'X-Ca-Key': config.appKey,
      },
      httpsAgent: config.httpsAgent || new (require('https').Agent)({ rejectUnauthorized: false }),
    });

    // 请求拦截器：添加签名
    this.client.interceptors.request.use((config) => {
      // 生成签名（海康签名格式：METHOD\nContent-Type\nURI）
      const signature = this.signatureGenerator.generate(
        config.method || 'GET',
        config.url || '',
        'application/json'
      );
      
      // 使用 AxiosHeaders 创建新的 headers 对象
      config.headers = new AxiosHeaders({
        'Content-Type': 'application/json',
        'X-Ca-Key': this.config.appKey,
        'X-Ca-Timestamp': signature.timestamp,
        'X-Ca-Signature': signature.signature,
      });
      
      return config;
    });

    // 响应拦截器：处理错误
    this.client.interceptors.response.use(
      (response) => response,
      (error) => {
        const hikvisionError = new HikvisionError(
          error.response?.data?.msg || error.message || '未知错误',
          error.response?.data?.code || 'UNKNOWN_ERROR',
          error.response?.status
        );
        throw hikvisionError;
      }
    );
  }

  /**
   * 通用请求方法
   */
  async request<T>(method: string, uri: string, data?: object): Promise<ApiResponse<T>> {
    try {
      const response: AxiosResponse<ApiResponse<T>> = await this.client.request({
        method,
        url: uri,
        data,
      });
      return response.data;
    } catch (error: any) {
      throw error;
    }
  }

  /**
   * GET 请求
   */
  async get<T>(uri: string, params?: object): Promise<ApiResponse<T>> {
    return this.request('GET', uri, params);
  }

  /**
   * POST 请求
   */
  async post<T>(uri: string, data?: object): Promise<ApiResponse<T>> {
    return this.request('POST', uri, data);
  }

  /**
   * PUT 请求
   */
  async put<T>(uri: string, data?: object): Promise<ApiResponse<T>> {
    return this.request('PUT', uri, data);
  }

  /**
   * DELETE 请求
   */
  async delete<T>(uri: string): Promise<ApiResponse<T>> {
    return this.request('DELETE', uri);
  }
}