import { Router } from 'express';
import { taskController } from '../controllers/task.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import { createTaskSchema, taskQuerySchema, updateTaskSchema } from '../validators/task.validator';

const router = Router();
router.use(authenticate);

/**
 * @openapi
 * /tasks:
 *   get:
 *     tags: [Tasks]
 *     summary: List my tasks
 *     description: Pending tasks first, then by due date. Overdue flags are calculated per task.
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, completed, skipped]
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [watering, fertilizing, weeding, pest_control, pruning, other]
 *       - in: query
 *         name: from
 *         description: Earliest due date (YYYY-MM-DD)
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: to
 *         description: Latest due date (YYYY-MM-DD)
 *         schema:
 *           type: string
 *           format: date
 *     responses:
 *       200:
 *         description: Tasks
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/TaskListResponse'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *   post:
 *     tags: [Tasks]
 *     summary: Create a farm task
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/TaskInput'
 *     responses:
 *       201:
 *         description: Task created
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/TaskResponse'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       422:
 *         $ref: '#/components/responses/ValidationError'
 */
router.get('/', validate(taskQuerySchema, 'query'), taskController.list);
router.post('/', validate(createTaskSchema), taskController.create);

/**
 * @openapi
 * /tasks/{id}:
 *   parameters:
 *     - in: path
 *       name: id
 *       required: true
 *       description: Task identifier
 *       schema:
 *         type: string
 *         format: uuid
 *   get:
 *     tags: [Tasks]
 *     summary: Get a task
 *     responses:
 *       200:
 *         description: Task detail
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/TaskResponse'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *   put:
 *     tags: [Tasks]
 *     summary: Update a task
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/TaskUpdateInput'
 *     responses:
 *       200:
 *         description: Task updated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/TaskResponse'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       422:
 *         $ref: '#/components/responses/ValidationError'
 *   delete:
 *     tags: [Tasks]
 *     summary: Delete a task
 *     responses:
 *       204:
 *         description: Task deleted
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.get('/:id', taskController.get);
router.put('/:id', validate(updateTaskSchema), taskController.update);
router.delete('/:id', taskController.remove);

/**
 * @openapi
 * /tasks/{id}/complete:
 *   patch:
 *     tags: [Tasks]
 *     summary: Toggle task completion
 *     description: Completed tasks reopen as pending; records completedAt when completed.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Task identifier
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Updated task
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/TaskResponse'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.patch('/:id/complete', taskController.toggleComplete);

export default router;
