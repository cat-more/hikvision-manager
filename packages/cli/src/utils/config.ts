/**
 * CLI 配置管理
 * 
 * 统一配置路径：~/.hikvision-manager/config.json
 * 配置格式：
 * {
 *   "hikvision": { "host": "...", "appKey": "...", "appSecret": "***" },
 *   "cli": { "outputFormat": "...", "pageSize": ..., "logLevel": "..." },
 *   "apiServer": { "port": ... },
 *   "web": { "port": ... },
 *   "manager": { "port": ..., "corsOrigins": [...] },
 *   "auth": { "apiKey": "***" }
 * }
 * 
 * 配置优先级（从高到低）：
 * 1. 环境变量（HIK_HOST, HIK_APP_KEY, HIK_APP_SECRET）
 * 2. 统一配置文件（~/.hikvision-manager/config.json）
 * 3. 默认值
 */

import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';

export interface CLIConfig {
  host: string;
  appKey: string;
  appSecret: string;
  outputFormat: 'table' | 'json' | 'yaml';
  pageSize: number;
  logLevel: 'debug' | 'info' | 'warn' | 'error';
}

export interface UnifiedConfig {
  hikvision: {
    host: string;
    appKey: string;
    appSecret: string;
  };
  cli: {
    outputFormat: 'table' | 'json' | 'yaml';
    pageSize: number;
    logLevel: 'debug' | 'info' | 'warn' | 'error';
  };
  apiServer: {
    port: number;
  };
  web: {
    port: number;
  };
  manager: {
    port: number;
    corsOrigins: string[];
  };
  auth: {
    apiKey: string;
  };
}

// 默认配置
const DEFAULT_CONFIG: UnifiedConfig = {
  hikvision: {
    host: '127.0.0.1:18443',
    appKey: '',
    appSecret: '',
  },
  cli: {
    outputFormat: 'table',
    pageSize: 20,
    logLevel: 'info',
  },
  apiServer: {
    port: 3000,
  },
  web: {
    port: 3030,
  },
  manager: {
    port: 3001,
    corsOrigins: ['http://localhost:3030'],
  },
  auth: {
    apiKey: '',
  },
};

// 统一配置目录和文件
const CONFIG_DIR = path.join(os.homedir(), '.hikvision-manager');
const CONFIG_FILE = path.join(CONFIG_DIR, 'config.json');

/**
 * 配置 key 到路径的映射
 */
const KEY_MAPPING: Record<string, string[]> = {
  // hikvision
  host: ['hikvision', 'host'],
  appKey: ['hikvision', 'appKey'],
  appSecret: ['hikvision', 'appSecret'],
  // cli
  outputFormat: ['cli', 'outputFormat'],
  pageSize: ['cli', 'pageSize'],
  logLevel: ['cli', 'logLevel'],
  // apiServer
  serverPort: ['apiServer', 'port'],
  // web
  webPort: ['web', 'port'],
  // manager
  managerPort: ['manager', 'port'],
  serverCorsOrigins: ['manager', 'corsOrigins'],
  // auth
  serverApiKey: ['auth', 'apiKey'],
};

/**
 * 将值设置到嵌套对象中
 */
function setNestedValue(obj: any, pathArr: string[], value: any): void {
  let current = obj;
  for (let i = 0; i < pathArr.length - 1; i++) {
    if (!current[pathArr[i]]) {
      current[pathArr[i]] = {};
    }
    current = current[pathArr[i]];
  }
  current[pathArr[pathArr.length - 1]] = value;
}

/**
 * 从嵌套对象中获取值
 */
function getNestedValue(obj: any, pathArr: string[]): any {
  let current = obj;
  for (const key of pathArr) {
    if (current === undefined || current === null) return undefined;
    current = current[key];
  }
  return current;
}

/**
 * 确保配置目录和文件存在，不存在时自动创建
 */
function ensureConfigExists(): void {
  if (!fs.existsSync(CONFIG_DIR)) {
    fs.mkdirSync(CONFIG_DIR, { recursive: true });
  }
  if (!fs.existsSync(CONFIG_FILE)) {
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(DEFAULT_CONFIG, null, 2));
  }
}

/**
 * 从配置文件中读取完整配置
 */
function loadFromFile(): UnifiedConfig | null {
  if (fs.existsSync(CONFIG_FILE)) {
    try {
      const content = fs.readFileSync(CONFIG_FILE, 'utf-8');
      return JSON.parse(content);
    } catch (error) {
      console.warn('⚠️ 配置文件加载失败');
    }
  }
  return null;
}

/**
 * 保存配置到文件（保留所有字段）
 */
function saveToFile(config: UnifiedConfig): void {
  try {
    if (!fs.existsSync(CONFIG_DIR)) {
      fs.mkdirSync(CONFIG_DIR, { recursive: true });
    }
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2));
  } catch (error) {
    console.error('❌ 保存配置失败:', error);
  }
}

export class ConfigManager {
  private config: UnifiedConfig | null = null;

  constructor() {
    this.config = this.loadConfig();
  }

  /**
   * 加载配置：优先级环境变量 > 配置文件 > 默认值
   */
  private loadConfig(): UnifiedConfig | null {
    // 1. 尝试从环境变量读取（最高优先级）
    const envHost = process.env.HIK_HOST;
    const envAppKey = process.env.HIK_APP_KEY;
    const envAppSecret = process.env.HIK_APP_SECRET;

    const hasEnvConfig = envHost && envAppKey && envAppSecret;

    // 2. 尝试从统一配置文件读取
    const fileConfig = loadFromFile();

    // 构建完整配置
    const config: UnifiedConfig = { ...DEFAULT_CONFIG };

    if (fileConfig) {
      // 合并 hikvision
      if (fileConfig.hikvision) {
        config.hikvision = {
          host: fileConfig.hikvision.host || DEFAULT_CONFIG.hikvision.host,
          appKey: fileConfig.hikvision.appKey || '',
          appSecret: fileConfig.hikvision.appSecret || '',
        };
      }
      // 合并 cli
      if (fileConfig.cli) {
        config.cli = { ...DEFAULT_CONFIG.cli, ...fileConfig.cli };
      }
      // 合并其他字段
      if (fileConfig.apiServer) config.apiServer = { ...DEFAULT_CONFIG.apiServer, ...fileConfig.apiServer };
      if (fileConfig.web) config.web = { ...DEFAULT_CONFIG.web, ...fileConfig.web };
      if (fileConfig.manager) config.manager = { ...DEFAULT_CONFIG.manager, ...fileConfig.manager };
      if (fileConfig.auth) config.auth = { ...DEFAULT_CONFIG.auth, ...fileConfig.auth };
    }

    // 如果有环境变量，覆盖文件配置
    if (hasEnvConfig) {
      config.hikvision = {
        host: envHost!,
        appKey: envAppKey!,
        appSecret: envAppSecret!,
      };
    }

    // 如果没有有效配置，返回 null
    if (!config.hikvision.host) {
      return null;
    }

    return config;
  }

  /**
   * 获取完整配置
   */
  get(): UnifiedConfig | null {
    return this.config ? JSON.parse(JSON.stringify(this.config)) : null;
  }

  /**
   * 获取 CLI 专用配置
   */
  getCLI(): CLIConfig | null {
    if (!this.config) return null;
    return {
      host: this.config.hikvision.host,
      appKey: this.config.hikvision.appKey,
      appSecret: this.config.hikvision.appSecret,
      outputFormat: this.config.cli.outputFormat,
      pageSize: this.config.cli.pageSize,
      logLevel: this.config.cli.logLevel,
    };
  }

  /**
   * 检查是否已配置
   */
  isConfigured(): boolean {
    return this.config !== null && !!this.config.hikvision.host;
  }

  /**
   * 更新配置
   */
  update(key: string, value: any): void {
    const pathArr = KEY_MAPPING[key];
    if (!pathArr) {
      console.error(`❌ 未知配置项: ${key}`);
      return;
    }

    // 确保配置存在
    if (!this.config) {
      ensureConfigExists();
      this.config = loadFromFile() || { ...DEFAULT_CONFIG };
    }

    // 类型转换
    let processedValue: any = value;
    if (key === 'serverPort' || key === 'webPort' || key === 'managerPort') {
      processedValue = parseInt(value) || 0;
    } else if (key === 'pageSize') {
      processedValue = parseInt(value) || 20;
    } else if (key === 'serverCorsOrigins') {
      // 逗号分隔的字符串转为数组
      processedValue = value.split(',').map((s: string) => s.trim()).filter((s: string) => s);
    }

    // 设置值
    setNestedValue(this.config, pathArr, processedValue);

    // 保存到文件
    saveToFile(this.config);
  }

  /**
   * 重置配置（只重置 hikvision 和 cli 部分）
   */
  reset(): void {
    try {
      if (fs.existsSync(CONFIG_FILE)) {
        const existing = loadFromFile();
        // 只保留 apiServer、web、manager、auth 字段
        const config: UnifiedConfig = {
          hikvision: { ...DEFAULT_CONFIG.hikvision },
          cli: { ...DEFAULT_CONFIG.cli },
          apiServer: existing?.apiServer || DEFAULT_CONFIG.apiServer,
          web: existing?.web || DEFAULT_CONFIG.web,
          manager: existing?.manager || DEFAULT_CONFIG.manager,
          auth: existing?.auth || DEFAULT_CONFIG.auth,
        };
        saveToFile(config);
        this.config = config;
      }
    } catch (error) {
      console.error('❌ 重置配置失败:', error);
    }
  }

  /**
   * 获取配置路径
   */
  static getConfigPath(): string {
    return CONFIG_FILE;
  }

  /**
   * 检查配置文件是否存在
   */
  static hasConfigFile(): boolean {
    return fs.existsSync(CONFIG_FILE);
  }

  /**
   * 获取支持的配置 key 列表
   */
  static getSupportedKeys(): string[] {
    return Object.keys(KEY_MAPPING);
  }

  /**
   * 对配置中的敏感信息进行脱敏
   */
  maskSensitive(cfg: any): any {
    if (!cfg) return cfg;
    // 兼容 CLIConfig 和 UnifiedConfig
    if ('host' in cfg) {
      // CLIConfig 格式
      return {
        ...cfg,
        appKey: cfg.appKey ? `***${cfg.appKey.slice(-4)}` : '',
        appSecret: cfg.appSecret ? `***${cfg.appSecret.slice(-4)}` : '',
      };
    } else if ('hikvision' in cfg) {
      // UnifiedConfig 格式
      return {
        ...cfg,
        hikvision: {
          ...cfg.hikvision,
          appKey: cfg.hikvision.appKey ? `***${cfg.hikvision.appKey.slice(-4)}` : '',
          appSecret: cfg.hikvision.appSecret ? `***${cfg.hikvision.appSecret.slice(-4)}` : '',
        },
        auth: {
          apiKey: cfg.auth?.apiKey ? `***${cfg.auth.apiKey.slice(-4)}` : '',
        },
      };
    }
    return cfg;
  }

  /**
   * 提示用户进行配置
   */
  static promptConfig(): void {
    console.log('\n🔧 海康平台配置未设置，请进行配置：\n');
    console.log('方法一：设置环境变量');
    console.log('  export HIK_HOST=127.0.0.1:18443');
    console.log('  export HIK_APP_KEY=***');
    console.log('  export HIK_APP_SECRET=***\n');
    console.log('方法二：使用 CLI 命令配置');
    console.log('  hikvision-cli config set host 127.0.0.1:18443');
    console.log('  hikvision-cli config set appKey 你的AppKey');
    console.log('  hikvision-cli config set appSecret 你的AppSecret\n');
    console.log('配置文件位置：~/.hikvision-manager/config.json\n');
  }
}

// 导出单例
export const config = new ConfigManager();