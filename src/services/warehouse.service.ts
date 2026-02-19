import { Repository } from 'typeorm';
import { AppDataSource } from '../config/database';
import { Warehouse } from '../entities/Warehouse.entity';
import { ConflictError, NotFoundError } from '../middleware/error.middleware';

export class WarehouseService {
  private warehouseRepository: Repository<Warehouse>;

  constructor() {
    this.warehouseRepository = AppDataSource.getRepository(Warehouse);
  }

  /**
   * Get all warehouses with optional filtering and pagination
   */
  async findAll(filters: {
    page?: number;
    limit?: number;
    search?: string;
    city?: string;
    state?: string;
    isActive?: boolean;
  }): Promise<{ warehouses: Warehouse[]; total: number }> {
    const queryBuilder = this.warehouseRepository.createQueryBuilder('warehouse');

    queryBuilder.leftJoinAndSelect('warehouse.manager', 'manager');

    if (filters.search) {
      queryBuilder.andWhere(
        '(warehouse.name ILIKE :search OR warehouse.code ILIKE :search OR warehouse.address ILIKE :search)',
        { search: `%${filters.search}%` },
      );
    }

    if (filters.city) {
      queryBuilder.andWhere('warehouse.city = :city', { city: filters.city });
    }

    if (filters.state) {
      queryBuilder.andWhere('warehouse.state = :state', { state: filters.state });
    }

    if (filters.isActive !== undefined) {
      queryBuilder.andWhere('warehouse.isActive = :isActive', {
        isActive: filters.isActive,
      });
    }

    // Apply pagination
    const page = filters.page || 1;
    const limit = filters.limit || 10;
    queryBuilder.skip((page - 1) * limit).take(limit);

    const [warehouses, total] = await queryBuilder
      .orderBy('warehouse.name', 'ASC')
      .getManyAndCount();

    return { warehouses, total };
  }

  /**
   * Get warehouse by ID
   */
  async findById(id: string): Promise<Warehouse> {
    const warehouse = await this.warehouseRepository.findOne({
      where: { id },
      relations: ['manager', 'stocks', 'stocks.product'],
    });

    if (!warehouse) {
      throw new NotFoundError('Warehouse');
    }

    return warehouse;
  }

  /**
   * Get warehouse by code
   */
  async findByCode(code: string): Promise<Warehouse> {
    const warehouse = await this.warehouseRepository.findOne({
      where: { code },
      relations: ['manager'],
    });

    if (!warehouse) {
      throw new NotFoundError('Warehouse');
    }

    return warehouse;
  }

  /**
   * Create a new warehouse
   */
  async create(data: {
    name: string;
    code: string;
    address?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    country?: string;
    isActive?: boolean;
    managerId?: string;
  }): Promise<Warehouse> {
    // Check if code already exists
    const existingWarehouse = await this.warehouseRepository.findOne({
      where: { code: data.code },
    });

    if (existingWarehouse) {
      throw new ConflictError('Warehouse with this code already exists');
    }

    const warehouse = this.warehouseRepository.create(data);
    return this.warehouseRepository.save(warehouse);
  }

  /**
   * Update a warehouse
   */
  async update(
    id: string,
    data: {
      name?: string;
      code?: string;
      address?: string;
      city?: string;
      state?: string;
      postalCode?: string;
      country?: string;
      isActive?: boolean;
      managerId?: string;
    },
  ): Promise<Warehouse> {
    const warehouse = await this.findById(id);

    // Check if new code conflicts
    if (data.code && data.code !== warehouse.code) {
      const existingWarehouse = await this.warehouseRepository.findOne({
        where: { code: data.code },
      });

      if (existingWarehouse) {
        throw new ConflictError('Warehouse with this code already exists');
      }
    }

    Object.assign(warehouse, data);
    return this.warehouseRepository.save(warehouse);
  }

  /**
   * Delete a warehouse
   */
  async delete(id: string): Promise<void> {
    const warehouse = await this.warehouseRepository.findOne({
      where: { id },
      relations: ['stocks', 'transactions'],
    });

    if (!warehouse) {
      throw new NotFoundError('Warehouse');
    }

    // Check if warehouse has stock records
    if (warehouse.stocks && warehouse.stocks.length > 0) {
      throw new ConflictError('Cannot delete warehouse with stock records');
    }

    // Check if warehouse has transactions
    if (warehouse.transactions && warehouse.transactions.length > 0) {
      throw new ConflictError('Cannot delete warehouse with transaction history');
    }

    await this.warehouseRepository.remove(warehouse);
  }
}
