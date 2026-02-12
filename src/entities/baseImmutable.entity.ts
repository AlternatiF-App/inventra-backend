import {
  PrimaryGeneratedColumn,
  CreateDateColumn,
} from 'typeorm';

/**
 * Base entity for immutable entities (logs, audit trails)
 * Only has id and createdAt, no updatedAt
 */
export abstract class BaseImmutableEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
