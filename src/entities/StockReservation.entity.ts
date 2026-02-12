import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from './base.entity';
import { ReservationStatus } from '../types/enums';
import { Product } from './Product.entity';
import { Warehouse } from './Warehouse.entity';

@Entity('stock_reservations')
export class StockReservation extends BaseEntity {
  @Column({ name: 'product_id' })
  productId: string;

  @Column({ name: 'warehouse_id' })
  warehouseId: string;

  @Column()
  quantity: number;

  @Column({
    type: 'enum',
    enum: ReservationStatus,
    default: ReservationStatus.ACTIVE,
  })
  status: ReservationStatus;

  @Column({ name: 'reference_type' })
  referenceType: string;

  @Column({ name: 'reference_id' })
  referenceId: string;

  @Column({ name: 'expires_at', nullable: true })
  expiresAt: Date;

  @Column({ name: 'consumed_at', nullable: true })
  consumedAt: Date;

  @Column({ name: 'released_at', nullable: true })
  releasedAt: Date;

  // Relations
  @ManyToOne(() => Product, (product) => product.reservations, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @ManyToOne(() => Warehouse, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'warehouse_id' })
  warehouse: Warehouse;
}
