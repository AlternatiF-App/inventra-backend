import { AppDataSource } from '../config/database';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Migration runner script
 * Usage: npm run migration:run
 */
async function runMigrations() {
  console.log('🔄 Starting migrations...');

  try {
    // Initialize database connection
    await AppDataSource.initialize();
    console.log('✅ Database connection established');

    // Run migrations
    const migrations = await AppDataSource.runMigrations();

    if (migrations.length === 0) {
      console.log('ℹ️ No new migrations to run');
    } else {
      console.log(`✅ Executed ${migrations.length} migration(s):`);
      migrations.forEach((m) => {
        console.log(`   - ${m.name}`);
      });
    }

    await AppDataSource.destroy();
    console.log('👋 Database connection closed');
  } catch (error) {
    console.error('❌ Error running migrations:', error);
    await AppDataSource.destroy();
    process.exit(1);
  }
}

/**
 * Migration revert script
 * Usage: npm run migration:revert
 */
async function revertMigration() {
  console.log('🔄 Reverting last migration...');

  try {
    await AppDataSource.initialize();
    console.log('✅ Database connection established');

    await AppDataSource.undoLastMigration();
    console.log('✅ Last migration reverted successfully');

    await AppDataSource.destroy();
    console.log('👋 Database connection closed');
  } catch (error) {
    console.error('❌ Error reverting migration:', error);
    await AppDataSource.destroy();
    process.exit(1);
  }
}

// Only run if this file is executed directly (not imported)
if (require.main === module) {
  // Get command from arguments
  const command = process.argv[2];

  if (command === 'revert') {
    revertMigration()
      .then(() => {
        console.log('✨ Revert completed successfully');
        process.exit(0);
      })
      .catch((error) => {
        console.error('❌ Revert failed:', error);
        process.exit(1);
      });
  } else {
    runMigrations()
      .then(() => {
        console.log('✨ Migrations completed successfully');
        process.exit(0);
      })
      .catch((error) => {
        console.error('❌ Migrations failed:', error);
        process.exit(1);
      });
  }
}

export { runMigrations, revertMigration };
