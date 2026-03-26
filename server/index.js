import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors({ origin: ['http://localhost:3000', 'http://localhost:5173'], credentials: true }));
app.use(express.json());

// Routes
import authRoutes from './routes/auth.js';
import leadRoutes from './routes/leads.js';
import agentRoutes from './routes/agents.js';
import noteRoutes from './routes/notes.js';
import callRoutes from './routes/calls.js';
import analyticsRoutes from './routes/analytics.js';
import webhookRoutes from './routes/webhooks.js';
import campaignRoutes from './routes/campaigns.js';
import integrationRoutes from './routes/integrations.js';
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
app.use('/api/campaigns', campaignRoutes);
app.use('/api/leads', noteRoutes); // nested: /api/leads/:id/notes
app.use('/api/calls', callRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/webhooks', webhookRoutes);
app.use('/api/integrations', integrationRoutes);

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

app.listen(PORT, () => {
    console.log(`🚀 ThinkOutsource API running on http://localhost:${PORT}`);
});

// Global Error Handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Internal Server Error', message: err.message });
});
