/**
 * 共享常量定义
 * 集中管理全项目使用的常量，避免重复定义
 */

/**
 * 车辆系统分类 ID（来自海康 API：getVehicleInfoPage 返回的 categoryCode）
 * 注意：这是 API 返回的实际值，不能修改
 */
export const SYSTEM_CATEGORY_IDS = {
  FIXED: '10',      // 固定车
  TEMPORARY: '11',  // 临时车
  SPECIAL: '14',    // 特殊车辆
  BLACKLIST: '9',   // 黑名单
  RESERVATION: '12', // 预约车
  GROUP: '13',      // 群组车
};

/**
 * 系统分类 ID 数组（用于判断是否是系统分类）
 */
export const SYSTEM_CATEGORY_ID_ARRAY = ['9', '10', '11', '12', '13', '14'];

/**
 * 系统分类名称映射
 */
export const SYSTEM_CATEGORY_NAME_MAP: Record<string, string> = {
  '9': '黑名单',
  '10': '固定车',
  '11': '临时车',
  '12': '预约车',
  '13': '群组车',
  '14': '特殊车辆',
};

/**
 * 获取车辆分类名称
 */
export function getCategoryName(categoryId: string | number): string {
  const id = String(categoryId);
  return SYSTEM_CATEGORY_NAME_MAP[id] || '未知分类';
}

/**
 * 车辆分类选项（用于下拉选择）
 */
export const VEHICLE_CATEGORY_OPTIONS = [
  { value: SYSTEM_CATEGORY_IDS.FIXED, label: '固定车' },
  { value: SYSTEM_CATEGORY_IDS.TEMPORARY, label: '临时车' },
  { value: SYSTEM_CATEGORY_IDS.SPECIAL, label: '特殊车辆' },
];

/**
 * 性别选项
 */
export const GENDER_OPTIONS = [
  { value: '1', label: '男' },
  { value: '2', label: '女' },
];

/**
 * 人员状态选项
 */
export const PERSON_STATUS_OPTIONS = [
  { value: '0', label: '正常' },
  { value: '1', label: '禁用' },
  { value: '2', label: '离职' },
];

/**
 * 卡片状态选项
 */
export const CARD_STATUS_OPTIONS = [
  { value: '0', label: '正常' },
  { value: '1', label: '挂失' },
  { value: '2', label: '退卡' },
  { value: '3', label: '损坏' },
];

/**
 * API 服务端口常量
 */
export const PORTS = {
  API_SERVER: 3000,
  MANAGER: 3001,
  WEB: 3030,
};

/**
 * 默认分页配置
 */
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 20,
  MAX_PAGE_SIZE: 1000,
};

/**
 * 卡片默认过期时间
 */
export const DEFAULT_CARD_END_DATE = '2037-12-31';

/**
 * 根组织代码
 */
export const ROOT_ORG_CODE = 'root00000000';