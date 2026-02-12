import { Request, Response } from 'express';
import { ActivityService } from '../services/activity.service';
import { asyncHandler } from '../middleware/error.middleware';
import { successResponse } from '../utils/apiResponse.util';

const activityService = new ActivityService();

/**
 * @swagger
 * /api/activity-logs:
 *   get:
 *     summary: Get all activity logs
 *     tags: [Activity Logs]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: userId
 *         schema:
 *           type: string
 *       - in: query
 *         name: action
 *         schema:
 *           type: string
 *           enum: [create, update, delete, login, logout, stock_in, stock_out, transfer, adjustment]
 *       - in: query
 *         name: entityType
 *         schema:
 *           type: string
 *       - in: query
 *         name: entityId
 *         schema:
 *           type: string
 *       - in: query
 *         name: limit
 *         schema:
 *           type: number
 *     responses:
 *       200:
 *         description: Activity logs retrieved successfully
 */
export const getAllActivityLogs = asyncHandler(async (req: Request, res: Response) => {
  const { userId, action, entityType, entityId, limit } = req.query;

  const logs = await activityService.findAll({
    userId: userId as string | undefined,
    action: action as any,
    entityType: entityType as string | undefined,
    entityId: entityId as string | undefined,
    limit: limit ? Number(limit) : undefined,
  });

  return successResponse(res, logs);
});

/**
 * @swagger
 * /api/activity-logs/{id}:
 *   get:
 *     summary: Get activity log by ID
 *     tags: [Activity Logs]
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
 *         description: Activity log retrieved successfully
 *       404:
 *         description: Activity log not found
 */
export const getActivityLogById = asyncHandler(async (req: Request, res: Response) => {
  const log = await activityService.findById(String(req.params.id));

  return successResponse(res, log);
});
