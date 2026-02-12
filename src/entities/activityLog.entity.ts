import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseImmutableEntity } from './baseImmutable.entity';
import { ActivityAction } from '../types/enums';
import { Profile } from './Profile.entity';

@Entity('activity_logs')
export class ActivityLog extends BaseImmutableEntity {
  @Column({ name: 'user_id' })
  userId: string;

  @Column({
    type: 'enum',
    enum: ActivityAction,
  })
  action: ActivityAction;

  @Column({ name: 'entity_type' })
  entityType: string;

  @Column({ name: 'entity_id' })
  entityId: string;

  @Column({ type: 'jsonb', nullable: true })
  changes: Record<string, any>;

  @Column({ name: 'ip_address', nullable: true })
  ipAddress: string;

  @Column({ name: 'user_agent', nullable: true })
  userAgent: string;

  // Relations
  @ManyToOne(() => Profile, (profile) => profile.activityLogs, {
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'user_id' })
  user: Profile;
}
