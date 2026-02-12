import { Repository } from 'typeorm';
import { AppDataSource } from '../config/database';
import { ActivityLog } from '../entities/activityLog.entity';
import { ActivityAction } from '../types/enums';

export class ActivityService {
  private activityLogRepository: Repository<ActivityLog>;

  constructor() {
    this.activityLogRepository = AppDataSource.getRepository(ActivityLog);
  }

  /**
   * Get all activity logs with optional filtering
   */
  async findAll(filters: {
    userId?: string;
    action?: ActivityAction;
    entityType?: string;
    entityId?: string;
    limit?: number;
  }): Promise<ActivityLog[]> {
    const queryBuilder = this.activityLogRepository.createQueryBuilder('log');

    queryBuilder.leftJoinAndSelect('log.user', 'user');

    if (filters.userId) {
      queryBuilder.andWhere('log.userId = :userId', { userId: filters.userId });
    }

    if (filters.action) {
      queryBuilder.andWhere('log.action = :action', { action: filters.action });
    }

    if (filters.entityType) {
      queryBuilder.andWhere('log.entityType = :entityType', {
        entityType: filters.entityType,
      });
    }

    if (filters.entityId) {
      queryBuilder.andWhere('log.entityId = :entityId', { entityId: filters.entityId });
    }

    return queryBuilder
      .orderBy('log.createdAt', 'DESC')
      .take(filters.limit || 100)
      .getMany();
  }

  /**
   * Get activity log by ID
   */
  async findById(id: string): Promise<ActivityLog> {
    const log = await this.activityLogRepository.findOne({
      where: { id },
      relations: ['user'],
    });

    if (!log) {
      throw new Error('Activity log not found');
    }

    return log;
  }

  /**
   * Create activity log
   */
  async create(data: {
    userId: string;
    action: ActivityAction;
    entityType: string;
    entityId: string;
    changes?: Record<string, any>;
    ipAddress?: string;
    userAgent?: string;
  }): Promise<ActivityLog> {
    const log = this.activityLogRepository.create(data);
    return this.activityLogRepository.save(log);
  }

  /**
   * Get recent activities for dashboard
   */
  async getRecentActivities(limit: number = 20): Promise<ActivityLog[]> {
    return this.activityLogRepository.find({
      relations: ['user'],
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }
}
