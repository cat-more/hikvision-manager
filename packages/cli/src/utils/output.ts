/**
 * CLI 输出格式化
 */

import Table from 'cli-table3';
import { config } from './config';

export type OutputFormat = 'table' | 'json' | 'yaml';

export interface TableOptions {
  title?: string;
  columns?: string[];
  rows?: any[][];
}

/**
 * 格式化输出
 */
export function formatOutput(data: any, format?: OutputFormat): string {
  const cfg = config.getCLI();
  const outputFormat = format || (cfg?.outputFormat || 'table');
  
  switch (outputFormat) {
    case 'json':
      return JSON.stringify(data, null, 2);
    case 'yaml':
      return formatYaml(data);
    case 'table':
    default:
      return formatTable(data);
  }
}

/**
 * 表格输出
 */
export function formatTable(data: any): string {
  if (!data || typeof data !== 'object') {
    return String(data);
  }

  // 处理数组数据（直接返回数组）
  if (Array.isArray(data)) {
    if (data.length === 0) {
      return '📭 暂无数据';
    }
    
    const columns = Object.keys(data[0]);
    const table = new Table({
      head: columns,
      style: { head: ['cyan'], border: ['gray'] },
    });
    
    data.forEach((item: any) => {
      const row = columns.map((col) => item[col] ?? '');
      table.push(row);
    });
    
    return table.toString();
  }

  // 处理分页数据
  if (data.list && Array.isArray(data.list)) {
    const title = data.total 
      ? `📊 共 ${data.total} 条记录 (当前 ${data.list.length} 条)`
      : '';
    
    if (data.list.length === 0) {
      return '📭 暂无数据';
    }
    
    const columns = Object.keys(data.list[0]);
    const table = new Table({
      head: columns,
      style: { head: ['cyan'], border: ['gray'] },
    });
    
    data.list.forEach((item: any) => {
      const row = columns.map((col) => item[col] ?? '');
      table.push(row);
    });
    
    const output = table.toString();
    return title ? `${title}\n\n${output}` : output;
  }

  // 处理包含 data 数组的对象（如 { data: [...] }）
  if (data.data && Array.isArray(data.data)) {
    if (data.data.length === 0) {
      return '📭 暂无数据';
    }
    
    const columns = Object.keys(data.data[0]);
    const table = new Table({
      head: columns,
      style: { head: ['cyan'], border: ['gray'] },
    });
    
    data.data.forEach((item: any) => {
      const row = columns.map((col) => item[col] ?? '');
      table.push(row);
    });
    
    return table.toString();
  }

  // 处理对象数据
  return JSON.stringify(data, null, 2);
}

/**
 * YAML 输出（简化版）
 */
function formatYaml(data: any): string {
  if (data === null || data === undefined) {
    return 'null';
  }
  
  if (typeof data !== 'object') {
    return String(data);
  }
  
  if (Array.isArray(data)) {
    return data.map((item: any, i: number) => `- ${formatYaml(item)}`).join('\n');
  }
  
  return Object.entries(data)
    .map(([key, value]: [string, any]) => `${key}: ${formatYaml(value)}`)
    .join('\n');
}

/**
 * 成功消息
 */
export function success(message: string): void {
  console.log(`✅ ${message}`);
}

/**
 * 错误消息
 */
export function error(message: string): void {
  console.error(`❌ ${message}`);
}

/**
 * 警告消息
 */
export function warn(message: string): void {
  console.warn(`⚠️ ${message}`);
}

/**
 * 信息消息
 */
export function info(message: string): void {
  console.log(`ℹ️ ${message}`);
}

/**
 * 批量操作结果输出
 */
export function formatBatchResult(result: { success: number; failed: number; details?: any[] }): string {
  const lines = [
    `📊 批量操作完成`,
    `  ✅ 成功: ${result.success}`,
    `  ❌ 失败: ${result.failed}`,
  ];
  
  if (result.failed > 0 && result.details) {
    lines.push('');
    lines.push('失败详情:');
    result.details.forEach((detail: any, i: number) => {
      if (!detail.success) {
        lines.push(`  ${i + 1}. ${detail.message || '未知错误'}`);
      }
    });
  }
  
  return lines.join('\n');
}