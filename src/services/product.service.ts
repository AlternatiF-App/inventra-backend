import { Repository } from 'typeorm';
import { AppDataSource } from '../config/database';
import { Product } from '../entities/Product.entity';
import { ProductStatus } from '../types/enums';
import { ConflictError, NotFoundError } from '../middleware/error.middleware';

export class ProductService {
  private productRepository: Repository<Product>;

  constructor() {
    this.productRepository = AppDataSource.getRepository(Product);
  }

  /**
   * Get all products with optional filtering and pagination
   */
  async findAll(filters: {
    page?: number;
    limit?: number;
    search?: string;
    categoryId?: string;
    status?: ProductStatus;
    sortBy?: string;
    sortOrder?: 'ASC' | 'DESC';
  }): Promise<{ products: Product[]; total: number }> {
    const queryBuilder = this.productRepository.createQueryBuilder('product');

    // Join category
    queryBuilder.leftJoinAndSelect('product.category', 'category');

    // Apply filters
    if (filters.search) {
      queryBuilder.andWhere(
        '(product.name ILIKE :search OR product.sku ILIKE :search OR product.barcode ILIKE :search OR product.description ILIKE :search)',
        { search: `%${filters.search}%` },
      );
    }

    if (filters.categoryId) {
      queryBuilder.andWhere('product.categoryId = :categoryId', {
        categoryId: filters.categoryId,
      });
    }

    if (filters.status) {
      queryBuilder.andWhere('product.status = :status', {
        status: filters.status,
      });
    }

    // Apply sorting
    const sortField = filters.sortBy || 'createdAt';
    const sortOrder = filters.sortOrder || 'DESC';

    queryBuilder.orderBy(`product.${sortField}`, sortOrder);

    // Apply pagination
    const page = filters.page || 1;
    const limit = filters.limit || 10;
    queryBuilder.skip((page - 1) * limit).take(limit);

    const [products, total] = await queryBuilder.getManyAndCount();

    return { products, total };
  }

  /**
   * Get product by ID
   */
  async findById(id: string): Promise<Product> {
    const product = await this.productRepository.findOne({
      where: { id },
      relations: ['category'],
    });

    if (!product) {
      throw new NotFoundError('Product');
    }

    return product;
  }

  /**
   * Get product by SKU
   */
  async findBySku(sku: string): Promise<Product> {
    const product = await this.productRepository.findOne({
      where: { sku },
      relations: ['category'],
    });

    if (!product) {
      throw new NotFoundError('Product');
    }

    return product;
  }

  /**
   * Get low stock products
   */
  async getLowStockProducts(): Promise<Product[]> {
    return this.productRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.category', 'category')
      .leftJoinAndSelect('product.stocks', 'stocks')
      .where('product.lowStockThreshold > 0')
      .getMany();
  }

  /**
   * Create a new product
   */
  async create(data: {
    name: string;
    sku: string;
    barcode?: string;
    description?: string;
    unitPrice: number;
    status?: ProductStatus;
    imageUrl?: string;
    lowStockThreshold?: number;
    categoryId: string;
  }): Promise<Product> {
    // Check if SKU already exists
    const existingProduct = await this.productRepository.findOne({
      where: { sku: data.sku },
    });

    if (existingProduct) {
      throw new ConflictError('Product with this SKU already exists');
    }

    // Check if barcode exists
    if (data.barcode) {
      const existingBarcode = await this.productRepository.findOne({
        where: { barcode: data.barcode },
      });

      if (existingBarcode) {
        throw new ConflictError('Product with this barcode already exists');
      }
    }

    const product = this.productRepository.create(data);
    return this.productRepository.save(product);
  }

  /**
   * Update a product
   */
  async update(
    id: string,
    data: {
      name?: string;
      sku?: string;
      barcode?: string;
      description?: string;
      unitPrice?: number;
      status?: ProductStatus;
      imageUrl?: string;
      lowStockThreshold?: number;
      categoryId?: string;
    },
  ): Promise<Product> {
    const product = await this.findById(id);

    // Check if new SKU conflicts
    if (data.sku && data.sku !== product.sku) {
      const existingProduct = await this.productRepository.findOne({
        where: { sku: data.sku },
      });

      if (existingProduct) {
        throw new ConflictError('Product with this SKU already exists');
      }
    }

    // Check if new barcode conflicts
    if (data.barcode && data.barcode !== product.barcode) {
      const existingProduct = await this.productRepository.findOne({
        where: { barcode: data.barcode },
      });

      if (existingProduct) {
        throw new ConflictError('Product with this barcode already exists');
      }
    }

    Object.assign(product, data);
    return this.productRepository.save(product);
  }

  /**
   * Delete a product
   */
  async delete(id: string): Promise<void> {
    const product = await this.productRepository.findOne({
      where: { id },
      relations: ['stocks', 'transactionLines', 'reservations'],
    });

    if (!product) {
      throw new NotFoundError('Product');
    }

    // Check if product has stock records
    if (product.stocks && product.stocks.length > 0) {
      throw new ConflictError('Cannot delete product with stock records');
    }

    // Check if product has transaction lines
    if (product.transactionLines && product.transactionLines.length > 0) {
      throw new ConflictError('Cannot delete product with transaction history');
    }

    await this.productRepository.remove(product);
  }
}
