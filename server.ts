import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

import authRoutes from './server/routes/auth.js';
import projectsRoutes from './server/routes/projects.js';
import categoriesRoutes from './server/routes/categories.js';
import ordersRoutes from './server/routes/orders.js';
import paymentsRoutes from './server/routes/payments.js';
import developersRoutes from './server/routes/developers.js';
import usersRoutes from './server/routes/users.js';
import messagesRoutes from './server/routes/messages.js';
import notificationsRoutes from './server/routes/notifications.js';
import reviewsRoutes from './server/routes/reviews.js';
import adminRoutes from './server/routes/admin.js';
import settingsRoutes from './server/routes/settings.js';
import uploadRoutes from './server/routes/upload.js';
import { db } from './server/db.js';
import { securityHeaders, createRateLimiter } from './server/middleware/security.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.disable('x-powered-by');
app.use(securityHeaders);
const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3000;
const isProd = process.env.NODE_ENV === 'production';

// 1. CORS Configuration (Allows Netlify frontend, mobile, and dev clients)
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      return callback(null, true);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept']
  })
);

// 2. Body parsers & Rate limiting
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));

const authLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, max: 60, prefix: 'auth' });
const apiLimiter = createRateLimiter({ windowMs: 60 * 1000, max: 180, prefix: 'api' });
app.use('/api', apiLimiter);
app.use('/api/auth', authLimiter);

// 3. Static uploads folder
const uploadsDir = path.resolve(process.cwd(), 'public', 'uploads');
app.use('/uploads', express.static(uploadsDir));

// 4. Request Logging (Clean concise server logs)
app.use((req: Request, res: Response, next: NextFunction) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    if (req.path.startsWith('/api')) {
      console.log(`[API] ${req.method} ${req.path} -> ${res.statusCode} (${duration}ms)`);
    }
  });
  next();
});

// 5. Health Check Endpoint
app.get('/api/health', (req: Request, res: Response) => {
  const data = db.read();
  const supabase = db.getSupabase();
  res.json({
    status: 'ok',
    app: 'SiteHub Backend API',
    version: '2.5.0',
    timestamp: new Date().toISOString(),
    database: {
      mode: supabase ? 'supabase_cloud' : 'local_persistence_active',
      projects_count: data.projects.length,
      categories_count: data.categories.length,
      orders_count: data.orders.length,
      users_count: data.profiles.length
    },
    integrations: {
      click: 'ready',
      payme: 'ready',
      visa: 'ready',
      storage: 'ready'
    }
  });
});

// 6. Mount REST API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/developers', developersRoutes);
app.use('/api/projects', projectsRoutes);
app.use('/api/sites', projectsRoutes); // Netlify frontend compatibility alias
app.use('/api/categories', categoriesRoutes);
app.use('/api/orders', ordersRoutes);
app.use('/api/payments', paymentsRoutes);
app.use('/api/transactions', (await import('./server/routes/transactions.js')).default);
app.use('/api/messages', messagesRoutes);
app.use('/api/notifications', notificationsRoutes);
app.use('/api/reviews', reviewsRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/upload', uploadRoutes);

// 6.1 API 404 & Error Handlers
app.use('/api/*', (_req: Request, res: Response) => {
  res.status(404).json({ success: false, error: 'API endpoint topilmadi.' });
});

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('[API Error]', err);
  res.status(500).json({ success: false, error: err.message || 'Ichki server xatosi' });
});

// 7. Vite / Static serving
async function setupFrontend() {
  if (!isProd) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }
}

setupFrontend().then(() => {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`====================================================`);
    console.log(`🚀 SITE HUB BACKEND IS RUNNING`);
    console.log(`📡 URL: http://0.0.0.0:${PORT}`);
    console.log(`🌍 Health: http://0.0.0.0:${PORT}/api/health`);
    console.log(`⚡ Connected to SiteHub Netlify & React Studio Hub`);
    console.log(`====================================================`);
  });
});

export default app;
