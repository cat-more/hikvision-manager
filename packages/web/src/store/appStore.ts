import { create } from 'zustand';
import { personApi, cardApi, vehicleApi, orgApi } from '../services/api';

interface Person {
  personId: string;
  personName: string;
  gender?: number;
  orgPath?: string;
  orgIndexCode?: string;
  orgName?: string;
  certificateType?: number;
  certificateNo?: string;
  phoneNo?: string;
  jobNo?: string;
  email?: string;
  birthday?: string;
  address?: string;
  personPhoto?: { picUri: string };
}

interface Organization {
  orgIndexCode: string;
  orgName: string;
  parentOrgIndexCode?: string;
  orgPath?: string;
}

interface Card {
  cardNo: string;
  personId?: string;
  personName?: string;
  cardType?: number;
  status?: number;
}

interface Vehicle {
  vehicleId: string;
  plateNo: string;
  vehicleType?: string;
  vehicleColor?: string;
  vehicleBrand?: string;
  vehicleModel?: string;
  personId?: string;
  personName?: string;
  groupId?: string;
  groupName?: string;
  vehicleGroup?: string;
  vehicleGroupName?: string;
  categoryCode?: string;
  categoryName?: string;
  status?: string;
}

interface AppState {
  organizations: Organization[];
  isOrgLoading: boolean;
  orgError: string | null;
  persons: Person[];
  personsTotal: number;
  isPersonLoading: boolean;
  personError: string | null;
  cards: Card[];
  cardsTotal: number;
  isCardLoading: boolean;
  cardError: string | null;
  vehicles: Vehicle[];
  vehiclesTotal: number;
  isVehicleLoading: boolean;
  vehicleError: string | null;
  loadOrganizations: () => Promise<void>;
  loadPersons: (params?: { pageNo?: number; pageSize?: number; personName?: string }) => Promise<void>;
  loadCards: (params?: { pageNo?: number; pageSize?: number }) => Promise<void>;
  loadVehicles: (params?: { pageNo?: number; pageSize?: number; plateNo?: string; personName?: string }) => Promise<void>;
  refreshPerson: (personId: string) => Promise<void>;
  refreshCard: (cardNo: string) => Promise<void>;
  refreshVehicle: (vehicleId: string) => Promise<void>;
  clearData: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  organizations: [],
  isOrgLoading: false,
  orgError: null,
  persons: [],
  personsTotal: 0,
  isPersonLoading: false,
  personError: null,
  cards: [],
  cardsTotal: 0,
  isCardLoading: false,
  cardError: null,
  vehicles: [],
  vehiclesTotal: 0,
  isVehicleLoading: false,
  vehicleError: null,

  loadOrganizations: async () => {
    set({ isOrgLoading: true, orgError: null });
    try {
      const res = await orgApi.list();
      set({ organizations: Array.isArray(res.data) ? res.data : res.data?.list || [], isOrgLoading: false });
    } catch (error: any) {
      set({ isOrgLoading: false, orgError: error.message || '加载组织失败' });
    }
  },

  loadPersons: async (params) => {
    set({ isPersonLoading: true, personError: null });
    try {
      const res = await (params?.personName ? personApi.search({ pageNo: params?.pageNo || 1, pageSize: params?.pageSize || 20, personName: params?.personName }) : personApi.list({ pageNo: params?.pageNo || 1, pageSize: params?.pageSize || 20 }));
      set({ persons: res.data?.list || [], personsTotal: res.data?.total || 0, isPersonLoading: false });
    } catch (error: any) {
      set({ isPersonLoading: false, personError: error.message || '加载人员失败' });
    }
  },

  loadCards: async (params) => {
    set({ isCardLoading: true, cardError: null });
    try {
      const res = await cardApi.list({ pageNo: params?.pageNo || 1, pageSize: params?.pageSize || 20 });
      set({ cards: res.data?.list || [], cardsTotal: res.data?.total || 0, isCardLoading: false });
    } catch (error: any) {
      set({ isCardLoading: false, cardError: error.message || '加载卡片失败' });
    }
  },

  loadVehicles: async (params) => {
    set({ isVehicleLoading: true, vehicleError: null });
    try {
      const res = await vehicleApi.list({ pageNo: params?.pageNo || 1, pageSize: params?.pageSize || 20, plateNo: params?.plateNo, personName: params?.personName });
      set({ vehicles: res.data?.list || [], vehiclesTotal: res.data?.total || 0, isVehicleLoading: false });
    } catch (error: any) {
      set({ isVehicleLoading: false, vehicleError: error.message || '加载车辆失败' });
    }
  },

  refreshPerson: async (personId: string) => {
    try {
      const res = await personApi.getById(personId);
      set((state) => ({ persons: state.persons.map((p) => p.personId === personId ? res.data : p) }));
    } catch (error) { console.error(`刷新人员 ${personId} 失败`, error); }
  },

  refreshCard: async (cardNo: string) => {
    try {
      const res = await cardApi.getByCardNo(cardNo);
      set((state) => ({ cards: state.cards.map((c) => c.cardNo === cardNo ? res.data : c) }));
    } catch (error) { console.error(`刷新卡片 ${cardNo} 失败`, error); }
  },

  refreshVehicle: async (vehicleId: string) => {
    try {
      const res = await vehicleApi.getById(vehicleId);
      set((state) => ({ vehicles: state.vehicles.map((v) => v.vehicleId === vehicleId ? res.data : v) }));
    } catch (error) { console.error(`刷新车辆 ${vehicleId} 失败`, error); }
  },

  clearData: () => set({ organizations: [], persons: [], cards: [], vehicles: [] }),
}));
