import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import { corsMiddleware } from './middleware/cors.js';
import pool from './db.js';

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors({ origin: ['http://localhost:3000', 'http://localhost:5173'], credentials: true }));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Routes
import authRoutes from './routes/auth.js';
import leadRoutes from './routes/leads.js';
import agentRoutes from './routes/agents.js';
import noteRoutes from './routes/notes.js';
import callRoutes from './routes/calls.js';
import analyticsRoutes from './routes/analytics.js';
import webhookRoutes from './routes/webhooks.js';
import integrationRoutes from './routes/integrations.js';
import userRoutes from './routes/users.js';
import session from 'express-session';
import passport from './config/passport.js';

app.use(session({
    secret: process.env.SESSION_SECRET || 'thinkoutsource-secret',
    resave: false,
    saveUninitialized: false
}));
app.use(passport.initialize());
app.use(passport.session());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/leads', leadRoutes);
app.use('/api/agents', agentRoutes);
app.use('/api/leads', noteRoutes); // nested: /api/leads/:id/notes
app.use('/api/calls', callRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/webhooks', webhookRoutes);
app.use('/api/integrations', integrationRoutes);
app.use('/api/users', userRoutes);

// Health check
app.get('/api/health', async (req, res) => {
    try {
        await pool.query('SELECT 1');
        res.json({
            status: 'ok',
            database: 'connected',
            timestamp: new Date().toISOString(),
            uptime: process.uptime()
        });
    } catch (err) {
        res.status(503).json({
            status: 'error',
            database: 'disconnected',
            message: err.message,
            timestamp: new Date().toISOString()
        });
    }
});

// Navigateable Health Page
app.get('/health', async (req, res) => {
    let dbStatus = '🟢 Connected';
    let dbColor = '#10b981';
    let errorMsg = '';

    try {
        await pool.query('SELECT 1');
    } catch (err) {
        dbStatus = '🔴 Disconnected';
        dbColor = '#ef4444';
        errorMsg = `<p style="color: #ef4444;"><strong>Error:</strong> ${err.message}</p>`;
    }

    const html = `
    <!DOCTYPE html>
    <html>
    <head>
        <title>API Health Check</title>
        <style>
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; line-height: 1.5; color: #1f2937; max-width: 600px; margin: 40px auto; padding: 20px; background: #f9fafb; }
            .card { background: white; padding: 24px; border-radius: 12px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); border: 1px solid #e5e7eb; }
            h1 { margin-top: 0; font-size: 1.5rem; color: #111827; }
            .status { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; padding: 12px; background: #f3f4f6; border-radius: 8px; }
            .label { font-weight: 600; }
            .badge { padding: 4px 8px; border-radius: 9999px; font-size: 0.875rem; color: white; }
        </style>
    </head>
    <body>
        <div class="card">
            <h1>Think Outsource CRM Health</h1>
            <div class="status">
                <span class="label">Server Status</span>
                <span class="badge" style="background: #10b981;">Running</span>
            </div>
            <div class="status">
                <span class="label">Database</span>
                <span class="badge" style="background: ${dbColor};">${dbStatus}</span>
            </div>
            ${errorMsg}
            <hr style="border: 0; border-top: 1px solid #e5e7eb; margin: 20px 0;">
            <p style="font-size: 0.875rem; color: #6b7280;">
                <strong>Uptime:</strong> ${Math.floor(process.uptime())}s<br>
                <strong>Timestamp:</strong> ${new Date().toISOString()}<br>
                <strong>Environment:</strong> ${process.env.NODE_ENV || 'development'}
            </p>
        </div>
    </body>
    </html>
    `;
    res.send(html);
});

// Health Check Endpoint
app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'Think Outsource API is online',
        time: new Date().toISOString()
    });
});

const server = app.listen(PORT, () => {
    console.log(`🚀 ThinkOutsource API running on port ${server.address().port}`);
}).on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        console.warn(`[Passenger Notice] Port ${PORT} is already in use. This usually means Passenger is already running your app.`);
    } else {
        console.error('[Server Error]', err);
    }
});

// Global Error Handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Internal Server Error', message: err.message });
});
