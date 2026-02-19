import { Repository, DataSource } from 'typeorm';
import { AppDataSource } from '../config/database';
import { Transaction } from '../entities/Transaction.entity';
import { TransactionLine } from '../entities/TransactionLine.entity';
import { ProductStock } from '../entities/ProductStock.entity';
import { StockReservation } from '../entities/StockReservation.entity';
import { ActivityLog } from '../entities/activityLog.entity';
import { TransactionType, TransactionStatus, ActivityAction } from '../types/enums';
import { NotFoundError, ConflictError, BadRequestError } from '../middleware/error.middleware';

export interface TransactionLineData {
  productId: string;
  quantity: number;
  unitCost: number;
  notes?: string;
}

export class TransactionService {
  private transactionRepository: Repository<Transaction>;
  private transactionLineRepository: Repository<TransactionLine>;
  private productStockRepository: Repository<ProductStock>;
  private activityLogRepository: Repository<ActivityLog>;

  constructor() {
    this.transactionRepository = AppDataSource.getRepository(Transaction);
    this.transactionLineRepository = AppDataSource.getRepository(TransactionLine);
    this.productStockRepository = AppDataSource.getRepository(ProductStock);
    this.activityLogRepository = AppDataSource.getRepository(ActivityLog);
  }

  /**
   * Get all transactions with optional filtering and pagination
   */
  async findAll(filters: {
    page?: number;
    limit?: number;
    warehouseId?: string;
    type?: TransactionType;
    status?: TransactionStatus;
    startDate?: string;
    endDate?: string;
  }): Promise<{ transactions: Transaction[]; total: number }> {
    const queryBuilder = this.transactionRepository.createQueryBuilder('transaction');

    queryBuilder
      .leftJoinAndSelect('transaction.warehouse', 'warehouse')
      .leftJoinAndSelect('transaction.createdBy', 'createdBy')
      .leftJoinAndSelect('transaction.lines', 'lines')
      .leftJoinAndSelect('lines.product', 'product');

    if (filters.warehouseId) {
      queryBuilder.andWhere('transaction.warehouseId = :warehouseId', {
        warehouseId: filters.warehouseId,
      });
    }

    if (filters.type) {
      queryBuilder.andWhere('transaction.type = :type', { type: filters.type });
    }

    if (filters.status) {
      queryBuilder.andWhere('transaction.status = :status', { status: filters.status });
    }

    if (filters.startDate) {
      queryBuilder.andWhere('transaction.transactionDate >= :startDate', {
        startDate: filters.startDate,
      });
    }

    if (filters.endDate) {
      queryBuilder.andWhere('transaction.transactionDate <= :endDate', {
        endDate: filters.endDate,
      });
    }

    // Apply pagination
    const page = filters.page || 1;
    const limit = filters.limit || 10;
    queryBuilder.skip((page - 1) * limit).take(limit);

    const [transactions, total] = await queryBuilder
      .orderBy('transaction.createdAt', 'DESC')
      .getManyAndCount();

    return { transactions, total };
  }

  /**
   * Get transaction by ID
   */
  async findById(id: string): Promise<Transaction> {
    const transaction = await this.transactionRepository.findOne({
      where: { id },
      relations: ['warehouse', 'createdBy', 'lines', 'lines.product'],
    });

    if (!transaction) {
      throw new NotFoundError('Transaction');
    }

    return transaction;
  }

  /**
   * Generate unique transaction number
   */
  private async generateTransactionNumber(type: TransactionType): Promise<string> {
    const prefix = type === TransactionType.STOCK_IN ? 'IN' : 'OUT';
    const today = new Date();
    const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');

    // Count transactions of this type today
    const count = await this.transactionRepository.count({
      where: {
        type,
        transactionDate: dateStr,
      },
    });

    return `${prefix}-${dateStr}-${String(count + 1).padStart(4, '0')}`;
  }

  /**
   * Create a new transaction (stock in or stock out)
   */
  async create(data: {
    type: TransactionType;
    transactionDate: string;
    warehouseId: string;
    lines: TransactionLineData[];
    notes?: string;
    createdById: string;
  }): Promise<Transaction> {
    const queryRunner = AppDataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Generate transaction number
      const transactionNumber = await this.generateTransactionNumber(data.type);

      // Create transaction
      const transaction = queryRunner.manager.create(Transaction, {
        transactionNumber,
        type: data.type,
        status: TransactionStatus.COMPLETED,
        transactionDate: data.transactionDate,
        warehouseId: data.warehouseId,
        createdById: data.createdById,
        notes: data.notes,
      });

      const savedTransaction = await queryRunner.manager.save(transaction);

      // Create transaction lines and update stock
      let lineNumber = 1;
      for (const line of data.lines) {
        const totalCost = Number(line.quantity) * Number(line.unitCost);

        const transactionLine = queryRunner.manager.create(TransactionLine, {
          transactionId: savedTransaction.id,
          productId: line.productId,
          lineNumber: lineNumber++,
          quantity: line.quantity,
          unitCost: line.unitCost,
          totalCost,
          notes: line.notes,
        });

        await queryRunner.manager.save(transactionLine);

        // Update stock
        await this.updateProductStock(
          queryRunner,
          data.warehouseId,
          line.productId,
          line.quantity,
          data.type,
        );
      }

      await queryRunner.commitTransaction();

      // Return transaction with relations
      return this.findById(savedTransaction.id);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * Update product stock based on transaction type
   */
  private async updateProductStock(
    queryRunner: any,
    warehouseId: string,
    productId: string,
    quantity: number,
    type: TransactionType,
  ): Promise<void> {
    // Find existing stock record
    let stock = await queryRunner.manager.findOne(ProductStock, {
      where: { warehouseId, productId },
    });

    if (!stock) {
      // Create new stock record
      stock = queryRunner.manager.create(ProductStock, {
        warehouseId,
        productId,
        quantityOnHand: 0,
        quantityReserved: 0,
        quantityAvailable: 0,
        lastStockUpdate: new Date(),
      });
    }

    // Update quantities based on transaction type
    if (type === TransactionType.STOCK_IN) {
      stock.quantityOnHand += quantity;
      stock.quantityAvailable = stock.quantityOnHand - stock.quantityReserved;
    } else if (type === TransactionType.STOCK_OUT) {
      if (stock.quantityAvailable < quantity) {
        throw new BadRequestError(
          `Insufficient stock for product. Available: ${stock.quantityAvailable}, Required: ${quantity}`,
        );
      }
      stock.quantityOnHand -= quantity;
      stock.quantityAvailable = stock.quantityOnHand - stock.quantityReserved;
    }

    stock.lastStockUpdate = new Date();
    await queryRunner.manager.save(stock);
  }

  /**
   * Update transaction status
   */
  async updateStatus(id: string, status: TransactionStatus): Promise<Transaction> {
    const transaction = await this.findById(id);
    transaction.status = status;
    return this.transactionRepository.save(transaction);
  }

  /**
   * Delete a transaction (only draft transactions)
   */
  async delete(id: string): Promise<void> {
    const transaction = await this.transactionRepository.findOne({
      where: { id },
      relations: ['lines'],
    });

    if (!transaction) {
      throw new NotFoundError('Transaction');
    }

    // Only allow deletion of draft transactions
    if (transaction.status !== TransactionStatus.DRAFT) {
      throw new ConflictError('Can only delete draft transactions');
    }

    await this.transactionRepository.remove(transaction);
  }

  /**
   * Get recent transactions for dashboard
   */
  async getRecentTransactions(limit: number = 10): Promise<Transaction[]> {
    return this.transactionRepository.find({
      relations: ['warehouse', 'createdBy'],
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }
}
