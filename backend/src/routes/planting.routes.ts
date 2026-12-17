import { Router } from 'express';
import { plantingController } from '../controllers/planting.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import {
  createPlantingSchema,
  plantingQuerySchema,
  updatePlantingSchema,
} from '../validators/planting.validator';

const router = Router();
router.use(authenticate);

/**
 * @openapi
 * /plantings:
 *   get:
 *     tags: [Plantings]
 *     summary: List my plantings
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [planned, planted, growing, harvested, failed]
 *       - in: query
 *         name: farmId
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: query
 *         name: cropId
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: query
 *         name: upcoming
 *         description: Only harvests expected within the next 30 days
 *         schema:
 *           type: string
 *           enum: ['true', 'false']
 *     responses:
 *       200:
 *         description: Plantings with derived progress data
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PlantingListResponse'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *   post:
 *     tags: [Plantings]
 *     summary: Plan a crop on one of my farms
 *     description: When expectedHarvestDate is omitted it is computed as plantingDate + crop daysToMaturity.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/PlantingInput'
 *     responses:
 *       201:
 *         description: Planting created
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PlantingResponse'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       422:
 *         $ref: '#/components/responses/ValidationError'
 */
router.get('/', validate(plantingQuerySchema, 'query'), plantingController.list);
router.post('/', validate(createPlantingSchema), plantingController.create);

/**
 * @openapi
 * /plantings/{id}:
 *   parameters:
 *     - in: path
 *       name: id
 *       required: true
 *       description: Planting identifier
 *       schema:
 *         type: string
 *         format: uuid
 *   get:
 *     tags: [Plantings]
 *     summary: Get a planting
 *     responses:
 *       200:
 *         description: Planting detail
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PlantingResponse'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *   put:
 *     tags: [Plantings]
 *     summary: Update a planting
 *     description: Changing the crop or planting date recalculates the expected harvest date unless one is supplied.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/PlantingUpdateInput'
 *     responses:
 *       200:
 *         description: Planting updated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PlantingResponse'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       422:
 *         $ref: '#/components/responses/ValidationError'
 *   delete:
 *     tags: [Plantings]
 *     summary: Delete a planting
 *     description: Its tasks and harvest records are removed with it.
 *     responses:
 *       204:
 *         description: Planting deleted
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.get('/:id', plantingController.get);
router.put('/:id', validate(updatePlantingSchema), plantingController.update);
router.delete('/:id', plantingController.remove);

export default router;
