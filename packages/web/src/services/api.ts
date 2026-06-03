/**
 * API 服务层 - 浏览器端调用 Express API Server
 */

import axios from 'axios';

const API_BASE = '/api';
const API_KEY_STORAGE = 'hikvision_api_key';

const apiClient = axios.create({
  baseURL: API_BASE,
  timeout: 30000,
});

apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => Promise.reject(error)
);

// 请求拦截器：自动添加 API Key
apiClient.interceptors.request.use(async (config) => {
  const apiKey = localStorage.getItem(API_KEY_STORAGE);
  if (apiKey) {
    config.headers['x-api-key'] = apiKey;
  }
  return config;
});


// 保存 API Key 到本地存储
export const saveApiKey = (key: string) => {
  localStorage.setItem(API_KEY_STORAGE, key);
};

// 获取 API Key
export const getApiKey = () => localStorage.getItem(API_KEY_STORAGE) || '';


// 清除 API Key
export const clearApiKey = () => localStorage.removeItem(API_KEY_STORAGE);

// ========== 人员 API ==========
export const personApi = {
  list: (params: { pageNo: number; pageSize: number; personName?: string; orgIndexCode?: string }) =>
    apiClient.get('/persons', { params }),
  search: (params: { pageNo: number; pageSize: number; personName?: string }) =>
    apiClient.get('/persons/search', { params: { pageNo: params.pageNo, pageSize: params.pageSize, name: params.personName } }),
  getById: (personId: string) =>
    apiClient.get(`/persons/${encodeURIComponent(personId)}`),
  create: (data: any) => apiClient.post('/persons', data),
  update: (personId: string, data: any) => apiClient.put(`/persons/${encodeURIComponent(personId)}`, data),
  delete: (personId: string) => apiClient.delete(`/persons/${encodeURIComponent(personId)}`),
  batchDelete: (personIds: string[]) => apiClient.post('/persons/batch-delete', { personIds }),

};

// ========== 组织 API ==========
export const orgApi = {
  list: () => apiClient.get('/orgs'),
  getById: (orgIndexCode: string) =>
    apiClient.get(`/orgs/${encodeURIComponent(orgIndexCode)}`),
  getRoot: () => apiClient.get('/orgs/root'),
  getChildren: (orgIndexCode: string) =>
    apiClient.get(`/orgs/${encodeURIComponent(orgIndexCode)}/children`),
  create: (data: any) => apiClient.post('/orgs', data),
  update: (orgIndexCode: string, data: any) =>
    apiClient.put(`/orgs/${encodeURIComponent(orgIndexCode)}`, data),
  delete: (orgIndexCodes: string[]) =>
    apiClient.delete('/orgs', { data: { orgIndexCodes } }),
  sync: (params: { startTime: string; endTime: string }) =>
    apiClient.post('/orgs/sync', params),
};

// ========== 卡片 API ==========
export const cardApi = {
  list: (params: { pageNo: number; pageSize: number; plateNo?: string; personName?: string }) =>
    apiClient.get('/cards', { params }),
  getByCardNo: (cardNo: string) =>
    apiClient.get(`/cards/${encodeURIComponent(cardNo)}`),
  batchIssue: (cards: any[]) => apiClient.post('/cards/issue', { cards }),
  unbind: (personId: string, cardNo: string) => apiClient.post('/cards/unbind', { personId, cardNo }),
  unloss: (cardNo: string) => apiClient.post('/cards/unloss', { cardNo }),
};

// ========== 车辆 API ==========
export const vehicleApi = {
  list: (params: { pageNo: number; pageSize: number; plateNo?: string; personName?: string }) =>
    apiClient.get('/vehicles', { params }),
  getById: (vehicleId: string) =>
    apiClient.get(`/vehicles/${encodeURIComponent(vehicleId)}`),
  save: (data: any) => apiClient.post('/vehicles', data),
  saveOrUpdate: (data: any) => apiClient.post('/vehicles', data),
  update: (vehicleId: string, data: any) => apiClient.put(`/vehicles/${encodeURIComponent(vehicleId)}`, data),
  delete: (vehicleId: string) => apiClient.delete(`/vehicles/${encodeURIComponent(vehicleId)}`),
};

// ========== 分组 API ==========
export const vehicleGroupApi = {
  list: () => apiClient.get('/vehicle-groups'),
  create: (data: any) => apiClient.post('/vehicle-groups', data),
  update: (groupId: string, data: any) => apiClient.put(`/vehicle-groups/${encodeURIComponent(groupId)}`, data),
  delete: (groupId: string) => apiClient.delete(`/vehicle-groups/${encodeURIComponent(groupId)}`),
};

// ========== 绑定关系 API ==========
export const bindingApi = {
  listPersonCardBindings: () => apiClient.get('/bindings/person-card'),
  listPersonVehicleBindings: () => apiClient.get('/bindings/person-vehicle'),
  getPersonBindings: (personId: string) => apiClient.get('/persons/' + personId + '/bindings'),
  bindPersonCard: (personId: string, cardNo: string) => apiClient.post('/bindings/person-card', { personId, cardNo }),
  unbindPersonCard: (personId: string, cardNo: string) => apiClient.delete(`/bindings/person-card?personId=${personId}&cardNo=${encodeURIComponent(cardNo)}`),
  bindPersonVehicle: (personId: string, vehicleId: string) => apiClient.post('/bindings/person-vehicle', { personId, vehicleId }),
  unbindPersonVehicle: (personId: string, vehicleId: string) => apiClient.delete(`/bindings/person-vehicle?personId=${personId}&vehicleId=${encodeURIComponent(vehicleId)}`),
};

// ========== 同步 API ==========
export const syncApi = {
  getStatus: () => apiClient.get('/sync/status'),
  getRecords: (params: { pageNo: number; pageSize: number }) => apiClient.get('/sync/records', { params }),
};

// ========== 统计 API ==========
export const statApi = {
  getStats: () => apiClient.get('/stats'),
  getPersonsByOrg: () => apiClient.get('/stats/persons-by-org'),
  getVehiclesByStatus: () => apiClient.get('/stats/vehicles-by-status'),
  getCardsByStatus: () => apiClient.get('/stats/cards-by-status'),
};