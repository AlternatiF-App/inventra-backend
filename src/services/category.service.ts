import { Repository } from 'typeorm';
import { AppDataSource } from '../config/database';
import { Category } from '../entities/Category.entity';
import { ConflictError, NotFoundError } from '../middleware/error.middleware';

export class CategoryService {
  private categoryRepository: Repository<Category>;

  constructor() {
    this.categoryRepository = AppDataSource.getRepository(Category);
  }

  /**
   * Get all categories with optional filtering
   */
  async findAll(search?: string, parentId?: string): Promise<Category[]> {
    const queryBuilder = this.categoryRepository.createQueryBuilder('category');

    if (search) {
      queryBuilder.andWhere(
        '(category.name ILIKE :search OR category.description ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    if (parentId) {
      queryBuilder.andWhere('category.parentId = :parentId', { parentId });
    }

    return queryBuilder
      .leftJoinAndSelect('category.parent', 'parent')
      .orderBy('category.name', 'ASC')
      .getMany();
  }

  /**
   * Get paginated categories with optional filtering
   */
  async findPaginated(
    page: number,
    limit: number,
    search?: string,
    parentId?: string,
  ): Promise<[Category[], number]> {
    const queryBuilder = this.categoryRepository.createQueryBuilder('category');

    if (search) {
      queryBuilder.andWhere(
        '(category.name ILIKE :search OR category.description ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    if (parentId) {
      queryBuilder.andWhere('category.parentId = :parentId', { parentId });
    }

    queryBuilder.leftJoinAndSelect('category.parent', 'parent');

    const [data, total] = await queryBuilder
      .orderBy('category.name', 'ASC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return [data, total];
  }

  /**
   * Get category by ID
   */
  async findById(id: string): Promise<Category> {
    const category = await this.categoryRepository.findOne({
      where: { id },
      relations: ['parent', 'children'],
    });

    if (!category) {
      throw new NotFoundError('Category');
    }

    return category;
  }

  /**
   * Get category tree
   */
  async getTree(): Promise<Category[]> {
    const categories = await this.categoryRepository.find({
      relations: ['parent', 'children'],
    });

    // Build tree structure - get categories without parents as roots
    const rootCategories = categories.filter(cat => !cat.parent);

    return rootCategories;

    return rootCategories;
  }

  /**
   * Create a new category
   */
  async create(data: {
    name: string;
    slug: string;
    description?: string;
    imageUrl?: string;
    parentId?: string;
  }): Promise<Category> {
    // Check if slug already exists
    const existingCategory = await this.categoryRepository.findOne({
      where: { slug: data.slug },
    });

    if (existingCategory) {
      throw new ConflictError('Category with this slug already exists');
    }

    // If parentId is provided, verify parent exists
    if (data.parentId) {
      const parent = await this.categoryRepository.findOne({
        where: { id: data.parentId },
      });

      if (!parent) {
        throw new NotFoundError('Parent category');
      }
    }

    const category = this.categoryRepository.create(data);
    return this.categoryRepository.save(category);
  }

  /**
   * Update a category
   */
  async update(
    id: string,
    data: {
      name?: string;
      slug?: string;
      description?: string;
      imageUrl?: string;
      parentId?: string;
    },
  ): Promise<Category> {
    const category = await this.findById(id);

    // Check if new slug conflicts with existing category
    if (data.slug && data.slug !== category.slug) {
      const existingCategory = await this.categoryRepository.findOne({
        where: { slug: data.slug },
      });

      if (existingCategory) {
        throw new ConflictError('Category with this slug already exists');
      }
    }

    // If parentId is being changed, verify new parent exists
    if (data.parentId && data.parentId !== category.parent?.id) {
      // Prevent setting self as parent
      if (data.parentId === id) {
        throw new ConflictError('Cannot set category as its own parent');
      }

      const parent = await this.categoryRepository.findOne({
        where: { id: data.parentId },
      });

      if (!parent) {
        throw new NotFoundError('Parent category');
      }
    }

    Object.assign(category, data);
    return this.categoryRepository.save(category);
  }

  /**
   * Delete a category
   */
  async delete(id: string): Promise<void> {
    const category = await this.categoryRepository.findOne({
      where: { id },
      relations: ['children', 'products'],
    });

    if (!category) {
      throw new NotFoundError('Category');
    }

    // Check if category has children
    if (category.children && category.children.length > 0) {
      throw new ConflictError('Cannot delete category with child categories');
    }

    // Check if category has products
    if (category.products && category.products.length > 0) {
      throw new ConflictError('Cannot delete category with products');
    }

    await this.categoryRepository.remove(category);
  }
}
