import { Router } from 'express';
import * as activityController from '../controllers/activity.controller';
import { authMiddleware, requireAdmin } from '../middleware';

const router = Router();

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
router.get('/', requireAdmin, activityController.getAllActivityLogs);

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
router.get('/:id', requireAdmin, activityController.getActivityLogById);

export default router;
