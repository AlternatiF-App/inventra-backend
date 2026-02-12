import { Entity, Column, ManyToOne, JoinColumn, Unique } from 'typeorm';
import { BaseEntity } from './base.entity';
import { Product } from './Product.entity';
import { Warehouse } from './Warehouse.entity';

@Entity('product_stocks')
@Unique(['productId', 'warehouseId'])
export class ProductStock extends BaseEntity {
  @Column({ name: 'product_id' })
  productId: string;

  @Column({ name: 'warehouse_id' })
  warehouseId: string;

  @Column({ name: 'quantity_on_hand', default: 0 })
  quantityOnHand: number;

  @Column({ name: 'quantity_reserved', default: 0 })
  quantityReserved: number;

  @Column({ name: 'quantity_available', default: 0 })
  quantityAvailable: number;

  @Column({ name: 'reorder_level', default: 10 })
  reorderLevel: number;

  @Column({ name: 'reorder_quantity', default: 50 })
  reorderQuantity: number;

  @Column({ name: 'last_stock_update', nullable: true })
  lastStockUpdate: Date;

  // Relations
  @ManyToOne(() => Product, (product) => product.stocks, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @ManyToOne(() => Warehouse, (warehouse) => warehouse.stocks, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'warehouse_id' })
  warehouse: Warehouse;
}
