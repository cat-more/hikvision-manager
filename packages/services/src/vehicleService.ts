/**
 * 车辆业务服务（平台无关）
 * 
 * 重要概念澄清（2026-05-23）：
 * - 车辆群组 (car-group)：停车场功能，用于车辆出入控制
 * - 车辆分类 (category)：系统预置分类（固定车、临时车等）+ 自定义群组
 * 
 * 注意：车辆群组仅用于停车场管理，与人员通行无关
 */

import { IVehicleAPI, Vehicle, CreateUpdateVehicleDTO, VehicleQueryParams } from 'hikvision-api-lib';
import { PagedResult } from 'hikvision-api-lib';

// ========== 类型定义 ==========

/**
 * 车辆群组实体
 * 说明：统一表示车辆分类和车辆群组
 * - 短数字（如 9,10,11）：系统预置分类
 * - 带字母字符串（如 UUID）：用户自定义群组
 */
export interface CarGroupEntity {
  groupId: string;
  groupName: string;
  groupType: '0' | '1';
  description?: string;
  regionIndexCode?: string;
  type?: 'system' | 'custom';
}

export class VehicleService {
  private vehicleAPI: IVehicleAPI;

  constructor(vehicleAPI: IVehicleAPI) {
    this.vehicleAPI = vehicleAPI;
  }

  // ========== 基础车辆 CRUD ==========

  /**
   * 添加/更新车辆
   */
  async saveOrUpdate(data: {
    plateNo: string;
    plateType?: number;
    vehicleType?: string;
    vehicleColor?: string;
    vehicleModel?: string;
    personId?: string;
    vehicleId?: string;
    groupId?: string;
  }): Promise<Vehicle> {
    const dto: CreateUpdateVehicleDTO = {
      plateNo: data.plateNo,
      plateType: data.plateType,
      vehicleType: data.vehicleType,
      vehicleColor: data.vehicleColor,
      vehicleModel: data.vehicleModel,
      personId: data.personId,
      groupId: data.groupId,
    };
    return this.vehicleAPI.saveOrUpdate(dto);
  }

  /**
   * 批量添加车辆
   */
  async batchAdd(vehicles: CreateUpdateVehicleDTO[]): Promise<{ success: number; failed: number }> {
    return this.vehicleAPI.batchCreate(vehicles);
  }

  /**
   * 删除车辆
   */
  async delete(vehicleId: string): Promise<void> {
    await this.vehicleAPI.deleteVehicle(vehicleId);
  }

  /**
   * 更新车辆
   */
  async update(vehicleId: string, data: CreateUpdateVehicleDTO): Promise<Vehicle> {
    return this.vehicleAPI.update(vehicleId, data);
  }

  /**
   * 查询车辆列表
   */
  async list(params: { pageNo: number; pageSize: number; plateNo?: string; personName?: string; personId?: string; groupId?: string; vehicleType?: string; status?: string }): Promise<PagedResult<Vehicle>> {
    const queryParams: VehicleQueryParams = {
      pageNo: params.pageNo,
      pageSize: params.pageSize,
      plateNo: params.plateNo,
      personName: params.personName,
      personId: params.personId,
      groupId: params.groupId,
      vehicleType: params.vehicleType,
      status: params.status,
    };
    return this.vehicleAPI.list(queryParams);
  }

  /**
   * 获取车辆详情
   */
  async getById(vehicleId: string): Promise<Vehicle> {
    return this.vehicleAPI.getById(vehicleId);
  }

  /**
   * 根据车牌号获取车辆
   */
  async getByPlateNo(plateNo: string): Promise<Vehicle> {
    return this.vehicleAPI.getByPlateNo(plateNo);
  }

  /**
   * 批量删除车辆
   */
  async batchDelete(vehicleIds: string[]): Promise<{ success: number; failed: number }> {
    return this.vehicleAPI.batchDeleteVehicles(vehicleIds);
  }

  // ========== 车辆群组管理 ==========
  // API: /artemis/api/pms/v1/car/category/*

  /**
   * 查询车辆群组列表（统一查询，不区分分类和群组）
   * 返回所有群组：系统预置分类 + 自定义群组
   */
  async listGroups(): Promise<CarGroupEntity[]> {
    return this.vehicleAPI.listGroups();
  }

  /**
   * 查询车辆分类列表（系统预置分类）
   * 分类 ID：9=黑名单, 10=固定车, 11=临时车, 12=预约车, 13=群组车, 14=特殊车
   */
  async listCategories(): Promise<CarGroupEntity[]> {
    return this.vehicleAPI.listCategories();
  }

  /**
   * 查询自定义车辆群组列表
   */
  async listCarGroups(): Promise<CarGroupEntity[]> {
    return this.vehicleAPI.listCarGroups();
  }

  /**
   * 添加车辆群组（自定义群组）
   */
  async addGroup(data: { groupName: string; groupType?: '0' | '1'; description?: string }): Promise<CarGroupEntity> {
    return this.vehicleAPI.addGroup(data);
  }

  /**
   * 更新车辆群组
   */
  async updateGroup(groupId: string, data: { groupName?: string; groupType?: '0' | '1'; description?: string }): Promise<void> {
    return this.vehicleAPI.updateGroup(groupId, data);
  }

  /**
   * 删除车辆群组
   */
  async deleteGroup(groupId: string): Promise<void> {
    return this.vehicleAPI.deleteGroup(groupId);
  }

  /**
   * 车辆群组绑定/解绑
   * @param vehicleIds 车辆 ID（多个用逗号分隔）
   * @param categoryCode 群组编号（分类或群组）
   * @param regionIndexCode 区域编号
   * @param operation 1:绑定 2:解绑
   */
  async bindGroup(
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
  }>> {
    return this.vehicleAPI.bindGroup(vehicleIds, categoryCode, regionIndexCode, operation);
  }

  // ========== 停车场基础查询 ==========

  /**
   * 查询停车库列表
   */
  async listParkingLots() {
    return this.vehicleAPI.listParkingLots();
  }

  /**
   * 查询出入口列表
   */
  async listEntrances(parkIndexCodes: string) {
    return this.vehicleAPI.listEntrances(parkIndexCodes);
  }

  /**
   * 查询车道列表
   */
  async listRoadways(entranceIndexCodes: string) {
    return this.vehicleAPI.listRoadways(entranceIndexCodes);
  }

  /**
   * 增量同步
   */
  async syncIncrement(startTime: string, endTime: string) {
    return this.vehicleAPI.syncIncrement(startTime, endTime);
  }
}