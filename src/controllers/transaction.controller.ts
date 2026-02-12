import { Request, Response } from 'express';
import { TransactionService } from '../services/transaction.service';
import { asyncHandler } from '../middleware/error.middleware';
import { successResponse, createdResponse } from '../utils/apiResponse.util';

const transactionService = new TransactionService();

/**
 * @swagger
 * /api/transactions:
 *   get:
 *     summary: Get all transactions
 *     tags: [Transactions]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: warehouseId
 *         schema:
 *           type: string
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [stock_in, stock_out, transfer, adjustment]
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [draft, pending, completed, cancelled]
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
 *         description: Transactions retrieved successfully
 */
export const getAllTransactions = asyncHandler(async (req: Request, res: Response) => {
  const { warehouseId, type, status, startDate, endDate } = req.query;

  const transactions = await transactionService.findAll({
    warehouseId: warehouseId as string | undefined,
    type: type as any,
    status: status as any,
    startDate: startDate as string | undefined,
    endDate: endDate as string | undefined,
  });

  return successResponse(res, transactions);
});

/**
 * @swagger
 * /api/transactions/recent:
 *   get:
 *     summary: Get recent transactions
 *     tags: [Transactions]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Recent transactions retrieved successfully
 */
export const getRecentTransactions = asyncHandler(async (req: Request, res: Response) => {
  const transactions = await transactionService.getRecentTransactions();

  return successResponse(res, transactions);
});

/**
 * @swagger
 * /api/transactions/{id}:
 *   get:
 *     summary: Get transaction by ID
 *     tags: [Transactions]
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
 *         description: Transaction retrieved successfully
 *       404:
 *         description: Transaction not found
 */
export const getTransactionById = asyncHandler(async (req: Request, res: Response) => {
  const transaction = await transactionService.findById(String(req.params.id));

  return successResponse(res, transaction);
});

/**
 * @swagger
 * /api/transactions/stock-in:
 *   post:
 *     summary: Create stock-in transaction
 *     tags: [Transactions]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - transactionDate
 *               - warehouseId
 *               - lines
 *             properties:
 *               transactionDate:
 *                 type: string
 *                 format: date
 *               warehouseId:
 *                 type: string
 *               lines:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required:
 *                     - productId
 *                     - quantity
 *                     - unitCost
 *                   properties:
 *                     productId:
 *                       type: string
 *                     quantity:
 *                       type: number
 *                     unitCost:
 *                       type: number
 *                     notes:
 *                       type: string
 *               notes:
 *                 type: string
 *     responses:
 *       201:
 *         description: Stock-in transaction created successfully
 */
export const createStockIn = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user?.profileId) {
    return res.status(401).json({
      success: false,
      error: 'Unauthorized',
    });
  }

  const transaction = await transactionService.create({
    type: 'stock_in' as any,
    ...req.body,
    createdById: req.user.profileId,
  });

  return createdResponse(res, transaction, 'Stock-in transaction created successfully');
});

/**
 * @swagger
 * /api/transactions/stock-out:
 *   post:
 *     summary: Create stock-out transaction
 *     tags: [Transactions]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - transactionDate
 *               - warehouseId
 *               - lines
 *             properties:
 *               transactionDate:
 *                 type: string
 *                 format: date
 *               warehouseId:
 *                 type: string
 *               lines:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required:
 *                     - productId
 *                     - quantity
 *                     - unitCost
 *                   properties:
 *                     productId:
 *                       type: string
 *                     quantity:
 *                       type: number
 *                     unitCost:
 *                       type: number
 *                     notes:
 *                       type: string
 *               notes:
 *                 type: string
 *     responses:
 *       201:
 *         description: Stock-out transaction created successfully
 */
export const createStockOut = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user?.profileId) {
    return res.status(401).json({
      success: false,
      error: 'Unauthorized',
    });
  }

  const transaction = await transactionService.create({
    type: 'stock_out' as any,
    ...req.body,
    createdById: req.user.profileId,
  });

  return createdResponse(res, transaction, 'Stock-out transaction created successfully');
});

/**
 * @swagger
 * /api/transactions/{id}:
 *   delete:
 *     summary: Delete a transaction (draft only)
 *     tags: [Transactions]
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
 *         description: Transaction deleted successfully
 *       404:
 *         description: Transaction not found
 *       409:
 *         description: Can only delete draft transactions
 */
export const deleteTransaction = asyncHandler(async (req: Request, res: Response) => {
  await transactionService.delete(String(req.params.id));

  return successResponse(res, null, 'Transaction deleted successfully');
});
