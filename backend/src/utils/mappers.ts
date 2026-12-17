import type {
  CropRow,
  CropView,
  FarmRow,
  FarmView,
  HarvestRow,
  HarvestView,
  PlantingRow,
  PlantingView,
  PublicUser,
  TaskRow,
  TaskView,
  UserRow,
} from '../types/domain';
import { daysBetween, daysFromToday, isPast, todayISO } from './dates';

export const toPublicUser = (row: UserRow): PublicUser => ({
  id: row.id,
  name: row.name,
  email: row.email,
  role: row.role,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

export const toFarmView = (row: FarmRow & { active_plantings?: number }): FarmView => ({
  id: row.id,
  name: row.name,
  location: row.location,
  sizeHectares: row.size_hectares,
  soilType: row.soil_type,
  climateZone: row.climate_zone,
  notes: row.notes,
  activePlantings: row.active_plantings ?? 0,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
  ...(row.owner_name ? { ownerName: row.owner_name } : {}),
});

export const toCropView = (row: CropRow): CropView => ({
  id: row.id,
  name: row.name,
  variety: row.variety,
  category: row.category,
  season: row.season,
  daysToMaturity: row.days_to_maturity,
  plantingMethod: row.planting_method,
  spacing: row.spacing,
  sunRequirement: row.sun_requirement,
  waterRequirement: row.water_requirement,
  description: row.description,
  imageUrl: row.image_url,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

export const toPlantingView = (row: PlantingRow): PlantingView => {
  const daysToMaturity = row.days_to_maturity ?? 0;
  const elapsed = daysBetween(row.planting_date, todayISO());
  let progress = 0;
  if (row.status === 'harvested') progress = 100;
  else if (row.status !== 'planned' && row.status !== 'failed' && daysToMaturity > 0) {
    progress = Math.min(100, Math.max(0, Math.round((elapsed / daysToMaturity) * 100)));
  }

  return {
    id: row.id,
    farmId: row.farm_id,
    farmName: row.farm_name ?? '',
    cropId: row.crop_id,
    cropName: row.crop_name ?? '',
    cropVariety: row.crop_variety ?? null,
    cropCategory: row.crop_category ?? '',
    label: row.label,
    areaHectares: row.area_hectares,
    plantingDate: row.planting_date,
    expectedHarvestDate: row.expected_harvest_date,
    quantity: row.quantity,
    status: row.status,
    notes: row.notes,
    daysToMaturity,
    daysRemaining: daysFromToday(row.expected_harvest_date),
    progress,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    ...(row.owner_name ? { ownerName: row.owner_name } : {}),
  };
};

export const toTaskView = (row: TaskRow): TaskView => ({
  id: row.id,
  plantingId: row.planting_id,
  plantingLabel: row.planting_label ?? null,
  cropName: row.crop_name ?? null,
  title: row.title,
  type: row.type,
  dueDate: row.due_date,
  priority: row.priority,
  status: row.status,
  notes: row.notes,
  completedAt: row.completed_at,
  isOverdue: row.status === 'pending' && isPast(row.due_date),
  daysUntilDue: daysFromToday(row.due_date),
  createdAt: row.created_at,
  updatedAt: row.updated_at,
  ...(row.owner_name ? { ownerName: row.owner_name } : {}),
});

export const toHarvestView = (row: HarvestRow): HarvestView => ({
  id: row.id,
  plantingId: row.planting_id,
  cropName: row.crop_name ?? '',
  farmName: row.farm_name ?? '',
  plantingLabel: row.planting_label ?? null,
  harvestDate: row.harvest_date,
  quantity: row.quantity,
  unit: row.unit,
  quality: row.quality,
  notes: row.notes,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
  ...(row.owner_name ? { ownerName: row.owner_name } : {}),
});
