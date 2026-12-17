import type { PlantingStatus, TaskPriority, TaskType } from './types';

type BadgeTone = 'green' | 'leaf' | 'sky' | 'harvest' | 'clay' | 'neutral' | 'purple';

export const PLANTING_STATUSES: Array<{ value: PlantingStatus; label: string; tone: BadgeTone }> = [
  { value: 'planned', label: 'Planned', tone: 'sky' },
  { value: 'planted', label: 'Planted', tone: 'leaf' },
  { value: 'growing', label: 'Growing', tone: 'green' },
  { value: 'harvested', label: 'Harvested', tone: 'harvest' },
  { value: 'failed', label: 'Failed', tone: 'clay' },
];

export const TASK_TYPES: Array<{ value: TaskType; label: string }> = [
  { value: 'watering', label: 'Watering' },
  { value: 'fertilizing', label: 'Fertilising' },
  { value: 'weeding', label: 'Weeding' },
  { value: 'pest_control', label: 'Pest control' },
  { value: 'pruning', label: 'Pruning' },
  { value: 'other', label: 'Other' },
];

export const TASK_PRIORITIES: Array<{ value: TaskPriority; label: string }> = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
];

export const taskTypeLabel = (type: TaskType): string =>
  TASK_TYPES.find((item) => item.value === type)?.label ?? 'Other';

export const plantingStatusLabel = (status: PlantingStatus): string =>
  PLANTING_STATUSES.find((item) => item.value === status)?.label ?? status;

export const plantingStatusTone = (status: PlantingStatus): BadgeTone =>
  PLANTING_STATUSES.find((item) => item.value === status)?.tone ?? 'leaf';

export const QUALITY_LABELS: Record<string, string> = {
  A: 'Grade A · premium',
  B: 'Grade B · standard',
  C: 'Grade C · processing',
};
