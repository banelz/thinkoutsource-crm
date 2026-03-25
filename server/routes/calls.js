import express from 'express';
import pool from '../db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// GET /api/calls - call logs
router.get('/', authenticateToken, async (req, res) => {
    try {
        const agentFilter = req.user.role === 'agent' ? 'AND cl.agent_id = ?' : '';
        const params = req.user.role === 'agent' ? [req.user.id] : [];

        const [rows] = await pool.query(`
      SELECT cl.*, l.name AS lead_name, l.company AS lead_company, u.name AS agent_name
      FROM call_logs cl
      JOIN leads l ON cl.lead_id = l.id
      JOIN users u ON cl.agent_id = u.id
      WHERE 1=1 ${agentFilter}
      ORDER BY cl.called_at DESC
      LIMIT 100
    `, params);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});

// GET /api/calls/lead/:leadId - calls for a specific lead
router.get('/lead/:leadId', authenticateToken, async (req, res) => {
    try {
        const [rows] = await pool.query(`
      SELECT cl.*, u.name AS agent_name
      FROM call_logs cl
      JOIN users u ON cl.agent_id = u.id
      WHERE cl.lead_id = ?
      ORDER BY cl.called_at DESC
    `, [req.params.leadId]);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});

// POST /api/calls - log a call
router.post('/', authenticateToken, async (req, res) => {
    const { lead_id, duration_secs, outcome, notes } = req.body;
    if (!lead_id) return res.status(400).json({ error: 'lead_id required' });

    try {
        const [result] = await pool.query(`
      INSERT INTO call_logs (lead_id, agent_id, duration_secs, outcome, notes)
      VALUES (?, ?, ?, ?, ?)
    `, [lead_id, req.user.id, duration_secs || 0, outcome || 'answered', notes || null]);
        res.status(201).json({ id: result.insertId, success: true });
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});

export default router;
