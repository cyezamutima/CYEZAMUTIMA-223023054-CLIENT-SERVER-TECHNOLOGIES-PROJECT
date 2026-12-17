import { Router } from 'express';
import { dashboardController } from '../controllers/dashboard.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();
router.use(authenticate);

/**
 * @openapi
 * /dashboard/summary:
 *   get:
 *     tags: [Dashboard]
 *     summary: Get the dashboard overview
 *     description: KPI counts, upcoming harvests, next tasks, a 6-month harvest trend and crop mix.
 *     responses:
 *       200:
 *         description: Dashboard payload scoped to the signed-in user
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DashboardResponse'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.get('/summary', dashboardController.summary);

export default router;
