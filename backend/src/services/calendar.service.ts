import { harvestRepository } from '../repositories/harvest.repository';
import { plantingRepository } from '../repositories/planting.repository';
import { taskRepository } from '../repositories/task.repository';
import type { CalendarEvent, CalendarTone, PublicUser } from '../types/domain';
import { isPast, monthBounds } from '../utils/dates';
import { scopeFor } from '../utils/scope';

const TASK_TYPE_LABEL: Record<string, string> = {
  watering: 'Watering',
  fertilizing: 'Fertilising',
  weeding: 'Weeding',
  pest_control: 'Pest control',
  pruning: 'Pruning',
  other: 'Task',
};

export const calendarService = {
  async monthly(user: PublicUser, month?: string) {
    const { month: monthKey, start, end } = monthBounds(month);
    const scope = scopeFor(user);

    const [plantingRows, expectedHarvestRows, harvestRows, taskRows] = await Promise.all([
      plantingRepository.listByDateRange(scope, start, end),
      plantingRepository.listExpectedHarvestsInRange(scope, start, end),
      harvestRepository.listInDateRange(scope, start, end),
      taskRepository.listInDateRange(scope, start, end),
    ]);

    const events: CalendarEvent[] = [];

    for (const row of plantingRows) {
      events.push({
        id: `planting:${row.id}`,
        type: 'planting',
        date: row.planting_date,
        title: `Plant ${row.crop_name ?? 'crop'}`,
        subtitle: [row.farm_name, row.label].filter(Boolean).join(' · '),
        tone: 'leaf',
        meta: { plantingId: row.id, status: row.status },
      });
    }

    for (const row of expectedHarvestRows) {
      events.push({
        id: `harvest-plan:${row.id}`,
        type: 'harvest',
        date: row.expected_harvest_date,
        title: `Harvest ${row.crop_name ?? 'crop'}`,
        subtitle: [row.farm_name, 'expected'].filter(Boolean).join(' · '),
        tone: 'harvest',
        meta: { plantingId: row.id, status: row.status, planned: true },
      });
    }

    for (const row of harvestRows) {
      events.push({
        id: `harvest:${row.id}`,
        type: 'harvest',
        date: row.harvest_date,
        title: `Harvested ${row.crop_name ?? 'crop'}`,
        subtitle: `${row.quantity} ${row.unit} · ${row.farm_name ?? 'Farm'}`,
        tone: 'harvest',
        meta: { plantingId: row.planting_id, harvestId: row.id, planned: false },
      });
    }

    for (const row of taskRows) {
      const overdue = row.status === 'pending' && isPast(row.due_date);
      const tone: CalendarTone = overdue ? 'clay' : 'sky';
      events.push({
        id: `task:${row.id}`,
        type: 'task',
        date: row.due_date,
        title: row.title,
        subtitle: `${row.planting_label ?? 'General'} · ${TASK_TYPE_LABEL[row.type] ?? 'Task'}`,
        tone,
        meta: {
          taskId: row.id,
          plantingId: row.planting_id ?? undefined,
          status: row.status,
          priority: row.priority,
        },
      });
    }

    const typeOrder: Record<CalendarEvent['type'], number> = { planting: 0, harvest: 1, task: 2 };
    events.sort((a, b) => a.date.localeCompare(b.date) || typeOrder[a.type] - typeOrder[b.type]);

    return {
      month: monthKey,
      start,
      end,
      events,
      counts: {
        planting: plantingRows.length,
        harvest: expectedHarvestRows.length + harvestRows.length,
        task: taskRows.length,
        total: events.length,
      },
    };
  },
};
