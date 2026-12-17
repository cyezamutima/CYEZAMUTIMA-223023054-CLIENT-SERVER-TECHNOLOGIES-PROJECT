export type Role = 'user' | 'admin';

export type PlantingStatus = 'planned' | 'planted' | 'growing' | 'harvested' | 'failed';

export type TaskType =
  | 'watering'
  | 'fertilizing'
  | 'weeding'
  | 'pest_control'
  | 'pruning'
  | 'other';

export type TaskPriority = 'low' | 'medium' | 'high';

export type TaskStatus = 'pending' | 'completed' | 'skipped';

export type HarvestQuality = 'A' | 'B' | 'C';

export interface UserRow {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  role: Role;
  created_at: string;
  updated_at: string;
}

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  createdAt: string;
  updatedAt: string;
}

export interface FarmRow {
  id: string;
  user_id: string;
  name: string;
  location: string | null;
  size_hectares: number | null;
  soil_type: string | null;
  climate_zone: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  owner_name?: string;
}

export interface FarmView {
  id: string;
  name: string;
  location: string | null;
  sizeHectares: number | null;
  soilType: string | null;
  climateZone: string | null;
  notes: string | null;
  activePlantings: number;
  ownerName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CropRow {
  id: string;
  name: string;
  variety: string | null;
  category: string;
  season: string | null;
  days_to_maturity: number;
  planting_method: string | null;
  spacing: string | null;
  sun_requirement: string | null;
  water_requirement: string | null;
  description: string | null;
  image_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface CropView {
  id: string;
  name: string;
  variety: string | null;
  category: string;
  season: string | null;
  daysToMaturity: number;
  plantingMethod: string | null;
  spacing: string | null;
  sunRequirement: string | null;
  waterRequirement: string | null;
  description: string | null;
  imageUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PlantingRow {
  id: string;
  user_id: string;
  farm_id: string;
  crop_id: string;
  label: string | null;
  area_hectares: number | null;
  planting_date: string;
  expected_harvest_date: string;
  quantity: number | null;
  status: PlantingStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
  farm_name?: string;
  crop_name?: string;
  crop_variety?: string | null;
  crop_category?: string;
  days_to_maturity?: number;
  owner_name?: string;
}

export interface PlantingView {
  id: string;
  farmId: string;
  farmName: string;
  cropId: string;
  cropName: string;
  cropVariety: string | null;
  cropCategory: string;
  label: string | null;
  areaHectares: number | null;
  plantingDate: string;
  expectedHarvestDate: string;
  quantity: number | null;
  status: PlantingStatus;
  notes: string | null;
  daysToMaturity: number;
  daysRemaining: number;
  progress: number;
  ownerName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TaskRow {
  id: string;
  user_id: string;
  planting_id: string | null;
  title: string;
  type: TaskType;
  due_date: string;
  priority: TaskPriority;
  status: TaskStatus;
  notes: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
  planting_label?: string | null;
  crop_name?: string | null;
  owner_name?: string;
}

export interface TaskView {
  id: string;
  plantingId: string | null;
  plantingLabel: string | null;
  cropName: string | null;
  title: string;
  type: TaskType;
  dueDate: string;
  priority: TaskPriority;
  status: TaskStatus;
  notes: string | null;
  completedAt: string | null;
  isOverdue: boolean;
  daysUntilDue: number;
  ownerName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface HarvestRow {
  id: string;
  user_id: string;
  planting_id: string;
  harvest_date: string;
  quantity: number;
  unit: string;
  quality: HarvestQuality;
  notes: string | null;
  created_at: string;
  updated_at: string;
  crop_name?: string;
  farm_name?: string;
  planting_label?: string | null;
  owner_name?: string;
}

export interface HarvestView {
  id: string;
  plantingId: string;
  cropName: string;
  farmName: string;
  plantingLabel: string | null;
  harvestDate: string;
  quantity: number;
  unit: string;
  quality: HarvestQuality;
  notes: string | null;
  ownerName?: string;
  createdAt: string;
  updatedAt: string;
}

export type CalendarEventType = 'planting' | 'harvest' | 'task';
export type CalendarTone = 'leaf' | 'harvest' | 'sky' | 'clay';

export interface CalendarEvent {
  id: string;
  type: CalendarEventType;
  date: string;
  title: string;
  subtitle: string;
  tone: CalendarTone;
  meta: {
    plantingId?: string;
    taskId?: string;
    harvestId?: string;
    status?: string;
    priority?: string;
    planned?: boolean;
  };
}

export interface AuthPayload {
  sub: string;
  role: Role;
}
