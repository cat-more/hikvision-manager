/**
 * 人员管理 API（Node.js 实现）
 * 
 * 实现 IPersonAPI 接口，使用 IHttpClient 发送请求
 */

import { IPersonAPI } from 'hikvision-api-lib';
import { IHttpClient } from 'hikvision-api-lib';
import { Person, CreatePersonDTO, UpdatePersonDTO, PersonQueryParams, Organization, PersonAttribute, CreateOrgDTO, UpdateOrgDTO } from 'hikvision-api-lib';
import { PagedResult, BatchResult, BatchDetail } from 'hikvision-api-lib';

export class PersonAPI implements IPersonAPI {
  private http: IHttpClient;

  constructor(http: IHttpClient) {
    this.http = http;
  }

  /**
   * 新增人员
   */
  async addPerson(data: CreatePersonDTO): Promise<Person> {
    const response = await this.http.post<{ personId: string }>(
      '/artemis/api/resource/v2/person/single/add',
      data
    );

    if (response.code === '0') {
      const personId = response.data?.personId ?? '';
      // 添加成功，直接返回基本信息（不再查询，海康API查询返回值可能不稳定）
      return {
        personId,
        personName: data.personName,
        gender: data.gender || '1',
        phoneNo: data.phoneNo || null,
        jobNo: data.jobNo || null,
        orgIndexCode: data.orgIndexCode,
        orgPath: '',
        orgName: '',
        certificateType: 111,
        certificateNo: data.idCardNo || null,
        email: data.email || null,
        updateTime: new Date().toISOString(),
        status: '0',
      } as unknown as Person;
    }
    throw new Error(response.msg);
  }

  /**
   * 批量新增人员
   */
  async batchAddPersons(data: CreatePersonDTO[]): Promise<BatchResult> {
    const response = await this.http.post<{
      successCount: number;
      failedCount: number;
      details: BatchDetail[];
    }>('/artemis/api/resource/v2/person/batch/add', { persons: data });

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

  /**
   * 修改人员
   */
  async updatePerson(personId: string, data: UpdatePersonDTO): Promise<void> {
    const response = await this.http.post(
      '/artemis/api/resource/v1/person/single/update',
      { personId, ...data }
    );

    if (response.code !== '0') {
      throw new Error(response.msg);
    }
  }

  /**
   * 批量修改人员
   */
  async batchUpdatePersons(data: UpdatePersonDTO[]): Promise<BatchResult> {
    const response = await this.http.post<{
      successCount: number;
      failedCount: number;
      details: BatchDetail[];
    }>('/artemis/api/resource/v2/person/batch/update', { persons: data });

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

  /**
   * 删除人员
   */
  async deletePerson(personId: string): Promise<void> {
    const response = await this.http.post(
      '/artemis/api/resource/v1/person/batch/delete',
      { personIds: [personId] }
    );

    if (response.code !== '0') {
      throw new Error(response.msg);
    }
  }

  /**
   * 批量删除人员
   */
  async batchDeletePersons(personIds: string[]): Promise<BatchResult> {
    const response = await this.http.post<{
      successCount: number;
      failedCount: number;
      details: BatchDetail[];
    }>('/artemis/api/resource/v1/person/batch/delete', { personIds });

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

  /**
   * 查询人员列表
   */
  async listPersons(params: PersonQueryParams): Promise<PagedResult<Person>> {
    // 海康API使用 orgIndexCodes（复数）作为组织过滤参数
    const requestData: any = {
      pageNo: params.pageNo,
      pageSize: params.pageSize,
    };
    
    // 添加可选参数
    if (params.personName) requestData.personName = params.personName;
    if (params.phoneNo) requestData.phoneNo = params.phoneNo;
    if (params.idCardNo) requestData.certificateNo = params.idCardNo;
    if (params.gender) requestData.gender = params.gender;
    if (params.status) requestData.status = params.status;
    if (params.orgIndexCode) {
      requestData.orgIndexCodes = params.orgIndexCode;
      requestData.isSubOrg = false; // 不包含子组织，只搜索指定组织
    }
    
    const response = await this.http.post<{
      total: number;
      list: Person[];
    }>('/artemis/api/resource/v1/person/advance/personList', requestData);

    if (response.code === '0') {
      const d = response.data;
      return {
        total: d?.total ?? 0,
        list: d?.list ?? [],
      };
    }
    throw new Error(response.msg);
  }

  /**
   * 查询人员详情
   */
  async getPersonById(personId: string): Promise<Person> {
    const response = await this.http.post<{ total: number; list: Person[] }>(
      '/artemis/api/resource/v1/person/condition/personInfo',
      { paramName: 'personId', paramValue: [personId] }
    );

    if (response.code === '0' && response.data?.list && response.data.list.length > 0) {
      return response.data.list[0];
    }
    throw new Error('人员不存在或无法获取详情');
  }

  /**
   * 根据唯一字段查询人员
   */
  async queryPersonByUniqueField(
    field: 'idCardNo' | 'phoneNo' | 'cardNo',
    value: string
  ): Promise<Person | null> {
    const paramNameMap: Record<string, string> = {
      idCardNo: 'certificateNo',
      phoneNo: 'phoneNo',
      cardNo: 'cardNo',
    };

    const response = await this.http.post<{ total: number; list: Person[] }>(
      '/artemis/api/resource/v1/person/condition/personInfo',
      { paramName: paramNameMap[field], paramValue: [value] }
    );

    if (response.code === '0' && response.data?.list && response.data.list.length > 0) {
      return response.data.list[0];
    }
    return null;
  }

  /**
   * 检查同名人员
   */
  async checkPersonExists(personName: string, orgIndexCode: string, excludePersonId?: string): Promise<Person | null> {
    const response = await this.http.post<{ total: number; list: Person[] }>(
      '/artemis/api/resource/v2/person/advance/personList',
      { personName, orgIndexCode, pageNo: 1, pageSize: 50 }
    );
    if (response.code === '0' && response.data?.list) {
      const found = response.data.list.find(
        p => p.personName === personName && p.orgIndexCode === orgIndexCode
      );
      if (found && found.personId !== excludePersonId) {
        return found;
      }
    }
    return null;
  }

  /**
   * 获取组织列表
   */
  async listOrganizations(): Promise<Organization[]> {
    const response = await this.http.post<{ list: Organization[] }>(
      '/artemis/api/resource/v1/org/advance/orgList',
      { pageNo: 1, pageSize: 1000 }
    );

    if (response.code === '0') {
      return response.data?.list ?? [];
    }
    throw new Error(response.msg);
  }

  /**
   * 获取组织详情
   */
  async getOrganization(orgIndexCode: string): Promise<Organization> {
    const response = await this.http.post<{ org: Organization }>(
      '/artemis/api/resource/v1/org/advance/orgDetail',
      { orgIndexCode }
    );

    if (response.code === '0') {
      return response.data?.org ?? ({} as Organization);
    }
    throw new Error(response.msg);
  }

  /**
   * 获取根组织
   */
  async getRootOrg(): Promise<Organization> {
    const response = await this.http.post<{ orgIndexCode: string; orgNo: string; orgName: string; orgPath: string; parentOrgIndexCode: string; parentOrgName: string; updateTime: string }>(
      '/artemis/api/resource/v1/org/rootOrg',
      {}
    );

    if (response.code === '0') {
      const d = response.data;
      return {
        orgIndexCode: d?.orgIndexCode ?? '',
        orgName: d?.orgName ?? '',
        parentOrgIndexCode: d?.parentOrgIndexCode,
        level: 0,
      } as Organization;
    }
    throw new Error(response.msg);
  }

  /**
   * 批量添加组织
   */
  async batchAddOrgs(orgs: CreateOrgDTO[]): Promise<BatchResult> {
    const response = await this.http.post<{
      successes: { clientId: string; orgIndexCode: string }[];
      failures: { clientId: string; code: string; msg: string }[];
    }>('/artemis/api/resource/v1/org/batch/add', orgs);

    if (response.code === '0') {
      const d = response.data;
      return {
        success: d?.successes?.length ?? 0,
        failed: d?.failures?.length ?? 0,
        details: [
          ...(d?.successes?.map((s, i) => ({ index: i, success: true, data: s })) ?? []),
          ...(d?.failures?.map((f, i) => ({ index: i + (d?.successes?.length ?? 0), success: false, message: f.msg })) ?? []),
        ],
      };
    }
    throw new Error(response.msg);
  }

  /**
   * 修改组织
   */
  async updateOrg(orgIndexCode: string, data: UpdateOrgDTO): Promise<void> {
    const response = await this.http.post(
      '/artemis/api/resource/v1/org/single/update',
      { orgIndexCode, ...data }
    );

    if (response.code !== '0') {
      throw new Error(response.msg);
    }
  }

  /**
   * 批量删除组织
   */
  async batchDeleteOrgs(orgIndexCodes: string[]): Promise<BatchResult> {
    const response = await this.http.post<{
      successCount: number;
      failedCount: number;
      details: BatchDetail[];
    }>('/artemis/api/resource/v1/org/batch/delete', { indexCodes: orgIndexCodes });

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

  /**
   * 根据父组织编号获取下级组织列表
   */
  async getChildOrgs(parentOrgIndexCode: string): Promise<Organization[]> {
    const response = await this.http.post<{ list: Organization[] }>(
      '/artemis/api/resource/v1/org/child/orgList',
      { parentIndexCode: parentOrgIndexCode, pageNo: 1, pageSize: 1000 }
    );

    if (response.code === '0') {
      return response.data?.list ?? [];
    }
    throw new Error(response.msg);
  }

  /**
   * 增量获取组织数据
   */
  async syncOrgsIncrement(startTime: string, endTime: string): Promise<{
    added: Organization[];
    modified: Organization[];
    deleted: string[];
  }> {
    const response = await this.http.post<{
      addedOrgs: Organization[];
      modifiedOrgs: Organization[];
      deletedOrgIndexCodes: string[];
    }>('/artemis/api/resource/v2/org/orgIncrement', { startTime, endTime });

    if (response.code === '0') {
      const d = response.data;
      return {
        added: d?.addedOrgs ?? [],
        modified: d?.modifiedOrgs ?? [],
        deleted: d?.deletedOrgIndexCodes ?? [],
      };
    }
    throw new Error(response.msg);
  }

  /**
   * 获取人员属性定义
   */
  async getPersonAttributes(): Promise<PersonAttribute[]> {
    const response = await this.http.post<{ attributes: PersonAttribute[] }>(
      '/artemis/api/resource/v1/attribute/get'
    );

    if (response.code === '0') {
      return response.data?.attributes ?? [];
    }
    throw new Error(response.msg);
  }

  /**
   * 增量同步人员数据
   */
  async syncPersonsIncrement(startTime: string, endTime: string): Promise<{
    added: Person[];
    modified: Person[];
    deleted: string[];
  }> {
    const response = await this.http.post<{
      addedPersons: Person[];
      modifiedPersons: Person[];
      deletedPersonIds: string[];
    }>('/artemis/api/resource/v2/person/advance/personIncrement', {
      startTime,
      endTime,
    });

    if (response.code === '0') {
      const d = response.data;
      return {
        added: d?.addedPersons ?? [],
        modified: d?.modifiedPersons ?? [],
        deleted: d?.deletedPersonIds ?? [],
      };
    }
    throw new Error(response.msg);
  }

  /**
   * 添加人脸
   */
  async addFace(personId: string, faceData: string): Promise<{ faceId: string }> {
    const response = await this.http.post<{ faceId: string }>(
      '/artemis/api/resource/v1/face/single/add',
      { personId, faceData }
    );
    if (response.code === '0') {
      return { faceId: response.data?.faceId ?? '' };
    }
    throw new Error(response.msg);
  }

  /**
   * 修改人脸
   */
  async updateFace(faceId: string, faceData: string): Promise<{ faceId: string }> {
    const response = await this.http.post<{ faceId: string }>(
      '/artemis/api/resource/v1/face/single/update',
      { faceId, faceData }
    );
    if (response.code === '0') {
      return { faceId: response.data?.faceId ?? '' };
    }
    throw new Error(response.msg);
  }

  /**
   * 删除人脸
   */
  async deleteFace(faceId: string): Promise<void> {
    const response = await this.http.post(
      '/artemis/api/resource/v1/face/single/delete',
      { faceId }
    );
    if (response.code !== '0') {
      throw new Error(response.msg);
    }
  }

  /**
   * 获取人员的人脸列表
   */
  async getPersonFaces(personId: string): Promise<{ faceId: string }[]> {
    const response = await this.http.get<{ faceInfos?: { faceId: string }[] }>(
      `/artemis/api/resource/v2/person/${personId}/face`
    );
    if (response.code === '0' && response.data?.faceInfos) {
      return response.data.faceInfos.map((f: { faceId: string }) => ({ faceId: f.faceId }));
    }
    return [];
  }

  /**
   * 按时间范围查询人员（包含已删除）
   */
  async listPersonsByTimeRange(
    startTime: string,
    endTime: string,
    pageNo: number = 1,
    pageSize: number = 100
  ): Promise<{
    total: number;
    list: Person[];
  }> {
    const response = await this.http.post<{
      total: number;
      list: Person[];
    }>('/artemis/api/resource/v1/person/personList/timeRange', {
      startTime,
      endTime,
      pageNo,
      pageSize,
    });

    if (response.code === '0') {
      return {
        total: response.data?.total ?? 0,
        list: response.data?.list ?? [],
      };
    }
    throw new Error(response.msg);
  }
}