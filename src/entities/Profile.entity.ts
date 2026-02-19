import { Entity, Column, OneToMany } from 'typeorm';
import { BaseEntity } from './base.entity';
import { UserRole } from '../types/enums';
import { Transaction } from './Transaction.entity';
import { Warehouse } from './Warehouse.entity';
import { ActivityLog } from './activityLog.entity';
import { RefreshToken } from './RefreshToken.entity';

@Entity('profiles')
export class Profile extends BaseEntity {
  @Column({ name: 'auth_user_id', nullable: true })
  authUserId: string;

  @Column({ name: 'display_name' })
  displayName: string;

  @Column({ unique: true })
  email: string;

  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.WAREHOUSE_STAFF,
  })
  role: UserRole;

  @Column({ name: 'phone_number', nullable: true })
  phoneNumber: string;

  @Column({ name: 'avatar_url', nullable: true })
  avatarUrl: string;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @Column({ name: 'password_hash', nullable: true })
  passwordHash: string;

  // Relations
  @OneToMany(() => Transaction, (transaction) => transaction.createdBy)
  transactions: Transaction[];

  @OneToMany(() => Warehouse, (warehouse) => warehouse.manager)
  managedWarehouses: Warehouse[];

  @OneToMany(() => ActivityLog, (log) => log.user)
  activityLogs: ActivityLog[];

  @OneToMany(() => RefreshToken, (token) => token.user)
  refreshTokens: RefreshToken[];
}
