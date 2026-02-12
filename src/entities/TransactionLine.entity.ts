import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from './base.entity';
import { Transaction } from './Transaction.entity';
import { Product } from './Product.entity';

@Entity('transaction_lines')
export class TransactionLine extends BaseEntity {
  @Column({ name: 'transaction_id' })
  transactionId: string;

  @Column({ name: 'product_id' })
  productId: string;

  @Column({ name: 'line_number' })
  lineNumber: number;

  @Column()
  quantity: number;

  @Column({ name: 'unit_cost', type: 'decimal', precision: 10, scale: 2 })
  unitCost: number;

  @Column({
    name: 'total_cost',
    type: 'decimal',
    precision: 12,
    scale: 2,
  })
  totalCost: number;

  @Column({ nullable: true })
  notes: string;

  // Relations
  @ManyToOne(() => Transaction, (transaction) => transaction.lines, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'transaction_id' })
  transaction: Transaction;

  @ManyToOne(() => Product, (product) => product.transactionLines, {
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'product_id' })
  product: Product;
}
