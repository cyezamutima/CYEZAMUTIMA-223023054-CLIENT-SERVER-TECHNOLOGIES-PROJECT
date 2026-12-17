import { Router } from 'express';
import authRoutes from './auth.routes';
import calendarRoutes from './calendar.routes';
import cropRoutes from './crop.routes';
import dashboardRoutes from './dashboard.routes';
import farmRoutes from './farm.routes';
import harvestRoutes from './harvest.routes';
import healthRoutes from './health.routes';
import plantingRoutes from './planting.routes';
import taskRoutes from './task.routes';
import userRoutes from './user.routes';

/** Aggregates versioned API modules. Mounted at the configured API prefix. */
export const apiRouter = Router();

apiRouter.use('/health', healthRoutes);
apiRouter.use('/auth', authRoutes);
apiRouter.use('/farms', farmRoutes);
apiRouter.use('/crops', cropRoutes);
apiRouter.use('/plantings', plantingRoutes);
apiRouter.use('/tasks', taskRoutes);
apiRouter.use('/harvests', harvestRoutes);
apiRouter.use('/calendar', calendarRoutes);
apiRouter.use('/dashboard', dashboardRoutes);
apiRouter.use('/users', userRoutes);
