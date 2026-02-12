import { Entity, Column, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { BaseEntity } from './base.entity';
import { Profile } from './Profile.entity';
import { ProductStock } from './ProductStock.entity';
import { Transaction } from './Transaction.entity';

@Entity('warehouses')
export class Warehouse extends BaseEntity {
  @Column()
  name: string;

  @Column()
  code: string;

  @Column({ nullable: true })
  address: string;

  @Column({ nullable: true })
  city: string;

  @Column({ nullable: true })
  state: string;

  @Column({ name: 'postal_code', nullable: true })
  postalCode: string;

  @Column({ name: 'country', default: 'USA' })
  country: string;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  // Relations
  @Column({ name: 'manager_id', nullable: true })
  managerId: string;

  @ManyToOne(() => Profile, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'manager_id' })
  manager: Profile;

  @OneToMany(() => ProductStock, (stock) => stock.warehouse)
  stocks: ProductStock[];

  @OneToMany(() => Transaction, (transaction) => transaction.warehouse)
  transactions: Transaction[];
}
