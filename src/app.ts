import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { AppDataSource } from './config/database';
import { errorMiddleware } from './middleware/error.middleware';
import routes from './routes';
import { swaggerSpec } from './config/swagger';
import swaggerUi from 'swagger-ui-express';

// Load environment variables
dotenv.config();

const createApp = (): Application => {
  const app = express();

  // Security middleware
  app.use(helmet());

  // CORS
  app.use(cors({
    origin: process.env.NODE_ENV === 'production'
      ? process.env.FRONTEND_URL || 'https://inventra.example.com'
      : ['http://localhost:3000', 'http://localhost:3001'],
    credentials: true,
  }));

  // Body parsing
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Logging
  if (process.env.NODE_ENV !== 'test') {
    app.use(morgan('combined'));
  }

  // API routes
  app.use('/api', routes);

  // Swagger spec JSON endpoint
  app.get('/api-docs.json', (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(swaggerSpec);
  });

  // Swagger documentation
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'Inventra API Documentation',
  }));

  // Root endpoint
  app.get('/', (req, res) => {
    res.json({
      name: 'Inventra API',
      version: '1.0.0',
      description: 'Inventory Management System REST API',
      documentation: '/api-docs',
      health: '/api/health',
    });
  });

  // 404 handler
  app.use((req, res) => {
    res.status(404).json({
      success: false,
      error: 'Route not found',
    });
  });

  // Error handler (must be last)
  app.use(errorMiddleware);

  return app;
};

export { createApp };
