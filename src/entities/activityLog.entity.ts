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

  @Column({ name: 'entity' })
  entity: string;

  @Column({ name: 'record_id', nullable: true })
  recordId: string;

  @Column({ name: 'old_values', type: 'jsonb', nullable: true })
  oldValues: Record<string, any>;

  @Column({ name: 'new_values', type: 'jsonb', nullable: true })
  newValues: Record<string, any>;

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
