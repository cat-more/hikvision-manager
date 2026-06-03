/**
 * 人员 API 接口定义
 */

import { Person, CreatePersonDTO, UpdatePersonDTO, PersonQueryParams, Organization, PersonAttribute, CreateOrgDTO, UpdateOrgDTO } from './types/person';
import { PagedResult, BatchResult } from './types/common';

export interface IPersonAPI {
  // 人员 CRUD
  addPerson(data: CreatePersonDTO): Promise<Person>;
  batchAddPersons(data: CreatePersonDTO[]): Promise<BatchResult>;
  updatePerson(personId: string, data: UpdatePersonDTO): Promise<void>;
  batchUpdatePersons(data: UpdatePersonDTO[]): Promise<BatchResult>;
  deletePerson(personId: string): Promise<void>;
  batchDeletePersons(personIds: string[]): Promise<BatchResult>;
  
  // 人员查询
  listPersons(params: PersonQueryParams): Promise<PagedResult<Person>>;
  getPersonById(personId: string): Promise<Person>;
  queryPersonByUniqueField(field: 'idCardNo' | 'phoneNo' | 'cardNo', value: string): Promise<Person | null>;
  checkPersonExists(personName: string, orgIndexCode: string, excludePersonId?: string): Promise<Person | null>;
  
  // 组织
  listOrganizations(): Promise<Organization[]>;
  getOrganization(orgIndexCode: string): Promise<Organization>;
  getRootOrg(): Promise<Organization>;
  batchAddOrgs(orgs: CreateOrgDTO[]): Promise<BatchResult>;
  updateOrg(orgIndexCode: string, data: UpdateOrgDTO): Promise<void>;
  batchDeleteOrgs(orgIndexCodes: string[]): Promise<BatchResult>;
  getChildOrgs(parentOrgIndexCode: string): Promise<Organization[]>;
  syncOrgsIncrement(startTime: string, endTime: string): Promise<{
    added: Organization[];
    modified: Organization[];
    deleted: string[];
  }>;
  
  // 增量同步
  syncPersonsIncrement(startTime: string, endTime: string): Promise<{
    added: Person[];
    modified: Person[];
    deleted: string[];
  }>;
  
  // 人脸
  addFace(personId: string, faceData: string): Promise<{ faceId: string }>;
  updateFace(faceId: string, faceData: string): Promise<{ faceId: string }>;
  deleteFace(faceId: string): Promise<void>;
  getPersonFaces(personId: string): Promise<{ faceId: string }[]>;
  
  // 按时间范围查询（包含已删除）
  listPersonsByTimeRange(startTime: string, endTime: string, pageNo: number, pageSize: number): Promise<{
    total: number;
    list: Person[];
  }>;
}