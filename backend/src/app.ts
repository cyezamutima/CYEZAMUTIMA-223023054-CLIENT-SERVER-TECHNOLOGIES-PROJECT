import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import swaggerUi from 'swagger-ui-express';
import { env } from './config/env';
import { swaggerSpec } from './config/swagger';
import { errorHandler } from './middlewares/error.middleware';
import { notFoundHandler } from './middlewares/notFound.middleware';
import { apiLimiter } from './middlewares/rateLimit.middleware';
import { apiRouter } from './routes';

export const createApp = () => {
  const app = express();

  app.disable('x-powered-by');
  // Swagger UI needs inline scripts/styles, so the CSP is relaxed for this local API.
  app.use(helmet({ contentSecurityPolicy: false }));

  app.use(
    cors({
      credentials: true,
      origin: (origin, callback) => {
        if (!origin || env.nodeEnv !== 'production' || env.corsOrigins.includes(origin)) {
          callback(null, true);
        } else {
          callback(null, false);
        }
      },
    }),
  );

  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));

  if (!env.isProduction) {
    app.use(morgan('dev'));
  }

  app.get('/', (_req, res) => {
    res.json({
      success: true,
      data: {
        service: 'Mavuno — Planting & Harvest Calendar API',
        version: '1.0.0',
        api: env.apiPrefix,
        documentation: '/api-docs',
        openapi: '/api-docs.json',
        health: `${env.apiPrefix}/health`,
      },
    });
  });

  app.use(
    '/api-docs',
    swaggerUi.serve,
    swaggerUi.setup(swaggerSpec, {
      customSiteTitle: 'Mavuno API Documentation',
      customCss: `
        .swagger-ui .topbar { background-color: #1f4d36; }
        .swagger-ui .topbar .download-url-wrapper { display: none; }
        .swagger-ui .info h1 { color: #1c2a22; }
        .swagger-ui .btn.authorize { background-color: #3e7c4f; border-color: #3e7c4f; }
      `,
      swaggerOptions: { persistAuthorization: true },
    }),
  );
  app.get('/api-docs.json', (_req, res) => res.json(swaggerSpec));

  app.use(env.apiPrefix, apiLimiter, apiRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};
