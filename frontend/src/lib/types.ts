export interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  meta?: {
    count?: number;
    counts?: Record<string, number>;
    categories?: string[];
    seasons?: string[];
  };
}

export interface FieldError {
  field: string;
  message: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  createdAt: string;
  updatedAt: string;
}

export interface AuthData {
  token: string;
  user: User;
}

/** Admin-only account view returned by GET /users. */
export interface AdminUser extends User {
  farms: number;
  plantings: number;
  tasks: number;
  harvests: number;
}

export interface Farm {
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

export interface Crop {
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

export type PlantingStatus = 'planned' | 'planted' | 'growing' | 'harvested' | 'failed';

export interface Planting {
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

export type TaskType =
  | 'watering'
  | 'fertilizing'
  | 'weeding'
  | 'pest_control'
  | 'pruning'
  | 'other';
export type TaskPriority = 'low' | 'medium' | 'high';
export type TaskStatus = 'pending' | 'completed' | 'skipped';

export interface Task {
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

export interface Harvest {
  id: string;
  plantingId: string;
  cropName: string;
  farmName: string;
  plantingLabel: string | null;
  harvestDate: string;
  quantity: number;
  unit: string;
  quality: 'A' | 'B' | 'C';
  notes: string | null;
  ownerName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CalendarEvent {
  id: string;
  type: 'planting' | 'harvest' | 'task';
  date: string;
  title: string;
  subtitle: string;
  tone: 'leaf' | 'harvest' | 'sky' | 'clay';
  meta: {
    plantingId?: string;
    taskId?: string;
    harvestId?: string;
    status?: string;
    priority?: string;
    planned?: boolean;
  };
}

export interface CalendarData {
  month: string;
  start: string;
  end: string;
  events: CalendarEvent[];
}

export interface DashboardSummary {
  user: { id: string; name: string; role: User['role'] };
  stats: {
    activePlantings: number;
    farms: number;
    pendingTasks: number;
    overdueTasks: number;
    tasksDueThisWeek: number;
    upcomingHarvests: number;
    harvestsThisMonth: { month: string; quantity: number; records: number };
    totalHarvestRecords: number;
  };
  upcomingHarvests: Planting[];
  nextTasks: Task[];
  harvestTrend: Array<{ month: string; label: string; quantity: number; records: number }>;
  cropMix: Array<{ name: string; value: number }>;
  /** Present only for administrators. */
  system?: {
    users: number;
    farms: number;
    activePlantings: number;
    pendingTasks: number;
    harvestRecords: number;
  };
}

// Form payloads
export interface FarmInput {
  name: string;
  location?: string | null;
  sizeHectares?: number | null;
  soilType?: string | null;
  climateZone?: string | null;
  notes?: string | null;
}

export interface CropInput {
  name: string;
  variety?: string | null;
  category: string;
  season?: string | null;
  daysToMaturity: number;
  plantingMethod?: string | null;
  spacing?: string | null;
  sunRequirement?: string | null;
  waterRequirement?: string | null;
  description?: string | null;
  imageUrl?: string | null;
}

export interface PlantingInput {
  farmId: string;
  cropId: string;
  label?: string | null;
  areaHectares?: number | null;
  plantingDate: string;
  expectedHarvestDate?: string | null;
  quantity?: number | null;
  status?: PlantingStatus;
  notes?: string | null;
}

export interface TaskInput {
  plantingId?: string | null;
  title: string;
  type: TaskType;
  dueDate: string;
  priority: TaskPriority;
  status?: TaskStatus;
  notes?: string | null;
}

export interface HarvestInput {
  plantingId: string;
  harvestDate: string;
  quantity: number;
  unit: string;
  quality: 'A' | 'B' | 'C';
  notes?: string | null;
}
