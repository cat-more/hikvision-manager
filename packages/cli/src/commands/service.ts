/**
 * 服务控制命令
 */

import { Command } from 'commander';
import { success, error, info } from '../utils/output';

// Manager 服务地址（可通过环境变量覆盖）
const MANAGER_HOST = process.env.MANAGER_HOST || 'http://localhost:3001';
const API_KEY = process.env.MANAGER_API_KEY || '';

// 安全警告：检测到使用 HTTP 连接非本地地址时警告
function validateManagerHost(): void {
  if (!MANAGER_HOST.startsWith('https://') && !MANAGER_HOST.includes('localhost') && !MANAGER_HOST.includes('127.0.0.1')) {
    console.warn('⚠️ 安全警告：Manager 服务使用非安全连接 (HTTP)，敏感信息可能被盗用');
  }
}

validateManagerHost();


interface ServiceStatus {
  isRunning: boolean;
  pid: number | null;
  port: number;
}

interface ApiResponse {
  success: boolean;
  message?: string;
  data?: ServiceStatus;
  pid?: number;
}

// 发送请求到 Manager
async function managerRequest(path: string, method: string = 'GET'): Promise<ApiResponse> {
  const url = `${MANAGER_HOST}${path}`;
  const headers: Record<string, string> = {};
  
  // 添加 API Key 认证
  if (API_KEY) {
    headers['X-Api-Key'] = API_KEY;
  }
  
  try {
    const res = await fetch(url, { method, headers });
    const data = await res.json();
    return data as ApiResponse;
  } catch (err: any) {
    throw new Error(`无法连接 Manager 服务 (${MANAGER_HOST}): ${err.message}`);
  }
}

// 格式化运行时间
function formatUptime(seconds: number): string {
  if (!seconds) return '-';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  return `${h}h ${m}m ${s}s`;
}

export const serviceCommands = new Command()
  .name('service')
  .description('API Server 服务控制');

// 查询服务状态
serviceCommands
  .command('status')
  .description('查询 API Server 服务状态')
  .action(async () => {
    try {
      info('正在查询服务状态...');
      const data = await managerRequest('/api/manager/status');
      
      if (!data.success) {
        error(data.message || '查询失败');
        return;
      }
      
      const { isRunning, pid, port } = data.data || {};
      
      if (isRunning) {
        console.log('🟢 API Server 服务状态: 运行中');
        console.log(`   PID:   ${pid || '-'}`);
        console.log(`   端口:  ${port || 3000}`);
      } else {
        console.log('🔴 API Server 服务状态: 已停止');
      }
    } catch (err: any) {
      error(err.message);
    }
  });

// 启动服务
serviceCommands
  .command('start')
  .description('启动 API Server 服务')
  .action(async () => {
    try {
      info('正在启动服务...');
      const data = await managerRequest('/api/manager/start', 'POST');
      
      if (data.success) {
        success(data.message || '服务已启动');
      } else {
        error(data.message || '启动失败');
      }
    } catch (err: any) {
      error(err.message);
    }
  });

// 停止服务
serviceCommands
  .command('stop')
  .description('停止 API Server 服务')
  .action(async () => {
    try {
      info('正在停止服务...');
      const data = await managerRequest('/api/manager/stop', 'POST');
      
      if (data.success) {
        success(data.message || '服务已停止');
      } else {
        error(data.message || '停止失败');
      }
    } catch (err: any) {
      error(err.message);
    }
  });

// 重启服务
serviceCommands
  .command('restart')
  .description('重启 API Server 服务')
  .action(async () => {
    try {
      info('正在重启服务...');
      const data = await managerRequest('/api/manager/restart', 'POST');
      
      if (data.success) {
        success(data.message || '服务已重启');
      } else {
        error(data.message || '重启失败');
      }
    } catch (err: any) {
      error(err.message);
    }
  });

// 查看 Manager 状态
serviceCommands
  .command('info')
  .description('查看 Manager 服务信息')
  .action(async () => {
    try {
      info('正在查询 Manager 状态...');
      const data = await managerRequest('/api/manager/status');
      
      if (!data.success) {
        error(data.message || '查询失败');
        return;
      }
      
      console.log('📋 Manager 服务信息:');
      console.log(`   地址:    ${MANAGER_HOST}`);
      console.log(`   状态:    ${data.data?.isRunning ? '运行中' : '已停止'}`);
      console.log(`   API Server PID: ${data.data?.pid || '-'}`);
      console.log(`   API Server 端口: ${data.data?.port || 3000}`);
    } catch (err: any) {
      error(err.message);
    }
  });