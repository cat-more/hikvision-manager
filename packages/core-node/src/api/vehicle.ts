/**
 * 车辆管理 API（Node.js 实现）
 * 
 * API 文档参考：
 * - 车辆及车库信息接口: 05车辆管理_车辆及车库信息接口.md
 * - 停车场功能接口: 05车辆管理_停车场功能接口.md
 * - 附录A.80 默认车辆分类
 * 
 * 重要概念澄清（2026-05-23）：
 * 车辆分类和车辆群组是同一个接口返回的数据，只是 ID 形式不同：
 * - 短数字（分类）：9=黑名单, 10=固定车, 11=临时车, 12=预约车, 13=群组车, 14=特殊车
 * - 带字母字符串（群组）：用户自定义创建的群组，如 UUID 格式
 * 
 * 两个概念应用场景不同：
 * - 车辆分类：用于收费规则、放行规则配置
 * - 车辆群组：用于停车场出入控制
 */

import { IVehicleAPI, Vehicle, CreateUpdateVehicleDTO, VehicleQueryParams, ParkingLot, Entrance, Roadway, VehicleGroup } from 'hikvision-api-lib';
import { PagedResult, BatchResult, BatchDetail, IHttpClient } from 'hikvision-api-lib';

// ========== 类型定义 ==========

/**
 * 车辆群组/分类实体
 * 说明：统一表示车辆分类和车辆群组，通过 groupId 区分类型：
 * - 短数字：如 "9", "10", "11" → 系统预置分类
 * - 带字母：如 "0cdaf8aa-..." → 用户自定义群组
 */
export interface VehicleGroupEntity {
  groupId: string;      // 分组编号（短数字或 UUID）
  groupName: string;    // 分组名称
  groupType: '0' | '1'; // 分组类型（0=内部, 1=外部）
  description?: string; // 描述
  regionIndexCode?: string; // 区域编号
  /** 分组类型标识：system=系统预置, custom=自定义群组 */
  type?: 'system' | 'custom';
}

// 系统预置分类的 ID
const SYSTEM_CATEGORY_IDS = ['9', '10', '11', '12', '13', '14'];

export class VehicleAPI implements IVehicleAPI {
  private http: IHttpClient;

  constructor(http: IHttpClient) {
    this.http = http;
  }

  // ========== 辅助方法 ==========

  /**
   * 判断是否为系统预置分类
   */
  private isSystemCategory(groupId: string): boolean {
    return SYSTEM_CATEGORY_IDS.includes(groupId);
  }

  /**
   * 判断是否为自定义群组
   */
  private isCustomGroup(groupId: string): boolean {
    return !SYSTEM_CATEGORY_IDS.includes(groupId);
  }

  // ========== 基础车辆 CRUD ==========

  async saveOrUpdate(data: CreateUpdateVehicleDTO): Promise<Vehicle> {
    const payload: any = {
      plateNo: data.plateNo,
      regionIndexCode: data.regionIndexCode || 'root00000000',
    };
    
    if (data.personId) {
      payload.personId = data.personId;
    }
    
    if (data.groupId) {
      payload.vehicleGroup = data.groupId;
    }
    
    if (data.vehicleType) {
      payload.vehicleType = parseInt(data.vehicleType);
    }
    
    if (data.plateType !== undefined && data.plateType !== null) {
      payload.plateType = data.plateType;
    } else {
      payload.plateType = this.isNewEnergyVehicle(data.plateNo) ? 8 : 0;
    }
    
    if (data.vehicleColor) {
      const colorMap: Record<string, number> = {
        '蓝色': 0, '白色': 1, '黑色': 2, '红色': 3, '银色': 4,
        '灰色': 5, '黄色': 6, '绿色': 7, '其他': 8,
      };
      payload.plateColor = colorMap[data.vehicleColor] ?? 8;
    }
    
    if (data.vehicleModel) {
      payload.mark = data.vehicleModel;
    }
    
    const response = await this.http.post<{ vehicleId: string }>(
      '/artemis/api/pms/v1/car/vehicleSaveOrUpdate',
      payload
    );
    
    if (response.code === '0') {
      return {
        vehicleId: response.data?.vehicleId ?? '',
        plateNo: data.plateNo,
        vehicleType: data.vehicleType ?? '0',
        vehicleColor: data.vehicleColor,
        personId: data.personId,
        status: '0',
      };
    }
    throw new Error(response.msg);
  }

  private isNewEnergyVehicle(plateNo: string): boolean {
    const cleaned = plateNo.replace(/·/g, '');
    if (cleaned.length >= 3 && (cleaned[2] === 'D' || cleaned[2] === 'F')) {
      return true;
    }
    if (cleaned.length >= 1 && (cleaned[cleaned.length - 1] === 'D' || cleaned[cleaned.length - 1] === 'F')) {
      return true;
    }
    return false;
  }

  async batchCreate(data: CreateUpdateVehicleDTO[]): Promise<BatchResult> {
    const response = await this.http.post<{
      successCount: number;
      failedCount: number;
      details: BatchDetail[];
    }>('/artemis/api/pms/v1/car/vehicleBatchAdd', { vehicles: data });
    
    if (response.code === '0') {
      const d = response.data;
      return {
        success: d?.successCount ?? 0,
        failed: d?.failedCount ?? 0,
        details: d?.details ?? [],
      };
    }
    throw new Error(response.msg);
  }

  async update(vehicleId: string, data: CreateUpdateVehicleDTO): Promise<Vehicle> {
    const existingVehicle = await this.getByPlateNo(data.plateNo);
    
    const payload: any = {
      plateNo: data.plateNo,
      vehicleId: vehicleId,
      regionIndexCode: data.regionIndexCode || 'root00000000',
    };
    
    if (data.personId) {
      payload.personId = data.personId;
    }
    
    if (data.groupId !== undefined && data.groupId !== null && data.groupId !== '') {
      payload.vehicleGroup = data.groupId;
    }
    
    payload.vehicleType = data.vehicleType ? parseInt(data.vehicleType) : (existingVehicle?.vehicleType ? parseInt(existingVehicle.vehicleType) : 1);
    
    if (data.plateType !== undefined && data.plateType !== null) {
      payload.plateType = data.plateType;
    } else if (existingVehicle?.plateType !== undefined) {
      payload.plateType = existingVehicle.plateType;
    } else {
      payload.plateType = this.isNewEnergyVehicle(data.plateNo) ? 8 : 0;
    }
    
    if (data.vehicleColor) {
      const colorMap: Record<string, number> = {
        '蓝色': 0, '白色': 1, '黑色': 2, '红色': 3, '银色': 4,
        '灰色': 5, '黄色': 6, '绿色': 7, '其他': 8,
      };
      payload.plateColor = colorMap[data.vehicleColor] ?? 8;
    } else if (existingVehicle?.plateColor !== undefined) {
      payload.plateColor = existingVehicle.plateColor;
    } else {
      payload.plateColor = 0;
    }
    
    payload.vehicleColor = payload.plateColor;
    
    if (data.vehicleModel) {
      payload.mark = data.vehicleModel;
    }
    
    const response = await this.http.post<{ vehicleId: string }>(
      '/artemis/api/pms/v1/car/vehicleSaveOrUpdate',
      payload
    );
    
    if (response.code === '0') {
      return {
        vehicleId: response.data?.vehicleId ?? vehicleId,
        plateNo: data.plateNo,
        vehicleType: data.vehicleType ?? existingVehicle?.vehicleType ?? '1',
        vehicleColor: data.vehicleColor,
        personId: data.personId,
        groupId: data.groupId ?? existingVehicle?.groupId,
        status: '0',
      };
    }
    throw new Error(response.msg);
  }

  async deleteVehicle(vehicleId: string): Promise<void> {
    const response = await this.http.post(
      '/artemis/api/pms/v1/car/vehicleDelete',
      { vehicleIds: [vehicleId] }
    );
    
    if (response.code !== '0') {
      throw new Error(response.msg);
    }
  }

  async batchDeleteVehicles(vehicleIds: string[]): Promise<BatchResult> {
    const response = await this.http.post<{
      successCount: number;
      failedCount: number;
      details: BatchDetail[];
    }>('/artemis/api/pms/v1/car/vehicleDelete', { vehicleIds });
    
    if (response.code === '0') {
      const d = response.data;
      return {
        success: d?.successCount ?? 0,
        failed: d?.failedCount ?? 0,
        details: d?.details ?? [],
      };
    }
    throw new Error(response.msg);
  }

  async list(params: VehicleQueryParams): Promise<PagedResult<Vehicle>> {
    // 如果提供了 personId，使用 V2 advance 接口（支持 personIds 过滤）
    const useAdvanceApi = !!params.personId;
    
    if (useAdvanceApi) {
      const response = await this.http.post<{
        total: number;
        list: Vehicle[];
      }>('/artemis/api/resource/v2/vehicle/advance/vehicleList', {
        personIds: params.personId,
        pageNo: params.pageNo,
        pageSize: params.pageSize,
        isBandPerson: 1,
      });
      
      if (response.code === '0') {
        const d = response.data;
        return {
          total: d?.total ?? 0,
          list: d?.list ?? [],
        };
      }
      throw new Error(response.msg);
    }
    
    // 没有 personId 时使用常规接口
    const response = await this.http.post<{
      total: number;
      list: Vehicle[];
    }>('/artemis/api/pms/v1/car/getVehicleInfoPage', {
      ...params,
      regionIndexCode: params.regionIndexCode || 'root00000000',
    });
    
    if (response.code === '0') {
      const d = response.data;
      return {
        total: d?.total ?? 0,
        list: d?.list ?? [],
      };
    }
    throw new Error(response.msg);
  }

  async getById(vehicleId: string): Promise<Vehicle> {
    const response = await this.http.post<{
      total: number;
      list: Vehicle[];
    }>('/artemis/api/resource/v1/vehicle/advance/vehicleList', {
      vehicleId,
      pageNo: 1,
      pageSize: 1,
    });
    
    if (response.code === '0') {
      const d = response.data;
      return d?.list?.[0] ?? ({} as Vehicle);
    }
    throw new Error(response.msg);
  }

  async getByPlateNo(plateNo: string): Promise<Vehicle> {
    const response = await this.http.post<{
      total: number;
      list: Vehicle[];
    }>('/artemis/api/resource/v1/vehicle/advance/vehicleList', {
      plateNo,
      pageNo: 1,
      pageSize: 1,
    });
    
    if (response.code === '0') {
      const d = response.data;
      return d?.list?.[0] ?? ({} as Vehicle);
    }
    throw new Error(response.msg);
  }

  // ========== 车辆群组/分类管理 ==========
  // API: /artemis/api/pms/v1/car/category/*
  // 说明：同一接口返回所有分组，短数字是系统分类，UUID 是自定义群组

  /**
   * 查询车辆群组列表（统一查询，不区分分类和群组）
   * API: POST /artemis/api/pms/v1/car/category/search
   */
  async listGroups(): Promise<VehicleGroupEntity[]> {
    const response = await this.http.post<Array<{
      categoryCode: string;
      categoryName: string;
      regionIndexCode?: string;
    }>>('/artemis/api/pms/v1/car/category/search', {
      regionIndexCode: 'root00000000',
    });
    
    if (response.code === '0') {
      const data = response.data ?? [];
      return data.map((cat) => ({
        groupId: cat.categoryCode,
        groupName: cat.categoryName,
        groupType: '0' as const,
        description: cat.regionIndexCode ? `区域: ${cat.regionIndexCode}` : undefined,
        regionIndexCode: cat.regionIndexCode,
        type: this.isSystemCategory(cat.categoryCode) ? 'system' : 'custom',
      }));
    }
    throw new Error(response.msg);
  }

  /**
   * 查询车辆分类列表（系统预置分类）
   */
  async listCategories(): Promise<VehicleGroupEntity[]> {
    const groups = await this.listGroups();
    return groups.filter(g => g.type === 'system');
  }

  /**
   * 查询车辆群组列表（自定义群组）
   */
  async listCarGroups(): Promise<VehicleGroupEntity[]> {
    const groups = await this.listGroups();
    return groups.filter(g => g.type === 'custom');
  }

  /**
   * 添加车辆群组/群组
   * API: POST /artemis/api/pms/v1/car/category/add
   */
  async addGroup(data: { groupName: string; groupType?: '0' | '1'; description?: string }): Promise<VehicleGroupEntity> {
    const response = await this.http.post<{ groupId: string }>(
      '/artemis/api/pms/v1/car/category/add',
      {
        groupName: data.groupName,
        groupType: data.groupType ?? '0',
        description: data.description,
      }
    );
    
    if (response.code === '0') {
      const d = response.data;
      const groups = await this.listGroups();
      return groups.find(g => g.groupId === d?.groupId) ?? {
        groupId: d?.groupId ?? '',
        groupName: data.groupName,
        groupType: data.groupType ?? '0',
        description: data.description,
        type: 'custom',
      };
    }
    throw new Error(response.msg);
  }

  /**
   * 更新车辆群组/群组
   * API: POST /artemis/api/pms/v1/car/category/update
   */
  async updateGroup(groupId: string, data: { groupName?: string; groupType?: '0' | '1'; description?: string }): Promise<void> {
    const payload: any = { groupId };
    if (data.groupName) {
      payload.groupName = data.groupName;
    }
    if (data.groupType) {
      payload.groupType = data.groupType;
    }
    if (data.description !== undefined) {
      payload.description = data.description;
    }
    
    const response = await this.http.post(
      '/artemis/api/pms/v1/car/category/update',
      payload
    );
    
    if (response.code !== '0') {
      throw new Error(response.msg);
    }
  }

  /**
   * 删除车辆群组/群组
   * API: POST /artemis/api/pms/v1/car/category/delete
   */
  async deleteGroup(groupId: string): Promise<void> {
    const response = await this.http.post(
      '/artemis/api/pms/v1/car/category/delete',
      { groupId }
    );
    
    if (response.code !== '0') {
      throw new Error(response.msg);
    }
  }

  /**
   * 车辆群组绑定/解绑
   * API: POST /artemis/api/pms/v2/car/categoryBind
   * @param vehicleIds 车辆 ID（多个用逗号分隔）
   * @param categoryCode 分组编号（分类或群组）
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
    const response = await this.http.post<{
      vehicleInfoRespInfoList: Array<{
        vehicleId: string;
        plateNo: string;
        cardNo?: string;
        personId?: string;
        personName?: string;
        categoryCode: string;
        categoryName: string;
        regionIndexCode: string;
      }>;
    }>('/artemis/api/pms/v2/car/categoryBind', {
      vehicleIds,
      categoryCode,
      regionIndexCode,
      operation,
    });
    
    if (response.code === '0') {
      return response.data?.vehicleInfoRespInfoList ?? [];
    }
    throw new Error(response.msg);
  }

  // ========== 停车场基础查询 ==========

  async listParkingLots(): Promise<ParkingLot[]> {
    const response = await this.http.post<{ parks: ParkingLot[] }>(
      '/artemis/api/resource/v1/park/parkList'
    );
    
    if (response.code === '0') {
      return response.data?.parks ?? [];
    }
    throw new Error(response.msg);
  }

  async listEntrances(parkIndexCodes: string): Promise<Entrance[]> {
    const response = await this.http.post<{ entrances: Entrance[] }>(
      '/artemis/api/resource/v1/entrance/entranceList',
      { parkIndexCodes }
    );
    
    if (response.code === '0') {
      return response.data?.entrances ?? [];
    }
    throw new Error(response.msg);
  }

  async listRoadways(entranceIndexCodes: string): Promise<Roadway[]> {
    const response = await this.http.post<{ roadways: Roadway[] }>(
      '/artemis/api/resource/v1/roadway/roadwayList',
      { entranceIndexCodes }
    );
    
    if (response.code === '0') {
      return response.data?.roadways ?? [];
    }
    throw new Error(response.msg);
  }

  async syncIncrement(startTime: string, endTime: string): Promise<{
    added: Vehicle[];
    modified: Vehicle[];
    deleted: string[];
  }> {
    const response = await this.http.post<{
      addedVehicles: Vehicle[];
      modifiedVehicles: Vehicle[];
      deletedVehicleIds: string[];
    }>('/artemis/api/resource/v2/vehicle/vehicleIncrement', {
      startTime,
      endTime,
    });
    
    if (response.code === '0') {
      const d = response.data;
      return {
        added: d?.addedVehicles ?? [],
        modified: d?.modifiedVehicles ?? [],
        deleted: d?.deletedVehicleIds ?? [],
      };
    }
    throw new Error(response.msg);
  }
}