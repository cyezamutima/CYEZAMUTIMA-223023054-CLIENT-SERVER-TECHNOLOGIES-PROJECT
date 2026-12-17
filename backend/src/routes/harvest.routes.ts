import { Router } from 'express';
import { harvestController } from '../controllers/harvest.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import {
  createHarvestSchema,
  harvestQuerySchema,
  updateHarvestSchema,
} from '../validators/harvest.validator';

const router = Router();
router.use(authenticate);

/**
 * @openapi
 * /harvests:
 *   get:
 *     tags: [Harvests]
 *     summary: List my harvest records
 *     parameters:
 *       - in: query
 *         name: from
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: to
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: cropId
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: query
 *         name: farmId
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Harvest records
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/HarvestListResponse'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *   post:
 *     tags: [Harvests]
 *     summary: Record a harvest
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/HarvestInput'
 *     responses:
 *       201:
 *         description: Harvest recorded
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/HarvestResponse'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       422:
 *         $ref: '#/components/responses/ValidationError'
 */
router.get('/', validate(harvestQuerySchema, 'query'), harvestController.list);
router.post('/', validate(createHarvestSchema), harvestController.create);

/**
 * @openapi
 * /harvests/{id}:
 *   parameters:
 *     - in: path
 *       name: id
 *       required: true
 *       description: Harvest record identifier
 *       schema:
 *         type: string
 *         format: uuid
 *   get:
 *     tags: [Harvests]
 *     summary: Get a harvest record
 *     responses:
 *       200:
 *         description: Harvest detail
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/HarvestResponse'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *   put:
 *     tags: [Harvests]
 *     summary: Update a harvest record
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/HarvestUpdateInput'
 *     responses:
 *       200:
 *         description: Harvest updated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/HarvestResponse'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       422:
 *         $ref: '#/components/responses/ValidationError'
 *   delete:
 *     tags: [Harvests]
 *     summary: Delete a harvest record
 *     responses:
 *       204:
 *         description: Harvest deleted
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.get('/:id', harvestController.get);
router.put('/:id', validate(updateHarvestSchema), harvestController.update);
router.delete('/:id', harvestController.remove);

export default router;
