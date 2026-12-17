import { Router } from 'express';
import { cropController } from '../controllers/crop.controller';
import { authenticate, requireRole } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import { createCropSchema, cropQuerySchema, updateCropSchema } from '../validators/crop.validator';

const router = Router();
router.use(authenticate);

/**
 * @openapi
 * /crops:
 *   get:
 *     tags: [Crops]
 *     summary: Browse the crop catalog
 *     description: Searchable by name, variety or description; filterable by category and season.
 *     parameters:
 *       - in: query
 *         name: search
 *         description: Free-text search
 *         schema:
 *           type: string
 *           example: tomato
 *       - in: query
 *         name: category
 *         description: Exact category match, case-insensitive
 *         schema:
 *           type: string
 *           example: Vegetable
 *       - in: query
 *         name: season
 *         description: Exact season match, case-insensitive
 *         schema:
 *           type: string
 *           example: Dry season
 *     responses:
 *       200:
 *         description: Crops plus available filter values
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CropListResponse'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *   post:
 *     tags: [Crops]
 *     summary: Add a crop to the catalog (admin only)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CropInput'
 *     responses:
 *       201:
 *         description: Crop created
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CropResponse'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       422:
 *         $ref: '#/components/responses/ValidationError'
 */
router.get('/', validate(cropQuerySchema, 'query'), cropController.list);
router.post('/', requireRole('admin'), validate(createCropSchema), cropController.create);

/**
 * @openapi
 * /crops/{id}:
 *   parameters:
 *     - in: path
 *       name: id
 *       required: true
 *       description: Crop identifier
 *       schema:
 *         type: string
 *         format: uuid
 *   get:
 *     tags: [Crops]
 *     summary: Get crop agronomy details
 *     responses:
 *       200:
 *         description: Crop detail
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CropResponse'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *   put:
 *     tags: [Crops]
 *     summary: Update a crop (admin only)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CropUpdateInput'
 *     responses:
 *       200:
 *         description: Crop updated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CropResponse'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       422:
 *         $ref: '#/components/responses/ValidationError'
 *   delete:
 *     tags: [Crops]
 *     summary: Delete a crop (admin only)
 *     description: Refused with 409 while plantings reference the crop.
 *     responses:
 *       204:
 *         description: Crop deleted
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       409:
 *         $ref: '#/components/responses/Conflict'
 */
router.get('/:id', cropController.get);
router.put('/:id', requireRole('admin'), validate(updateCropSchema), cropController.update);
router.delete('/:id', requireRole('admin'), cropController.remove);

export default router;
