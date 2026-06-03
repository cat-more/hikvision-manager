/**
 * 分组管理 API（Node.js 实现）
 */

import { IHttpClient } from 'hikvision-api-lib';
import { VehicleGroup, CreateUpdateGroupDTO } from 'hikvision-api-lib';

export class GroupAPI {
  private http: IHttpClient;

  constructor(http: IHttpClient) {
    this.http = http;
  }

  async listGroups(): Promise<VehicleGroup[]> {
    const response = await this.http.post<{ categories: VehicleGroup[] }>(
      '/artemis/api/pms/v1/car/category/search'
    );
    
    if (response.code === '0') {
      return response.data?.categories ?? [];
    }
    throw new Error(response.msg);
  }

  async addGroup(data: CreateUpdateGroupDTO): Promise<VehicleGroup> {
    const response = await this.http.post<{ groupId: string }>(
      '/artemis/api/pms/v1/car/category/add',
      data
    );
    
    if (response.code === '0') {
      const d = response.data;
      const groups = await this.listGroups();
      return groups.find(g => g.groupId === d?.groupId) ?? ({} as VehicleGroup);
    }
    throw new Error(response.msg);
  }

  async updateGroup(groupId: string, data: CreateUpdateGroupDTO): Promise<void> {
    const response = await this.http.post(
      '/artemis/api/pms/v1/car/category/update',
      { groupId, ...data }
    );
    
    if (response.code !== '0') {
      throw new Error(response.msg);
    }
  }

  async deleteGroup(groupId: string): Promise<void> {
    const response = await this.http.post(
      '/artemis/api/pms/v1/car/category/delete',
      { groupId }
    );
    
    if (response.code !== '0') {
      throw new Error(response.msg);
    }
  }
}