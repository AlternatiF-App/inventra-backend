import { Entity, Column, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { BaseEntity } from './base.entity';
import { TransactionType, TransactionStatus } from '../types/enums';
import { Warehouse } from './Warehouse.entity';
import { Profile } from './Profile.entity';
import { TransactionLine } from './TransactionLine.entity';

@Entity('transactions')
export class Transaction extends BaseEntity {
  @Column({ name: 'transaction_number' })
  transactionNumber: string;

  @Column({
    type: 'enum',
    enum: TransactionType,
  })
  type: TransactionType;

  @Column({
    type: 'enum',
    enum: TransactionStatus,
    default: TransactionStatus.DRAFT,
  })
  status: TransactionStatus;

  @Column({ name: 'transaction_date', type: 'date' })
  transactionDate: string;

  @Column({ nullable: true })
  notes: string;

  @Column({ name: 'warehouse_id' })
  warehouseId: string;

  @Column({ name: 'created_by_id' })
  createdById: string;

  // Relations
  @ManyToOne(() => Warehouse, (warehouse) => warehouse.transactions, {
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'warehouse_id' })
  warehouse: Warehouse;

  @ManyToOne(() => Profile, (profile) => profile.transactions, {
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'created_by_id' })
  createdBy: Profile;

  @OneToMany(() => TransactionLine, (line) => line.transaction)
  lines: TransactionLine[];
}
