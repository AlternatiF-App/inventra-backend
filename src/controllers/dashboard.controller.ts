import { Request, Response } from 'express';
import { DashboardService } from '../services/dashboard.service';
import { asyncHandler } from '../middleware/error.middleware';
import { successResponse } from '../utils/apiResponse.util';

const dashboardService = new DashboardService();

/**
 * @swagger
 * /api/dashboard/overview:
 *   get:
 *     summary: Get dashboard overview
 *     tags: [Dashboard]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: warehouseId
 *         schema:
 *           type: string
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *     responses:
 *       200:
 *         description: Dashboard overview retrieved successfully
 */
export const getOverview = asyncHandler(async (req: Request, res: Response) => {
  const { warehouseId, startDate, endDate } = req.query;

  const overview = await dashboardService.getOverview({
    warehouseId: warehouseId as string | undefined,
    startDate: startDate as string | undefined,
    endDate: endDate as string | undefined,
  });

  return successResponse(res, overview);
});

/**
 * @swagger
 * /api/dashboard/recent-transactions:
 *   get:
 *     summary: Get recent transactions
 *     tags: [Dashboard]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Recent transactions retrieved successfully
 */
export const getRecentTransactions = asyncHandler(async (req: Request, res: Response) => {
  const transactions = await dashboardService.getRecentTransactions();

  return successResponse(res, transactions);
});

/**
 * @swagger
 * /api/dashboard/low-stock:
 *   get:
 *     summary: Get low stock items
 *     tags: [Dashboard]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: warehouseId
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Low stock items retrieved successfully
 */
export const getLowStock = asyncHandler(async (req: Request, res: Response) => {
  const { warehouseId } = req.query;

  const lowStockItems = await dashboardService.getLowStockItems(
    warehouseId as string | undefined,
  );

  return successResponse(res, lowStockItems);
});

/**
 * @swagger
 * /api/dashboard/activity-log:
 *   get:
 *     summary: Get recent activity logs
 *     tags: [Dashboard]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Recent activity logs retrieved successfully
 */
export const getActivityLog = asyncHandler(async (req: Request, res: Response) => {
  const logs = await dashboardService.getRecentActivityLogs();

  return successResponse(res, logs);
});
