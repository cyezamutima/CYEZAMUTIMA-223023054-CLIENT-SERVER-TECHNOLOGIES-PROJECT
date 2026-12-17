import { Router } from 'express';
import { calendarController } from '../controllers/calendar.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import { calendarQuerySchema } from '../validators/calendar.validator';

const router = Router();
router.use(authenticate);

/**
 * @openapi
 * /calendar:
 *   get:
 *     tags: [Calendar]
 *     summary: Get merged events for a month
 *     parameters:
 *       - in: query
 *         name: month
 *         description: Month in YYYY-MM format. Defaults to the current month.
 *         schema:
 *           type: string
 *           pattern: '^\\d{4}-(0[1-9]|1[0-2])$'
 *           example: '2026-11'
 *     responses:
 *       200:
 *         description: Planting, harvest and task events for the month
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CalendarResponse'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       422:
 *         $ref: '#/components/responses/ValidationError'
 */
router.get('/', validate(calendarQuerySchema, 'query'), calendarController.monthly);

export default router;
