/**
 * 人员相关类型定义
 */

import { PaginationParams } from './common';

// 人员实体
export interface Person {
  personId: string;
  personName: string;
  gender: '1' | '2'; // 1: 男，2: 女
  phoneNo?: string;
  idCardNo?: string;
  email?: string;
  jobNo?: string;
  orgIndexCode: string;
  orgName?: string;
  status: '0' | '1' | '2'; // 0: 正常，1: 禁用，2: 离职
  createTime?: string;
  updateTime?: string;
  photoUrl?: string;
  personPhoto?: {
    personPhotoIndexCode?: string;
    picUri?: string;
    serverIndexCode?: string;
  };
  customAttributes?: Record<string, any>;
}

// 新增人员参数
export interface CreatePersonDTO {
  personName: string;
  gender: '1' | '2';
  phoneNo?: string;  // 选填
  idCardNo?: string;
  email?: string;
  orgIndexCode: string;
  cardNo?: string; // 可选：同时开卡
  jobNo: string;  // 必填
  faces?: { faceData: string }[]; // 人脸照片（base64，不含 data:image 前缀）
}

// 更新人员参数
export interface UpdatePersonDTO {
  personName?: string;
  gender?: '1' | '2';
  phoneNo?: string;
  idCardNo?: string;
  email?: string;
  orgIndexCode?: string;
  status?: '0' | '1' | '2';
  jobNo?: string;
}

// 人员查询参数
export interface PersonQueryParams extends PaginationParams {
  personName?: string;
  phoneNo?: string;
  idCardNo?: string;
  orgIndexCode?: string;
  status?: '0' | '1' | '2';
  gender?: '1' | '2';
}

// 组织实体
export interface Organization {
  orgIndexCode: string;
  orgName: string;
  parentOrgIndexCode?: string;
  level: number;
  children?: Organization[];
}

// 新增组织参数
export interface CreateOrgDTO {
  orgName: string;
  parentIndexCode: string;
  orgIndexCode?: string; // 可选：指定组织ID，为空则自动生成
  clientId?: string; // 客户端ID，用于关联返回结果
}

// 更新组织参数
export interface UpdateOrgDTO {
  orgName?: string;
  parentIndexCode?: string;
}

// 人员属性定义
export interface PersonAttribute {
  attributeCode: string;
  attributeName: string;
  attributeType: 'string' | 'number' | 'date' | 'enum';
  required: boolean;
  options?: string[];
}