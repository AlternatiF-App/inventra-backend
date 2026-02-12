import { Entity, Column, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { BaseEntity } from './base.entity';
import { ProductStatus } from '../types/enums';
import { Category } from './Category.entity';
import { ProductStock } from './ProductStock.entity';
import { TransactionLine } from './TransactionLine.entity';
import { StockReservation } from './StockReservation.entity';

@Entity('products')
export class Product extends BaseEntity {
  @Column()
  name: string;

  @Column({ unique: true })
  sku: string;

  @Column({ nullable: true })
  barcode: string;

  @Column({ nullable: true })
  description: string;

  @Column({ name: 'unit_price', type: 'decimal', precision: 10, scale: 2 })
  unitPrice: number;

  @Column({
    type: 'enum',
    enum: ProductStatus,
    default: ProductStatus.ACTIVE,
  })
  status: ProductStatus;

  @Column({ name: 'image_url', nullable: true })
  imageUrl: string;

  @Column({ name: 'low_stock_threshold', default: 10 })
  lowStockThreshold: number;

  // Relations
  @Column({ name: 'category_id' })
  categoryId: string;

  @ManyToOne(() => Category, (category) => category.products, {
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'category_id' })
  category: Category;

  @OneToMany(() => ProductStock, (stock) => stock.product)
  stocks: ProductStock[];

  @OneToMany(() => TransactionLine, (line) => line.product)
  transactionLines: TransactionLine[];

  @OneToMany(() => StockReservation, (reservation) => reservation.product)
  reservations: StockReservation[];
}
