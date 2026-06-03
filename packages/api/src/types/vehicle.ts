/**
 * 车辆相关类型定义
 * 
 * API 文档参考：
 * - 车辆及车库信息接口: 05车辆管理_车辆及车库信息接口.md
 * - 停车场功能接口: 05车辆管理_停车场功能接口.md
 */

import { PaginationParams } from './common';
import { BatchResult } from './common';

// ========== 基础车辆类型 ==========

/**
 * 车辆实体
 */
export interface Vehicle {
  vehicleId: string;
  plateNo: string;
  personId?: string;
  personName?: string;
  vehicleType: string;
  vehicleColor?: string;
  vehicleModel?: string;
  groupId?: string;
  groupName?: string;
  status: '0' | '1';
  plateType?: number;
  plateColor?: number;
  createTime?: string;
  updateTime?: string;
  /** 车辆分类编号（来自 getVehicleInfoPage API） */
  categoryCode?: string;
  /** 车辆分类名称（来自 getVehicleInfoPage API） */
  categoryName?: string;
  /** 车辆群组 ID（来自 getVehicleInfoPage API） */
  vehicleGroup?: string;
  /** 车辆群组名称（来自 getVehicleInfoPage API） */
  vehicleGroupName?: string;
}

/**
 * 新增/更新车辆参数
 */
export interface CreateUpdateVehicleDTO {
  plateNo: string;
  personId?: string;
  vehicleType?: string;
  vehicleColor?: string;
  vehicleModel?: string;
  groupId?: string;
  regionIndexCode?: string;
  plateType?: number;
  plateColor?: number;
}

/**
 * 车辆查询参数
 */
export interface VehicleQueryParams extends PaginationParams {
  plateNo?: string;
  personName?: string;
  personId?: string;
  groupId?: string;
  vehicleType?: string;
  status?: string;
  regionIndexCode?: string;
  /** 是否绑定人员 (1: 绑定人员) */
  isBandPerson?: number;
}

// ========== 车辆分类（系统预置 + 自定义群组）==========
// API: /artemis/api/pms/v1/car/category/*

/**
 * 车辆分类
 * 说明：系统预置分类（固定车、临时车、预约车、特殊车、黑名单）+ 自定义群组
 */
export interface VehicleCategory {
  categoryCode: string;
  categoryName: string;
  regionIndexCode?: string;
}

/**
 * 车辆分类绑定结果
 */
export interface CarGroupBindResult {
  vehicleId: string;
  plateNo: string;
  cardNo?: string;
  personId?: string;
  personName?: string;
  categoryCode: string;
  categoryName: string;
  regionIndexCode: string;
}

// ========== 车辆群组（停车场功能）==========
// API: /artemis/api/pms/v1/carGroup/*

/**
 * 车辆群组
 * 说明：停车场管理中的自定义群组
 */
export interface CarGroup {
  groupCode: string;
  groupName: string;
  regionIndexCode?: string;
  createTime?: string;
}

/**
 * 车辆群组搜索结果
 */
export interface CarGroupSearchResult {
  plateNo: string;
  cardNo: string;
  groupCode: string;
  groupName: string;
}

// ========== 旧版类型（兼容）==========

/**
 * 车辆群组实体（旧版，保持兼容）
 * @deprecated 请使用 VehicleCategory 或 CarGroup
 */
export interface VehicleGroup {
  groupId: string;
  groupName: string;
  groupType: '0' | '1';
  description?: string;
  createTime?: string;
  updateTime?: string;
}

/**
 * 新增/更新分组参数（旧版，保持兼容）
 * @deprecated 请使用新的车辆群组接口
 */
export interface CreateUpdateGroupDTO {
  groupName: string;
  groupType: '0' | '1';
  description?: string;
}

// ========== 停车场基础类型 ==========

/**
 * 停车库实体
 */
export interface ParkingLot {
  parkIndexCode: string;
  parentParkIndexCode?: string;
  parkName: string;
  createTime?: string;
  updateTime?: string;
}

/**
 * 出入口实体
 */
export interface Entrance {
  entranceIndexCode: string;
  entranceName: string;
  parkIndexCode: string;
  roadNum?: number;
  createTime?: string;
  updateTime?: string;
}

/**
 * 车道实体
 */
export interface Roadway {
  roadwayIndexCode: string;
  roadwayName: string;
  roadwayType?: number;
  entranceIndexCode: string;
  createTime?: string;
  updateTime?: string;
}