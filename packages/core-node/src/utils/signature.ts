/**
 * Hikvision Artemis API 签名工具
 * 
 * 实现海康平台 AK/SK 签名算法
 * 
 * 签名格式（海康标准）：
 * StringToSign = METHOD + "\n" + Content-Type + "\n" + URI
 * Signature = Base64(HMAC-SHA256(AppSecret, StringToSign))
 * 
 * 注意：海康签名格式不包含 Accept header，只有 Content-Type
 */

import crypto from 'crypto';

export interface Signature {
  timestamp: string;
  signature: string;
}

export class SignatureGenerator {
  private appKey: string;
  private appSecret: string;

  constructor(appKey: string, appSecret: string) {
    this.appKey = appKey;
    this.appSecret = appSecret;
  }

  /**
   * 生成 API 签名
   * @param method HTTP 方法
   * @param uri API 路径
   * @param contentType Content-Type header 值
   * @returns 签名信息
   */
  generate(method: string, uri: string, contentType: string = 'application/json'): Signature {
    const timestamp = this.getTimestamp();
    
    // 海康签名格式：METHOD + "\n" + Content-Type + "\n" + URI
    const stringToSign = `${method.toUpperCase()}\n${contentType}\n${uri}`;
    
    // 使用 HMAC-SHA256 签名，Base64 编码
    const signature = crypto
      .createHmac('sha256', this.appSecret)
      .update(stringToSign)
      .digest('base64');

    return {
      timestamp,
      signature,
    };
  }

  /**
   * 获取当前时间戳（毫秒）
   */
  private getTimestamp(): string {
    return Date.now().toString();
  }
}