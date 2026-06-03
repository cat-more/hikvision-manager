/**
 * 车辆 API 接口定义
 * 
 * API 文档参考：
 * - 车辆及车库信息接口: 05车辆管理_车辆及车库信息接口.md
 * - 停车场功能接口: 05车辆管理_停车场功能接口.md
 * - 附录A.80 默认车辆分类
 * 
 * 重要概念澄清（2026-05-23）：
 * - 车辆群组 (car-group)：停车场功能，用于车辆出入控制
 * - 车辆分类 (category)：系统预置分类（固定车、临时车等）+ 自定义群组
 * 
 * 注意：车辆群组仅用于停车场管理，与人员通行无关
 */

import { PagedResult, BatchResult } from './types/common';
import { CreateUpdateVehicleDTO, VehicleQueryParams, VehicleGroup, ParkingLot, Entrance, Roadway, Vehicle } from './types/vehicle';

export { Vehicle, CreateUpdateVehicleDTO, VehicleQueryParams, VehicleGroup, ParkingLot, Entrance, Roadway };

// ========== 车辆群组实体 ==========

/**
 * 车辆群组实体
 * 说明：统一表示车辆分类和车辆群组
 * - 短数字（如 9,10,11）：系统预置分类（固定车、临时车等）
 * - 带字母字符串（如 UUID）：用户自定义群组
 */
export interface CarGroupEntity {
  groupId: string;
  groupName: string;
  groupType: '0' | '1';
  description?: string;
  regionIndexCode?: string;
  /** 类型标识：system=系统分类, custom=自定义群组 */
  type?: 'system' | 'custom';
}

// IVehicleAPI 接口
export interface IVehicleAPI {
  // ========== 车辆 CRUD ==========
  saveOrUpdate(data: CreateUpdateVehicleDTO): Promise<Vehicle>;
  batchCreate(data: CreateUpdateVehicleDTO[]): Promise<BatchResult>;
  deleteVehicle(vehicleId: string): Promise<void>;
  batchDeleteVehicles(vehicleIds: string[]): Promise<BatchResult>;
  update(vehicleId: string, data: CreateUpdateVehicleDTO): Promise<Vehicle>;
  
  // ========== 查询 ==========
  list(params: VehicleQueryParams): Promise<PagedResult<Vehicle>>;
  getById(vehicleId: string): Promise<Vehicle>;
  getByPlateNo(plateNo: string): Promise<Vehicle>;
  
  // ========== 车辆群组管理（分类 + 群组统一管理）==========
  // API: /artemis/api/pms/v1/car/category/*
  
  /**
   * 查询车辆群组列表（统一查询，不区分分类和群组）
   * 返回所有群组：系统预置分类 + 自定义群组
   */
  listGroups(): Promise<CarGroupEntity[]>;
  
  /**
   * 查询车辆分类列表（系统预置分类）
   * 分类 ID：9=黑名单, 10=固定车, 11=临时车, 12=预约车, 13=群组车, 14=特殊车
   */
  listCategories(): Promise<CarGroupEntity[]>;
  
  /**
   * 查询自定义车辆群组列表
   */
  listCarGroups(): Promise<CarGroupEntity[]>;
  
  /**
   * 添加车辆群组（自定义群组）
   */
  addGroup(data: { groupName: string; groupType?: '0' | '1'; description?: string }): Promise<CarGroupEntity>;
  
  /**
   * 更新车辆群组
   */
  updateGroup(groupId: string, data: { groupName?: string; groupType?: '0' | '1'; description?: string }): Promise<void>;
  
  /**
   * 删除车辆群组
   */
  deleteGroup(groupId: string): Promise<void>;
  
  /**
   * 车辆群组绑定/解绑
   */
  bindGroup(
    vehicleIds: string,
    categoryCode: string,
    regionIndexCode: string,
    operation: 1 | 2
  ): Promise<Array<{
    vehicleId: string;
    plateNo: string;
    cardNo?: string;
    personId?: string;
    personName?: string;
    categoryCode: string;
    categoryName: string;
    regionIndexCode: string;
  }>>;
  
  // ========== 停车场基础查询 ==========
  listParkingLots(): Promise<ParkingLot[]>;
  listEntrances(parkIndexCodes: string): Promise<Entrance[]>;
  listRoadways(entranceIndexCodes: string): Promise<Roadway[]>;
  
  // ========== 增量同步 ==========
  syncIncrement(startTime: string, endTime: string): Promise<{
    added: Vehicle[];
    modified: Vehicle[];
    deleted: string[];
  }>;
}