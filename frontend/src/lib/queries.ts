import { apiGet } from './api';
import type {
  AdminUser,
  CalendarData,
  Crop,
  DashboardSummary,
  Farm,
  Harvest,
  Planting,
  PlantingStatus,
  Task,
  TaskStatus,
  TaskType,
} from './types';

export interface CropFilters {
  search?: string;
  category?: string;
  season?: string;
}

export interface PlantingFilters {
  status?: PlantingStatus;
  farmId?: string;
  cropId?: string;
  upcoming?: boolean;
}

export interface TaskFilters {
  status?: TaskStatus;
  type?: TaskType;
  from?: string;
  to?: string;
}

export interface HarvestFilters {
  from?: string;
  to?: string;
  cropId?: string;
  farmId?: string;
}

export const toQueryString = (values: object): string => {
  const params = new URLSearchParams();
  Object.entries(values).forEach(([key, value]) => {
    if (
      (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') &&
      value !== ''
    ) {
      params.set(key, String(value));
    }
  });
  const serialized = params.toString();
  return serialized ? `?${serialized}` : '';
};

export const queryKeys = {
  dashboard: ['dashboard'] as const,
  farms: ['farms'] as const,
  crops: (filters: CropFilters = {}) => ['crops', filters] as const,
  plantings: (filters: PlantingFilters = {}) => ['plantings', filters] as const,
  tasks: (filters: TaskFilters = {}) => ['tasks', filters] as const,
  harvests: (filters: HarvestFilters = {}) => ['harvests', filters] as const,
  calendar: (month: string) => ['calendar', month] as const,
  users: ['users'] as const,
};

export const fetchDashboard = () => apiGet<DashboardSummary>('/dashboard/summary');
export const fetchFarms = () => apiGet<Farm[]>('/farms');
export const fetchCrops = (filters: CropFilters = {}) =>
  apiGet<Crop[]>(`/crops${toQueryString(filters)}`);
export const fetchPlantings = (filters: PlantingFilters = {}) =>
  apiGet<Planting[]>(`/plantings${toQueryString(filters)}`);
export const fetchTasks = (filters: TaskFilters = {}) =>
  apiGet<Task[]>(`/tasks${toQueryString(filters)}`);
export const fetchHarvests = (filters: HarvestFilters = {}) =>
  apiGet<Harvest[]>(`/harvests${toQueryString(filters)}`);
export const fetchCalendar = (month: string) =>
  apiGet<CalendarData>(`/calendar${toQueryString({ month })}`);
export const fetchUsers = () => apiGet<AdminUser[]>('/users');
