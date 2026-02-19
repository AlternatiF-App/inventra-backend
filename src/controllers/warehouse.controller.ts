import { Request, Response } from 'express';
import { WarehouseService } from '../services/warehouse.service';
import { asyncHandler } from '../middleware/error.middleware';
import { successResponse, createdResponse, paginatedResponse } from '../utils/apiResponse.util';
import { parsePaginationParams } from '../utils/response.util';

const warehouseService = new WarehouseService();

/**
 * @swagger
 * /api/warehouses:
 *   get:
 *     summary: Get all warehouses with pagination
 *     tags: [Warehouses]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: city
 *         schema:
 *           type: string
 *       - in: query
 *         name: state
 *         schema:
 *           type: string
 *       - in: query
 *         name: isActive
 *         schema:
 *           type: boolean
 *     responses:
 *       200:
 *         description: Warehouses retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Warehouse'
 *                 meta:
 *                   type: object
 *                   properties:
 *                     page:
 *                       type: integer
 *                     limit:
 *                       type: integer
 *                     total:
 *                       type: integer
 *                     totalPages:
 *                       type: integer
 */
export const getAllWarehouses = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit } = parsePaginationParams(req.query);
  const { search, city, state, isActive } = req.query;

  const result = await warehouseService.findAll({
    page,
    limit,
    search: search as string | undefined,
    city: city as string | undefined,
    state: state as string | undefined,
    isActive: isActive === 'true' ? true : isActive === 'false' ? false : undefined,
  });

  return paginatedResponse(res, result.warehouses, page, limit, result.total);
});

/**
 * @swagger
 * /api/warehouses/{id}:
 *   get:
 *     summary: Get warehouse by ID
 *     tags: [Warehouses]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Warehouse retrieved successfully
 *       404:
 *         description: Warehouse not found
 */
export const getWarehouseById = asyncHandler(async (req: Request, res: Response) => {
  const warehouse = await warehouseService.findById(String(req.params.id));

  return successResponse(res, warehouse);
});

/**
 * @swagger
 * /api/warehouses:
 *   post:
 *     summary: Create a new warehouse
 *     tags: [Warehouses]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - code
 *             properties:
 *               name:
 *                 type: string
 *               code:
 *                 type: string
 *               address:
 *                 type: string
 *               city:
 *                 type: string
 *               state:
 *                 type: string
 *               postalCode:
 *                 type: string
 *               country:
 *                 type: string
 *               isActive:
 *                 type: boolean
 *               managerId:
 *                 type: string
 *     responses:
 *       201:
 *         description: Warehouse created successfully
 *       409:
 *         description: Warehouse with this code already exists
 */
export const createWarehouse = asyncHandler(async (req: Request, res: Response) => {
  const warehouse = await warehouseService.create(req.body);

  return createdResponse(res, warehouse, 'Warehouse created successfully');
});

/**
 * @swagger
 * /api/warehouses/{id}:
 *   put:
 *     summary: Update a warehouse
 *     tags: [Warehouses]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               code:
 *                 type: string
 *               address:
 *                 type: string
 *               city:
 *                 type: string
 *               state:
 *                 type: string
 *               postalCode:
 *                 type: string
 *               country:
 *                 type: string
 *               isActive:
 *                 type: boolean
 *               managerId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Warehouse updated successfully
 *       404:
 *         description: Warehouse not found
 *       409:
 *         description: Warehouse with this code already exists
 */
export const updateWarehouse = asyncHandler(async (req: Request, res: Response) => {
  const warehouse = await warehouseService.update(String(req.params.id), req.body);

  return successResponse(res, warehouse, 'Warehouse updated successfully');
});

/**
 * @swagger
 * /api/warehouses/{id}:
 *   delete:
 *     summary: Delete a warehouse
 *     tags: [Warehouses]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Warehouse deleted successfully
 *       404:
 *         description: Warehouse not found
 *       409:
 *         description: Cannot delete warehouse with stock records or transaction history
 */
export const deleteWarehouse = asyncHandler(async (req: Request, res: Response) => {
  await warehouseService.delete(String(req.params.id));

  return successResponse(res, null, 'Warehouse deleted successfully');
});
