/**
 * CLI 输入验证工具
 */

import * as fs from 'fs';
import * as path from 'path';

export interface ValidationResult {
  valid: boolean;
  content: string;
  error?: string;
}

export interface JsonValidationOptions {
  requiredFields?: string[];
  maxSize?: number;
  maxItems?: number;
}

/**
 * 验证 JSON 文件内容
 * @param content 文件内容字符串
 * @param options 验证选项
 * @returns 验证结果
 */
export function validateJsonFile(content: string, options: JsonValidationOptions = {}): ValidationResult {
  const { requiredFields = [], maxSize = 10 * 1024 * 1024, maxItems } = options;

  // 1. 大小验证
  if (content.length > maxSize) {
    return {
      valid: false,
      content,
      error: `文件内容过大：${(content.length / 1024).toFixed(2)}KB，最大支持 ${(maxSize / 1024).toFixed(2)}KB`,
    };
  }

  // 2. JSON 格式验证
  let parsed: any;
  try {
    parsed = JSON.parse(content);
  } catch (e: any) {
    return {
      valid: false,
      content,
      error: `无效的 JSON 格式：${e.message}`,
    };
  }

  // 3. 必需字段验证
  for (const field of requiredFields) {
    if (!parsed.hasOwnProperty(field)) {
      return {
        valid: false,
        content,
        error: `缺少必需字段：${field}`,
      };
    }
  }

  // 4. 数组大小验证
  if (maxItems) {
    for (const field of requiredFields) {
      if (Array.isArray(parsed[field]) && parsed[field].length > maxItems) {
        return {
          valid: false,
          content,
          error: `${field} 数组项数量超出限制：${parsed[field].length} > ${maxItems}`,
        };
      }
    }
  }

  return {
    valid: true,
    content,
  };
}

/**
 * 验证文件路径是否安全（防止路径遍历）
 * @param filePath 文件路径
 * @param allowedDir 允许的基础目录
 * @returns 是否安全
 */
export function isPathSafe(filePath: string, allowedDir?: string): boolean {
  const resolved = path.resolve(filePath);

  // 如果提供了允许目录，检查路径是否在允许范围内
  if (allowedDir) {
    const allowedResolved = path.resolve(allowedDir);
    return resolved.startsWith(allowedResolved);
  }

  // 基本检查：路径不能包含 .. （上级目录）
  return !filePath.includes('..');
}

/**
 * 验证输入字符串是否包含危险字符
 * @param input 输入字符串
 * @returns 是否安全
 */
export function isInputSafe(input: string): boolean {
  // 检查是否有潜在的命令注入
  const dangerousPatterns = [
    /[;&|`$]/,           // 命令分隔符和管道
    /\${.*}/,            // 命令替换
    /\$\(.*\)/,          // 命令替换
  ];

  return !dangerousPatterns.some(pattern => pattern.test(input));
}

/**
 * 验证手机号格式（中国大陆）
 * @param phone 手机号
 * @returns 是否有效
 */
export function isValidPhone(phone: string): boolean {
  return /^1[3-9]\d{9}$/.test(phone);
}

/**
 * 验证身份证号格式（中国大陆）
 * @param idCard 身份证号
 * @returns 是否有效
 */
export function isValidIdCard(idCard: string): boolean {
  // 18位身份证号
  if (!/^\d{17}[\dXx]$/.test(idCard)) {
    return false;
  }

  // 校验位验证
  const weights = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2];
  const checkCodes = ['1', '0', 'X', '9', '8', '7', '6', '5', '4', '3', '2'];

  let sum = 0;
  for (let i = 0; i < 17; i++) {
    sum += parseInt(idCard[i]) * weights[i];
  }

  const checkCode = checkCodes[sum % 11];
  return idCard[17].toUpperCase() === checkCode;
}

/**
 * 验证车牌号格式（中国大陆）
 * @param plateNo 车牌号
 * @returns 是否有效
 */
export function isValidPlateNo(plateNo: string): boolean {
  // 普通车牌：省+城市字母+5位数字/字母
  // 新能源车牌：6位
  const pattern = /^[京津沪渝冀豫云辽黑湘皖鲁新苏浙赣鄂桂甘晋蒙陕吉闽贵粤青藏川宁琼使领][A-Z][A-Z0-9]{4,5}[A-Z0-9挂学警港澳]$/;
  const newEnergyPattern = /^[京津沪渝冀豫云辽黑湘皖鲁新苏浙赣鄂桂甘晋蒙陕吉闽贵粤青藏川宁琼使领][DF]$[A-Z0-9]{5}$/;

  return pattern.test(plateNo) || newEnergyPattern.test(plateNo);
}