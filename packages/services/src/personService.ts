/**
 * 人员业务服务（平台无关）
 */

import { IPersonAPI, BatchResult } from 'hikvision-api-lib';
import { Person, CreatePersonDTO, UpdatePersonDTO, PersonQueryParams, Organization, CreateOrgDTO, UpdateOrgDTO } from 'hikvision-api-lib';
import { PagedResult } from 'hikvision-api-lib';

/**
 * 业务错误类
 */
export class BusinessError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'BusinessError';
  }
}

export class PersonService {
  private personAPI: IPersonAPI;

  constructor(personAPI: IPersonAPI) {
    this.personAPI = personAPI;
  }

  /**
   * 创建人员
   */
  async create(data: CreatePersonDTO): Promise<Person> {
    this.validateCreateData(data);
    await this.checkOrganizationExists(data.orgIndexCode);

    const existingPerson = await this.personAPI.checkPersonExists(data.personName, data.orgIndexCode);
    if (existingPerson) {
      throw new BusinessError(`同名人员已存在：${data.personName}（工号：${existingPerson.jobNo || '无'}，手机号：${existingPerson.phoneNo || '无'}，人员ID：${existingPerson.personId}）。如需更新信息，请使用 update 命令。`);
    }

    if (data.phoneNo && data.phoneNo.trim() !== '') {
      const phonePerson = await this.personAPI.queryPersonByUniqueField('phoneNo', data.phoneNo);
      if (phonePerson && phonePerson.personId) {
        throw new BusinessError(`手机号 ${data.phoneNo} 已被其他人员（${phonePerson.personName}）使用`);
      }
    }

    return this.personAPI.addPerson(data);
  }

  /**
   * 批量创建人员
   * 添加事务语义：先验证全部，成功后再执行
   */
  async batchCreate(data: CreatePersonDTO[]): Promise<BatchResult> {
    if (!data || data.length === 0) {
      return { success: 0, failed: 0, details: [] };
    }

    // 批量前预验证
    const validationErrors: Array<{ index: number; message: string; item: CreatePersonDTO }> = [];
    data.forEach((item, index) => {
      try {
        this.validateCreateData(item);
      } catch (e: any) {
        validationErrors.push({ index, message: e.message, item });
      }
    });

    if (validationErrors.length > 0) {
      // 返回验证失败但不执行任何操作
      return {
        success: 0,
        failed: data.length,
        details: validationErrors.map(e => ({
          index: e.index,
          success: false,
          message: e.message,
          data: e.item,
        })),
      };
    }

    // 验证通过后执行批量操作
    return this.personAPI.batchAddPersons(data);
  }

  /**
   * 更新人员
   */
  async update(personId: string, data: UpdatePersonDTO): Promise<void> {
    if (data.phoneNo) {
      const existingPerson = await this.personAPI.queryPersonByUniqueField('phoneNo', data.phoneNo);
      if (existingPerson && existingPerson.personId !== personId) {
        throw new BusinessError(`手机号 ${data.phoneNo} 已被其他人员使用`);
      }
    }
    await this.personAPI.updatePerson(personId, data);
  }

  /**
   * 批量更新人员
   */
  async batchUpdate(persons: UpdatePersonDTO[]): Promise<BatchResult> {
    return this.personAPI.batchUpdatePersons(persons);
  }

  /**
   * 删除人员
   */
  async delete(personId: string): Promise<void> {
    await this.personAPI.deletePerson(personId);
  }

  /**
   * 批量删除人员
   */
  async batchDelete(personIds: string[]): Promise<void> {
    await this.personAPI.batchDeletePersons(personIds);
  }

  /**
   * 查询人员列表
   */
  async list(params: PersonQueryParams): Promise<PagedResult<Person>> {
    return this.personAPI.listPersons(params);
  }

  /**
   * 查询人员详情
   */
  async getById(personId: string): Promise<Person> {
    return this.personAPI.getPersonById(personId);
  }

  /**
   * 根据手机号查询人员
   */
  async getByPhone(phoneNo: string): Promise<Person | null> {
    return this.personAPI.queryPersonByUniqueField('phoneNo', phoneNo);
  }

  /**
   * 获取组织列表
   */
  async getOrganizations(): Promise<Organization[]> {
    return this.personAPI.listOrganizations();
  }

  /**
   * 获取组织详情
   */
  async getOrganization(orgIndexCode: string): Promise<Organization> {
    return this.personAPI.getOrganization(orgIndexCode);
  }

  /**
   * 获取根组织
   */
  async getRootOrg(): Promise<Organization> {
    return this.personAPI.getRootOrg();
  }

  /**
   * 批量添加组织
   */
  async batchAddOrgs(orgs: CreateOrgDTO[]): Promise<BatchResult> {
    return this.personAPI.batchAddOrgs(orgs);
  }

  /**
   * 修改组织
   */
  async updateOrg(orgIndexCode: string, data: UpdateOrgDTO): Promise<void> {
    return this.personAPI.updateOrg(orgIndexCode, data);
  }

  /**
   * 批量删除组织
   */
  async batchDeleteOrgs(orgIndexCodes: string[]): Promise<BatchResult> {
    return this.personAPI.batchDeleteOrgs(orgIndexCodes);
  }

  /**
   * 获取下级组织列表
   */
  async getChildOrgs(parentOrgIndexCode: string): Promise<Organization[]> {
    return this.personAPI.getChildOrgs(parentOrgIndexCode);
  }

  /**
   * 增量同步组织数据
   */
  async syncOrgsIncrement(startTime: string, endTime: string): Promise<{
    added: Organization[];
    modified: Organization[];
    deleted: string[];
  }> {
    return this.personAPI.syncOrgsIncrement(startTime, endTime);
  }

  /**
   * 同步人员数据（增量）
   */
  async syncIncrement(startTime: string, endTime: string): Promise<{
    added: Person[];
    modified: Person[];
    deleted: string[];
  }> {
    return this.personAPI.syncPersonsIncrement(startTime, endTime);
  }

  /**
   * 添加人脸
   */
  async addFace(personId: string, faceData: string): Promise<{ faceId: string }> {
    return this.personAPI.addFace(personId, faceData);
  }

  /**
   * 删除人脸
   */
  async deleteFace(faceId: string): Promise<void> {
    return this.personAPI.deleteFace(faceId);
  }

  /**
   * 按时间范围查询人员（包含已删除，别名）
   */
  async listByTimeRange(startTime: string, endTime: string, pageNo: number = 1, pageSize: number = 100): Promise<{
    total: number;
    list: Person[];
  }> {
    return this.listPersonsByTimeRange(startTime, endTime, pageNo, pageSize);
  }

  /**
   * 按时间范围查询人员（包含已删除）
   */
  async listPersonsByTimeRange(startTime: string, endTime: string, pageNo: number = 1, pageSize: number = 100): Promise<{
    total: number;
    list: Person[];
  }> {
    return this.personAPI.listPersonsByTimeRange(startTime, endTime, pageNo, pageSize);
  }

  /**
   * 验证创建数据
   */
  private validateCreateData(data: CreatePersonDTO): void {
    if (!data.personName || data.personName.trim() === '') {
      throw new BusinessError('姓名不能为空');
    }
    if (data.personName.length < 2 || data.personName.length > 50) {
      throw new BusinessError('姓名长度应为 2-50 个字符');
    }
    if (!data.orgIndexCode) {
      throw new BusinessError('组织 ID 不能为空');
    }
    if (data.phoneNo && data.phoneNo.trim() !== '' && !/^1[3-9]\d{9}$/.test(data.phoneNo)) {
      throw new BusinessError('手机号格式不正确（应为11位，以1开头）');
    }
    if (data.email && data.email.trim() !== '' && !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(data.email)) {
      throw new BusinessError('邮箱格式不正确');
    }
    if (data.idCardNo && data.idCardNo.trim() !== '' && !/^\d{17}[\dXx]$/.test(data.idCardNo)) {
      throw new BusinessError('身份证号格式不正确（应为18位）');
    }
  }

  /**
   * 检查组织是否存在
   */
  private async checkOrganizationExists(orgIndexCode: string): Promise<void> {
    const orgs = await this.personAPI.listOrganizations();
    const exists = orgs.some(org => org.orgIndexCode === orgIndexCode);
    if (!exists) {
      throw new BusinessError(`组织 ${orgIndexCode} 不存在，请先创建或确认组织编号`);
    }
  }
}