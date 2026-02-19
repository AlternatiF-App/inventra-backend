import { DataSource } from 'typeorm';
import * as entities from '../entities';
import { Profile } from '../entities/Profile.entity';
import { hashPassword } from '../utils/password.util';
import { UserRole } from '../types/enums';

/**
 * Seed script to create/update the admin user with a hashed password
 * This script can be run via: npm run seed:admin
 *
 * Note: Run migrations first with: npm run migration:run
 */
async function seedAdmin() {
  console.log('🌱 Starting admin user seed...');

  // Get all entity classes (exclude base entities)
  const entityList = Object.values(entities).filter(
    (e) => typeof e === 'function' && e.name !== 'BaseEntity' && e.name !== 'BaseImmutableEntity'
  );

  // Create a separate data source for seeding (without migrations)
  const seedDataSource = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    database: process.env.DB_DATABASE || 'postgres',
    username: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || '',
    entities: entityList,
    synchronize: false,
    logging: false,
    ssl: process.env.DB_HOST?.includes('supabase.com')
      ? { rejectUnauthorized: false }
      : (process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false),
  });

  try {
    // Initialize database connection
    await seedDataSource.initialize();
    console.log('✅ Database connection established');

    const profileRepo = seedDataSource.getRepository(Profile);

    // Check if admin user exists
    let admin = await profileRepo.findOne({
      where: { email: 'admin@inventra.local' },
    });

    const hashedPassword = await hashPassword('admin123');
    console.log('🔐 Password hashed successfully');

    if (!admin) {
      // Create new admin user
      admin = profileRepo.create({
        email: 'admin@inventra.local',
        displayName: 'Admin',
        role: UserRole.ADMIN,
        isActive: true,
        authUserId: `local_${Date.now()}`,
        passwordHash: hashedPassword,
      });
      console.log('👤 Creating new admin user');
    } else {
      // Update existing admin user password
      admin.passwordHash = hashedPassword;
      console.log('🔄 Updating existing admin user password');
    }

    await profileRepo.save(admin);
    console.log('✅ Admin user seeded successfully');
    console.log('   Email: admin@inventra.local');
    console.log('   Password: admin123');

    await seedDataSource.destroy();
    console.log('👋 Database connection closed');
  } catch (error) {
    console.error('❌ Error seeding admin user:', error);
    await seedDataSource.destroy();
    process.exit(1);
  }
}

// Run the seed function
seedAdmin()
  .then(() => {
    console.log('✨ Seed completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  });
