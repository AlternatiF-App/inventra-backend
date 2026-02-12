import { createApp } from './app';
import { AppDataSource } from './config/database';

const PORT = process.env.PORT || 8000;

async function startServer() {
  try {
    // Initialize database connection
    console.log('Connecting to database...');
    await AppDataSource.initialize();
    console.log('Database connection established');

    // Create and start Express app
    const app = createApp();

    app.listen(PORT, () => {
      console.log(`
╔═══════════════════════════════════════════════════════════════╗
║                                                               ║
║              Inventra API Server Started                      ║
║                                                               ║
║              Port: ${PORT}                                    ║
║              Environment: ${process.env.NODE_ENV || 'development'}                        ║
║              Documentation: http://localhost:${PORT}/api-docs        ║
║                                                               ║
╚═══════════════════════════════════════════════════════════════╝
      `);
    });
  } catch (error) {
    console.error('Error starting server:', error);
    process.exit(1);
  }
}

// Handle unhandled promise rejections
process.on('unhandledRejection', (error) => {
  console.error('Unhandled Promise Rejection:', error);
  process.exit(1);
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  process.exit(1);
});

// Start the server
startServer();
