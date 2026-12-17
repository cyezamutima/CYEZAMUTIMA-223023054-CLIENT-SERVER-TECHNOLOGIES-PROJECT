import { Router } from 'express';
import { farmController } from '../controllers/farm.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import { createFarmSchema, updateFarmSchema } from '../validators/farm.validator';

const router = Router();
router.use(authenticate);

/**
 * @openapi
 * /farms:
 *   get:
 *     tags: [Farms]
 *     summary: List my farms
 *     description: Returns only farms owned by the signed-in user, with active planting counts.
 *     responses:
 *       200:
 *         description: Farms
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/FarmListResponse'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *   post:
 *     tags: [Farms]
 *     summary: Create a farm
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/FarmInput'
 *     responses:
 *       201:
 *         description: Farm created
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/FarmResponse'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       422:
 *         $ref: '#/components/responses/ValidationError'
 */
router.get('/', farmController.list);
router.post('/', validate(createFarmSchema), farmController.create);

/**
 * @openapi
 * /farms/{id}:
 *   parameters:
 *     - in: path
 *       name: id
 *       required: true
 *       description: Farm identifier
 *       schema:
 *         type: string
 *         format: uuid
 *   get:
 *     tags: [Farms]
 *     summary: Get a farm
 *     responses:
 *       200:
 *         description: Farm detail
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/FarmResponse'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *   put:
 *     tags: [Farms]
 *     summary: Update a farm
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/FarmUpdateInput'
 *     responses:
 *       200:
 *         description: Farm updated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/FarmResponse'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       422:
 *         $ref: '#/components/responses/ValidationError'
 *   delete:
 *     tags: [Farms]
 *     summary: Delete a farm
 *     description: Refused with 409 while plantings still reference the farm.
 *     responses:
 *       204:
 *         description: Farm deleted
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       409:
 *         $ref: '#/components/responses/Conflict'
 */
router.get('/:id', farmController.get);
router.put('/:id', validate(updateFarmSchema), farmController.update);
router.delete('/:id', farmController.remove);

export default router;
