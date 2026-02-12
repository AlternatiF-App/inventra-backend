import {
  Entity,
  Column,
  Tree,
  TreeParent,
  TreeChildren,
  OneToMany,
} from 'typeorm';
import { BaseEntity } from './base.entity';
import { Product } from './Product.entity';

@Entity('categories')
@Tree('closure-table')
export class Category extends BaseEntity {
  @Column()
  name: string;

  @Column({ unique: true })
  slug: string;

  @Column({ nullable: true })
  description: string;

  @Column({ name: 'image_url', nullable: true })
  imageUrl: string;

  // Self-referencing for hierarchical categories
  @TreeParent({ onDelete: 'SET NULL' })
  parent: Category | null;

  @TreeChildren()
  children: Category[];

  @OneToMany(() => Product, (product) => product.category)
  products: Product[];
}
