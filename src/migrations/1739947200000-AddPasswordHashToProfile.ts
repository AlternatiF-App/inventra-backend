import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddPasswordHashToProfile1739947200000 implements MigrationInterface {
  name = 'AddPasswordHashToProfile1739947200000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Check if column already exists (for idempotency)
    const columnExists = await queryRunner.hasColumn('profiles', 'password_hash');

    if (!columnExists) {
      await queryRunner.query(`
        ALTER TABLE profiles
        ADD COLUMN password_hash VARCHAR(255);
      `);
      console.log('Added password_hash column to profiles table');
    } else {
      console.log('password_hash column already exists in profiles table');
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE profiles
      DROP COLUMN IF EXISTS password_hash;
    `);
    console.log('Dropped password_hash column from profiles table');
  }
}
