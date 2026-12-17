import path from 'node:path';
import swaggerJsdoc from 'swagger-jsdoc';
import { env } from './env';

type Json = Record<string, unknown>;

const schemas: Record<string, Json> = {
  ErrorResponse: {
    type: 'object',
    required: ['success', 'message'],
    properties: {
      success: { type: 'boolean', example: false },
      message: { type: 'string', example: 'Resource not found.' },
      errors: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            field: { type: 'string', example: 'plantingDate' },
            message: { type: 'string', example: 'Use the YYYY-MM-DD date format' },
          },
        },
      },
    },
  },
  RegisterInput: {
    type: 'object',
    required: ['name', 'email', 'password'],
    properties: {
      name: { type: 'string', minLength: 2, maxLength: 80, example: 'Amina Wanjiru' },
      email: { type: 'string', format: 'email', example: 'amina@mavuno.app' },
      password: { type: 'string', minLength: 8, maxLength: 72, example: 'Mavuno2026!' },
    },
  },
  LoginInput: {
    type: 'object',
    required: ['email', 'password'],
    properties: {
      email: { type: 'string', format: 'email', example: 'amina@mavuno.app' },
      password: { type: 'string', example: 'Mavuno2026!' },
    },
  },
  User: {
    type: 'object',
    properties: {
      id: { type: 'string', format: 'uuid' },
      name: { type: 'string', example: 'Amina Wanjiru' },
      email: { type: 'string', format: 'email' },
      role: { type: 'string', enum: ['user', 'admin'] },
      createdAt: { type: 'string', format: 'date-time' },
      updatedAt: { type: 'string', format: 'date-time' },
    },
  },
  AuthData: {
    type: 'object',
    properties: {
      token: { type: 'string', description: 'JWT access token (7-day expiry)' },
      user: { $ref: '#/components/schemas/User' },
    },
  },
  Farm: {
    type: 'object',
    properties: {
      id: { type: 'string', format: 'uuid' },
      name: { type: 'string', example: 'Rift Valley Plot' },
      location: { type: 'string', nullable: true, example: 'Nakuru County' },
      sizeHectares: { type: 'number', nullable: true, example: 1.2 },
      soilType: { type: 'string', nullable: true, example: 'Loam' },
      climateZone: { type: 'string', nullable: true, example: 'Highland (1,800 m)' },
      notes: { type: 'string', nullable: true },
      activePlantings: { type: 'integer', example: 3 },
      createdAt: { type: 'string', format: 'date-time' },
      updatedAt: { type: 'string', format: 'date-time' },
    },
  },
  FarmInput: {
    type: 'object',
    required: ['name'],
    properties: {
      name: { type: 'string', minLength: 2, maxLength: 100, example: 'Rift Valley Plot' },
      location: { type: 'string', maxLength: 160, nullable: true, example: 'Nakuru County' },
      sizeHectares: { type: 'number', minimum: 0, nullable: true, example: 1.2 },
      soilType: { type: 'string', maxLength: 80, nullable: true, example: 'Loam' },
      climateZone: { type: 'string', maxLength: 80, nullable: true, example: 'Highland (1,800 m)' },
      notes: { type: 'string', maxLength: 2000, nullable: true },
    },
  },
  Crop: {
    type: 'object',
    properties: {
      id: { type: 'string', format: 'uuid' },
      name: { type: 'string', example: 'Tomato' },
      variety: { type: 'string', nullable: true, example: 'Money Maker' },
      category: { type: 'string', example: 'Vegetable' },
      season: { type: 'string', nullable: true, example: 'Dry season' },
      daysToMaturity: { type: 'integer', example: 75 },
      plantingMethod: { type: 'string', nullable: true, example: 'Transplant' },
      spacing: { type: 'string', nullable: true, example: '60 cm × 60 cm' },
      sunRequirement: { type: 'string', nullable: true, example: 'Full sun' },
      waterRequirement: { type: 'string', nullable: true, example: 'High' },
      description: { type: 'string', nullable: true },
      imageUrl: { type: 'string', nullable: true },
      createdAt: { type: 'string', format: 'date-time' },
      updatedAt: { type: 'string', format: 'date-time' },
    },
  },
  CropInput: {
    type: 'object',
    required: ['name', 'category', 'daysToMaturity'],
    properties: {
      name: { type: 'string', minLength: 2, maxLength: 100, example: 'Tomato' },
      variety: { type: 'string', maxLength: 100, nullable: true },
      category: { type: 'string', minLength: 2, maxLength: 60, example: 'Vegetable' },
      season: { type: 'string', maxLength: 60, nullable: true, example: 'Dry season' },
      daysToMaturity: { type: 'integer', minimum: 1, maximum: 3650, example: 75 },
      plantingMethod: { type: 'string', maxLength: 80, nullable: true, example: 'Transplant' },
      spacing: { type: 'string', maxLength: 80, nullable: true, example: '60 cm × 60 cm' },
      sunRequirement: { type: 'string', maxLength: 80, nullable: true, example: 'Full sun' },
      waterRequirement: { type: 'string', maxLength: 80, nullable: true, example: 'High' },
      description: { type: 'string', maxLength: 2000, nullable: true },
      imageUrl: { type: 'string', format: 'uri', nullable: true },
    },
  },
  Planting: {
    type: 'object',
    properties: {
      id: { type: 'string', format: 'uuid' },
      farmId: { type: 'string', format: 'uuid' },
      farmName: { type: 'string', example: 'Rift Valley Plot' },
      cropId: { type: 'string', format: 'uuid' },
      cropName: { type: 'string', example: 'Maize' },
      cropVariety: { type: 'string', nullable: true },
      cropCategory: { type: 'string', example: 'Cereal' },
      label: { type: 'string', nullable: true, example: 'Maize block A' },
      areaHectares: { type: 'number', nullable: true, example: 0.6 },
      plantingDate: { type: 'string', format: 'date', example: '2026-10-10' },
      expectedHarvestDate: { type: 'string', format: 'date', example: '2027-01-08' },
      quantity: { type: 'integer', nullable: true, example: 2400 },
      status: {
        type: 'string',
        enum: ['planned', 'planted', 'growing', 'harvested', 'failed'],
        example: 'growing',
      },
      notes: { type: 'string', nullable: true },
      daysToMaturity: { type: 'integer', example: 90 },
      daysRemaining: { type: 'integer', example: 45 },
      progress: { type: 'integer', minimum: 0, maximum: 100, example: 50 },
      createdAt: { type: 'string', format: 'date-time' },
      updatedAt: { type: 'string', format: 'date-time' },
    },
  },
  PlantingInput: {
    type: 'object',
    required: ['farmId', 'cropId', 'plantingDate'],
    properties: {
      farmId: { type: 'string', format: 'uuid' },
      cropId: { type: 'string', format: 'uuid' },
      label: { type: 'string', maxLength: 120, nullable: true, example: 'Maize block A' },
      areaHectares: { type: 'number', minimum: 0, nullable: true, example: 0.6 },
      plantingDate: { type: 'string', format: 'date', example: '2026-10-10' },
      expectedHarvestDate: {
        type: 'string',
        format: 'date',
        nullable: true,
        description: 'Auto-calculated from crop maturity when omitted.',
      },
      quantity: { type: 'integer', minimum: 0, nullable: true, example: 2400 },
      status: { type: 'string', enum: ['planned', 'planted', 'growing', 'harvested', 'failed'] },
      notes: { type: 'string', maxLength: 2000, nullable: true },
    },
  },
  Task: {
    type: 'object',
    properties: {
      id: { type: 'string', format: 'uuid' },
      plantingId: { type: 'string', format: 'uuid', nullable: true },
      plantingLabel: { type: 'string', nullable: true, example: 'Tomato tunnel rows' },
      cropName: { type: 'string', nullable: true, example: 'Tomato' },
      title: { type: 'string', example: 'Deep-water the tomato beds' },
      type: {
        type: 'string',
        enum: ['watering', 'fertilizing', 'weeding', 'pest_control', 'pruning', 'other'],
      },
      dueDate: { type: 'string', format: 'date' },
      priority: { type: 'string', enum: ['low', 'medium', 'high'] },
      status: { type: 'string', enum: ['pending', 'completed', 'skipped'] },
      notes: { type: 'string', nullable: true },
      completedAt: { type: 'string', format: 'date-time', nullable: true },
      isOverdue: { type: 'boolean', example: false },
      daysUntilDue: { type: 'integer', example: 2 },
      createdAt: { type: 'string', format: 'date-time' },
      updatedAt: { type: 'string', format: 'date-time' },
    },
  },
  TaskInput: {
    type: 'object',
    required: ['title', 'type', 'dueDate', 'priority'],
    properties: {
      plantingId: { type: 'string', format: 'uuid', nullable: true },
      title: { type: 'string', minLength: 2, maxLength: 160, example: 'Deep-water the tomato beds' },
      type: {
        type: 'string',
        enum: ['watering', 'fertilizing', 'weeding', 'pest_control', 'pruning', 'other'],
      },
      dueDate: { type: 'string', format: 'date' },
      priority: { type: 'string', enum: ['low', 'medium', 'high'] },
      status: { type: 'string', enum: ['pending', 'completed', 'skipped'] },
      notes: { type: 'string', maxLength: 2000, nullable: true },
    },
  },
  Harvest: {
    type: 'object',
    properties: {
      id: { type: 'string', format: 'uuid' },
      plantingId: { type: 'string', format: 'uuid' },
      cropName: { type: 'string', example: 'Tomato' },
      farmName: { type: 'string', example: 'Rift Valley Plot' },
      plantingLabel: { type: 'string', nullable: true },
      harvestDate: { type: 'string', format: 'date' },
      quantity: { type: 'number', example: 6.5 },
      unit: { type: 'string', example: 'kg' },
      quality: { type: 'string', enum: ['A', 'B', 'C'] },
      notes: { type: 'string', nullable: true },
      createdAt: { type: 'string', format: 'date-time' },
      updatedAt: { type: 'string', format: 'date-time' },
    },
  },
  HarvestInput: {
    type: 'object',
    required: ['plantingId', 'harvestDate', 'quantity', 'unit', 'quality'],
    properties: {
      plantingId: { type: 'string', format: 'uuid' },
      harvestDate: { type: 'string', format: 'date' },
      quantity: { type: 'number', exclusiveMinimum: 0, example: 6.5 },
      unit: { type: 'string', minLength: 1, maxLength: 20, example: 'kg' },
      quality: { type: 'string', enum: ['A', 'B', 'C'] },
      notes: { type: 'string', maxLength: 2000, nullable: true },
    },
  },
  CalendarEvent: {
    type: 'object',
    properties: {
      id: { type: 'string', example: 'task:8d0b…' },
      type: { type: 'string', enum: ['planting', 'harvest', 'task'] },
      date: { type: 'string', format: 'date' },
      title: { type: 'string', example: 'Harvest Tomato' },
      subtitle: { type: 'string', example: 'Rift Valley Plot · expected' },
      tone: { type: 'string', enum: ['leaf', 'harvest', 'sky', 'clay'] },
      meta: {
        type: 'object',
        properties: {
          plantingId: { type: 'string', format: 'uuid' },
          taskId: { type: 'string', format: 'uuid' },
          harvestId: { type: 'string', format: 'uuid' },
          status: { type: 'string' },
          priority: { type: 'string' },
          planned: { type: 'boolean' },
        },
      },
    },
  },
  CalendarData: {
    type: 'object',
    properties: {
      month: { type: 'string', example: '2026-11' },
      start: { type: 'string', format: 'date' },
      end: { type: 'string', format: 'date' },
      events: { type: 'array', items: { $ref: '#/components/schemas/CalendarEvent' } },
    },
  },
  DashboardSummary: {
    type: 'object',
    properties: {
      user: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          name: { type: 'string', example: 'Amina Wanjiru' },
          role: { type: 'string', enum: ['user', 'admin'] },
        },
      },
      stats: {
        type: 'object',
        properties: {
          activePlantings: { type: 'integer', example: 5 },
          farms: { type: 'integer', example: 2 },
          pendingTasks: { type: 'integer', example: 6 },
          overdueTasks: { type: 'integer', example: 2 },
          tasksDueThisWeek: { type: 'integer', example: 4 },
          upcomingHarvests: { type: 'integer', example: 3 },
          harvestsThisMonth: {
            type: 'object',
            properties: {
              month: { type: 'string', example: '2026-11' },
              quantity: { type: 'number', example: 10.3 },
              records: { type: 'integer', example: 2 },
            },
          },
          totalHarvestRecords: { type: 'integer', example: 10 },
        },
      },
      upcomingHarvests: {
        type: 'array',
        items: { $ref: '#/components/schemas/Planting' },
      },
      nextTasks: { type: 'array', items: { $ref: '#/components/schemas/Task' } },
      harvestTrend: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            month: { type: 'string', example: '2026-06' },
            label: { type: 'string', example: 'Jun' },
            quantity: { type: 'number', example: 42.5 },
            records: { type: 'integer', example: 3 },
          },
        },
      },
      cropMix: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            name: { type: 'string', example: 'Maize' },
            value: { type: 'integer', example: 2 },
          },
        },
      },
    },
  },
  HealthData: {
    type: 'object',
    properties: {
      status: { type: 'string', example: 'ok' },
      service: { type: 'string', example: 'mavuno-api' },
      version: { type: 'string', example: '1.0.0' },
      environment: { type: 'string', example: 'development' },
      database: { type: 'string', enum: ['up', 'down'] },
      uptimeSeconds: { type: 'integer' },
      timestamp: { type: 'string', format: 'date-time' },
    },
  },
};

const dataResponse = (ref: string): Json => ({
  type: 'object',
  required: ['success', 'data'],
  properties: {
    success: { type: 'boolean', example: true },
    data: { $ref: ref },
  },
});

const listResponse = (ref: string, extraMeta: Record<string, Json> = {}): Json => ({
  type: 'object',
  required: ['success', 'data'],
  properties: {
    success: { type: 'boolean', example: true },
    data: { type: 'array', items: { $ref: ref } },
    meta: {
      type: 'object',
      properties: { count: { type: 'integer', example: 3 }, ...extraMeta },
    },
  },
});

const addUpdateSchema = (name: string, baseName: string): void => {
  const base = schemas[baseName] as { properties?: Record<string, Json> };
  schemas[name] = {
    type: 'object',
    description: 'All fields are optional. Omitted fields keep their current values.',
    properties: base.properties ?? {},
  };
};

addUpdateSchema('FarmUpdateInput', 'FarmInput');
addUpdateSchema('CropUpdateInput', 'CropInput');
addUpdateSchema('PlantingUpdateInput', 'PlantingInput');
addUpdateSchema('TaskUpdateInput', 'TaskInput');
addUpdateSchema('HarvestUpdateInput', 'HarvestInput');

schemas.UserResponse = dataResponse('#/components/schemas/User');
schemas.AuthResponse = dataResponse('#/components/schemas/AuthData');
schemas.FarmResponse = dataResponse('#/components/schemas/Farm');
schemas.FarmListResponse = listResponse('#/components/schemas/Farm');
schemas.CropResponse = dataResponse('#/components/schemas/Crop');
schemas.CropListResponse = listResponse('#/components/schemas/Crop', {
  categories: { type: 'array', items: { type: 'string' }, example: ['Cereal', 'Vegetable'] },
  seasons: { type: 'array', items: { type: 'string' }, example: ['Long rains', 'Dry season'] },
});
schemas.PlantingResponse = dataResponse('#/components/schemas/Planting');
schemas.PlantingListResponse = listResponse('#/components/schemas/Planting');
schemas.TaskResponse = dataResponse('#/components/schemas/Task');
schemas.TaskListResponse = listResponse('#/components/schemas/Task');
schemas.HarvestResponse = dataResponse('#/components/schemas/Harvest');
schemas.HarvestListResponse = listResponse('#/components/schemas/Harvest');
schemas.CalendarResponse = {
  type: 'object',
  required: ['success', 'data'],
  properties: {
    success: { type: 'boolean', example: true },
    data: { $ref: '#/components/schemas/CalendarData' },
    meta: {
      type: 'object',
      properties: {
        count: { type: 'integer', example: 12 },
        counts: {
          type: 'object',
          properties: {
            planting: { type: 'integer' },
            harvest: { type: 'integer' },
            task: { type: 'integer' },
            total: { type: 'integer' },
          },
        },
      },
    },
  },
};
schemas.DashboardResponse = dataResponse('#/components/schemas/DashboardSummary');
schemas.HealthResponse = dataResponse('#/components/schemas/HealthData');

const errorContent = {
  'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } },
};

const definition = {
  openapi: '3.0.3',
  info: {
    title: 'Mavuno — Planting & Harvest Calendar API',
    version: '1.0.0',
    description: [
      'REST API for planning crops, tracking farm tasks and recording harvests.',
      '',
      '**Response envelope** — single resources return `{ success, data }`; collections add `meta.count`;',
      'errors return `{ success: false, message, errors? }` with `422` field validation errors.',
      '',
      '**Authentication** — call `POST /auth/login`, copy the returned `token`, then use the',
      '**Authorize** button with `Bearer <token>` (or send `Authorization: Bearer <token>`).',
      '',
      '**Demo accounts** — farmer `amina@mavuno.app` / `Mavuno2026!`; admin `admin@mavuno.app` / `Admin2026!`.',
    ].join('\n'),
    contact: { name: 'Mavuno API support' },
    license: { name: 'MIT' },
  },
  servers: [
    { url: '/api/v1', description: 'Current host' },
    { url: `http://localhost:${env.port}/api/v1`, description: 'Local development' },
  ],
  tags: [
    { name: 'System', description: 'Health and service metadata' },
    { name: 'Auth', description: 'Registration, login and profile' },
    { name: 'Farms', description: 'Plots and farms owned by the signed-in user' },
    { name: 'Crops', description: 'Crop knowledge base (admin writes)' },
    { name: 'Plantings', description: 'Crop cycles planned on a farm' },
    { name: 'Tasks', description: 'Farm work with due dates and priorities' },
    { name: 'Harvests', description: 'Recorded yields' },
    { name: 'Calendar', description: 'Merged monthly calendar events' },
    { name: 'Dashboard', description: 'Aggregated workspace overview' },
  ],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
    schemas,
    responses: {
      Unauthorized: { description: 'Missing, invalid or expired token', content: errorContent },
      Forbidden: { description: 'Authenticated but not allowed (admin only)', content: errorContent },
      NotFound: { description: 'Resource not found or not owned by caller', content: errorContent },
      Conflict: { description: 'State conflict (duplicate email, linked records)', content: errorContent },
      ValidationError: {
        description: 'Request validation failed',
        content: errorContent,
      },
      TooManyRequests: { description: 'Rate limit exceeded', content: errorContent },
    },
  },
  security: [{ bearerAuth: [] }],
};

// glob() expects forward slashes even on Windows.
const routeGlob = (extension: string): string =>
  path.join(__dirname, '..', 'routes', `*.${extension}`).replace(/\\/g, '/');

export const swaggerSpec = swaggerJsdoc({
  definition: definition as unknown as NonNullable<Parameters<typeof swaggerJsdoc>[0]>['definition'],
  apis: [routeGlob('ts'), routeGlob('js')],
});
