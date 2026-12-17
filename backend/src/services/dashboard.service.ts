import { farmRepository } from '../repositories/farm.repository';
import { harvestRepository } from '../repositories/harvest.repository';
import { plantingRepository } from '../repositories/planting.repository';
import { taskRepository } from '../repositories/task.repository';
import { userRepository } from '../repositories/user.repository';
import { lastMonthKeys, monthLabel, todayISO } from '../utils/dates';
import { toPlantingView, toTaskView } from '../utils/mappers';
import { isAdmin, scopeFor } from '../utils/scope';
import type { PublicUser } from '../types/domain';

const round = (value: number): number => Math.round(value * 10) / 10;

export const dashboardService = {
  async summary(user: PublicUser) {
    const scope = scopeFor(user);
    const currentMonthKey = todayISO().slice(0, 7);
    const months = lastMonthKeys(6);

    const [
      farms,
      totals,
      currentMonth,
      activePlantings,
      pendingTasks,
      overdueTasks,
      tasksDueThisWeek,
      upcomingHarvestsCount,
      upcomingHarvests,
      nextTasks,
      cropMix,
      totalHarvestRecords,
    ] = await Promise.all([
      farmRepository.listByUser(scope),
      harvestRepository.monthlyTotals(scope, months[0]),
      harvestRepository.currentMonthTotals(scope, currentMonthKey),
      plantingRepository.countActiveByUser(scope),
      taskRepository.countPendingByUser(scope),
      taskRepository.countOverdueByUser(scope),
      taskRepository.countPendingDueWithin(scope, 7),
      plantingRepository.countUpcomingHarvests(scope, 30),
      plantingRepository.upcomingByUser(scope, 5),
      taskRepository.nextTasks(scope, 5),
      plantingRepository.cropMix(scope),
      harvestRepository.countByUser(scope),
    ]);

    const totalsByMonth = new Map(totals.map((row) => [row.month, row]));

    const harvestTrend = months.map((month) => ({
      month,
      label: monthLabel(month),
      quantity: round(totalsByMonth.get(month)?.quantity ?? 0),
      records: totalsByMonth.get(month)?.records ?? 0,
    }));

    const result: Record<string, unknown> = {
      user: { id: user.id, name: user.name, role: user.role },
      stats: {
        activePlantings,
        farms: farms.length,
        pendingTasks,
        overdueTasks,
        tasksDueThisWeek,
        upcomingHarvests: upcomingHarvestsCount,
        harvestsThisMonth: {
          month: currentMonthKey,
          quantity: round(currentMonth.quantity),
          records: currentMonth.records,
        },
        totalHarvestRecords,
      },
      upcomingHarvests: upcomingHarvests.map(toPlantingView),
      nextTasks: nextTasks.map(toTaskView),
      harvestTrend,
      cropMix,
    };

    // System-wide context for admins; absent for farmers keeps the existing contract.
    if (isAdmin(user)) {
      const [users, systemPlantings, systemTasks, systemHarvests, systemFarms] = await Promise.all([
        userRepository.list(),
        plantingRepository.countActiveByUser(),
        taskRepository.countPendingByUser(),
        harvestRepository.countByUser(),
        farmRepository.listByUser(),
      ]);
      result.system = {
        users: users.length,
        farms: systemFarms.length,
        activePlantings: systemPlantings,
        pendingTasks: systemTasks,
        harvestRecords: systemHarvests,
      };
    }

    return result;
  },
};
