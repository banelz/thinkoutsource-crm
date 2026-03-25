import express from 'express';
import bcrypt from 'bcryptjs';
import pool from '../db.js';
import { authenticateToken, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// GET /api/agents - list all agents (admin only)
router.get('/', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const [rows] = await pool.query(`
      SELECT 
        u.id, u.name, u.email, u.role, u.department, u.phone, u.is_active, u.created_at,
        (SELECT COUNT(*) FROM call_logs cl WHERE cl.agent_id = u.id AND DATE(cl.called_at) = CURDATE()) AS calls_today,
        (SELECT COUNT(*) FROM call_logs cl WHERE cl.agent_id = u.id AND MONTH(cl.called_at) = MONTH(CURDATE()) AND YEAR(cl.called_at) = YEAR(CURDATE())) AS calls_this_month,
        (SELECT COUNT(*) FROM leads l WHERE l.assigned_to = u.id) AS total_leads,
        (SELECT COUNT(*) FROM leads l WHERE l.assigned_to = u.id AND l.status = 'converted') AS conversions,
        (SELECT COALESCE(at.calls_target, 200) FROM agent_targets at WHERE at.agent_id = u.id AND at.month = DATE_FORMAT(CURDATE(), '%Y-%m') LIMIT 1) AS calls_target,
        (SELECT COALESCE(at.conversions_target, 20) FROM agent_targets at WHERE at.agent_id = u.id AND at.month = DATE_FORMAT(CURDATE(), '%Y-%m') LIMIT 1) AS conversions_target
      FROM users u
      WHERE u.role = 'agent'
      ORDER BY u.name
    `);
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// GET /api/agents/:id - single agent with stats
router.get('/:id', authenticateToken, async (req, res) => {
    // Agents can only view their own profile; admins can view any
    if (req.user.role === 'agent' && req.user.id !== parseInt(req.params.id)) {
        return res.status(403).json({ error: 'Access denied' });
    }

    try {
        const [rows] = await pool.query(
            `SELECT id, name, email, role, department, phone, is_active, created_at FROM users WHERE id = ?`,
            [req.params.id]
        );
        if (!rows[0]) return res.status(404).json({ error: 'Agent not found' });

        // Monthly call stats for last 6 months
        const [monthlyStats] = await pool.query(`
      SELECT 
        DATE_FORMAT(called_at, '%Y-%m') AS month,
        COUNT(*) AS total_calls,
        SUM(CASE WHEN outcome = 'converted' THEN 1 ELSE 0 END) AS conversions,
        AVG(duration_secs) AS avg_duration
      FROM call_logs
      WHERE agent_id = ?
        AND called_at >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
      GROUP BY month
      ORDER BY month ASC
    `, [req.params.id]);

        // Lead status breakdown
        const [leadStats] = await pool.query(`
      SELECT status, COUNT(*) AS count FROM leads WHERE assigned_to = ? GROUP BY status
    `, [req.params.id]);

        // Recent calls
        const [recentCalls] = await pool.query(`
      SELECT cl.*, l.name AS lead_name, l.company AS lead_company
      FROM call_logs cl
      JOIN leads l ON cl.lead_id = l.id
      WHERE cl.agent_id = ?
      ORDER BY cl.called_at DESC LIMIT 10
    `, [req.params.id]);

        // Target this month
        const [target] = await pool.query(`
      SELECT * FROM agent_targets WHERE agent_id = ? AND month = DATE_FORMAT(CURDATE(), '%Y-%m')
    `, [req.params.id]);

        res.json({
            agent: rows[0],
            monthlyStats,
            leadStats,
            recentCalls,
            target: target[0] || { calls_target: 200, conversions_target: 20 },
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// POST /api/agents - create/enroll agent (admin only)
router.post('/', authenticateToken, requireAdmin, async (req, res) => {
    const { name, email, password, department, phone } = req.body;
    if (!name || !email || !password) return res.status(400).json({ error: 'Name, email, password required' });

    try {
        const hash = await bcrypt.hash(password, 10);
        const [result] = await pool.query(
            'INSERT INTO users (name, email, password_hash, role, department, phone) VALUES (?, ?, ?, "agent", ?, ?)',
            [name, email, hash, department || 'General', phone || null]
        );
        res.status(201).json({ id: result.insertId, name, email, role: 'agent' });
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Email already exists' });
        res.status(500).json({ error: 'Server error' });
    }
});

// PUT /api/agents/:id - update agent
router.put('/:id', authenticateToken, requireAdmin, async (req, res) => {
    const { name, email, department, phone, calls_target, conversions_target } = req.body;
    try {
        await pool.query(
            'UPDATE users SET name=?, email=?, department=?, phone=? WHERE id=?',
            [name, email, department, phone, req.params.id]
        );

        if (calls_target || conversions_target) {
            const month = new Date().toISOString().slice(0, 7);
            await pool.query(`
        INSERT INTO agent_targets (agent_id, month, calls_target, conversions_target) VALUES (?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE calls_target=?, conversions_target=?
      `, [req.params.id, month, calls_target || 200, conversions_target || 20, calls_target || 200, conversions_target || 20]);
        }

        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});

// PATCH /api/agents/:id/active - toggle active status
router.patch('/:id/active', authenticateToken, requireAdmin, async (req, res) => {
    const { is_active } = req.body;
    try {
        await pool.query('UPDATE users SET is_active=? WHERE id=?', [is_active ? 1 : 0, req.params.id]);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});

export default router;
