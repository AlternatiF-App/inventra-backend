import { Repository } from 'typeorm';
import { AppDataSource } from '../config/database';
import { Product } from '../entities/Product.entity';
import { ProductStock } from '../entities/ProductStock.entity';
import { Transaction } from '../entities/Transaction.entity';
import { ActivityLog } from '../entities/activityLog.entity';
import { ProductStatus } from '../types/enums';

export interface DashboardOverview {
  totalProducts: number;
  totalWarehouses: number;
  totalTransactions: number;
  lowStockProducts: number;
  totalStockValue: number;
  recentTransactions: Transaction[];
  lowStockItems: Array<{
    product: Product;
    stock: ProductStock;
    warehouse: { id: string; name: string };
  }>;
}

export class DashboardService {
  private productRepository: Repository<Product>;
  private warehouseRepository: Repository<any>;
  private transactionRepository: Repository<Transaction>;
  private productStockRepository: Repository<ProductStock>;
  private activityLogRepository: Repository<ActivityLog>;

  constructor() {
    this.productRepository = AppDataSource.getRepository(Product);
    this.warehouseRepository = AppDataSource.getRepository('Warehouse');
    this.transactionRepository = AppDataSource.getRepository(Transaction);
    this.productStockRepository = AppDataSource.getRepository(ProductStock);
    this.activityLogRepository = AppDataSource.getRepository(ActivityLog);
  }

  /**
   * Get dashboard overview statistics
   */
  async getOverview(filters?: {
    warehouseId?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<DashboardOverview> {
    const [
      totalProducts,
      warehouses,
      transactions,
      lowStockProducts,
      recentTransactions,
    ] = await Promise.all([
      this.getActiveProductCount(),
      this.getWarehouseCount(),
      this.getTransactionCount(filters),
      this.getLowStockCount(filters?.warehouseId),
      this.getRecentTransactions(),
    ]);

    const totalStockValue = await this.getTotalStockValue(filters?.warehouseId);
    const lowStockItems = await this.getLowStockItems(filters?.warehouseId);

    return {
      totalProducts,
      totalWarehouses: warehouses,
      totalTransactions: transactions,
      lowStockProducts,
      totalStockValue,
      recentTransactions,
      lowStockItems,
    };
  }

  /**
   * Get count of active products
   */
  private async getActiveProductCount(): Promise<number> {
    return this.productRepository.count({
      where: { status: ProductStatus.ACTIVE },
    });
  }

  /**
   * Get count of active warehouses
   */
  private async getWarehouseCount(): Promise<number> {
    return this.warehouseRepository.count({
      where: { isActive: true },
    });
  }

  /**
   * Get count of transactions
   */
  private async getTransactionCount(filters?: {
    warehouseId?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<number> {
    const queryBuilder = this.transactionRepository.createQueryBuilder('transaction');

    if (filters?.warehouseId) {
      queryBuilder.andWhere('transaction.warehouseId = :warehouseId', {
        warehouseId: filters.warehouseId,
      });
    }

    if (filters?.startDate) {
      queryBuilder.andWhere('transaction.transactionDate >= :startDate', {
        startDate: filters.startDate,
      });
    }

    if (filters?.endDate) {
      queryBuilder.andWhere('transaction.transactionDate <= :endDate', {
        endDate: filters.endDate,
      });
    }

    return queryBuilder.getCount();
  }

  /**
   * Get count of low stock products
   */
  private async getLowStockCount(warehouseId?: string): Promise<number> {
    const queryBuilder = this.productStockRepository
      .createQueryBuilder('stock')
      .leftJoin('stock.product', 'product')
      .where('stock.quantityOnHand < product.lowStockThreshold');

    if (warehouseId) {
      queryBuilder.andWhere('stock.warehouseId = :warehouseId', { warehouseId });
    }

    return queryBuilder.getCount();
  }

  /**
   * Get total stock value
   */
  private async getTotalStockValue(warehouseId?: string): Promise<number> {
    const queryBuilder = this.productStockRepository
      .createQueryBuilder('stock')
      .leftJoin('stock.product', 'product')
      .select(
        'SUM(stock.quantityOnHand * product.unitPrice)',
        'totalValue',
      );

    if (warehouseId) {
      queryBuilder.andWhere('stock.warehouseId = :warehouseId', { warehouseId });
    }

    const result = await queryBuilder.getRawOne();
    return Number(result?.totalValue || 0);
  }

  /**
   * Get recent transactions
   */
  async getRecentTransactions(limit: number = 5): Promise<Transaction[]> {
    return this.transactionRepository.find({
      relations: ['warehouse', 'createdBy'],
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }

  /**
   * Get low stock items with details
   */
  async getLowStockItems(warehouseId?: string): Promise<Array<{
    product: Product;
    stock: ProductStock;
    warehouse: { id: string; name: string };
  }>> {
    const queryBuilder = this.productStockRepository
      .createQueryBuilder('stock')
      .leftJoinAndSelect('stock.product', 'product')
      .leftJoinAndSelect('stock.warehouse', 'warehouse')
      .leftJoin('product.category', 'category')
      .where('stock.quantityOnHand < product.lowStockThreshold');

    if (warehouseId) {
      queryBuilder.andWhere('stock.warehouseId = :warehouseId', { warehouseId });
    }

    const stocks = await queryBuilder.getMany();

    return stocks.map((stock) => ({
      product: stock.product,
      stock,
      warehouse: {
        id: stock.warehouse.id,
        name: stock.warehouse.name,
      },
    }));
  }

  /**
   * Get recent activity logs
   */
  async getRecentActivityLogs(limit: number = 20): Promise<ActivityLog[]> {
    return this.activityLogRepository.find({
      relations: ['user'],
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }
}
