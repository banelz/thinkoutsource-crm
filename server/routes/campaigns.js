import express from 'express';
import pool from '../db.js';
import { authenticateToken, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// GET /api/campaigns - List all campaigns
router.get('/', authenticateToken, async (req, res) => {
    try {
        const query = req.user.role === 'admin'
            ? 'SELECT * FROM campaigns ORDER BY created_at DESC'
            : `SELECT c.* FROM campaigns c 
               JOIN campaign_agents ca ON c.id = ca.campaign_id 
               WHERE ca.agent_id = ? AND c.status = 'active'
               ORDER BY c.created_at DESC`;

        const params = req.user.role === 'admin' ? [] : [req.user.id];
        const [rows] = await pool.query(query, params);
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// POST /api/campaigns - Create campaign (Admin)
router.post('/', authenticateToken, requireAdmin, async (req, res) => {
    const { name, description, status } = req.body;
    if (!name) return res.status(400).json({ error: 'Name is required' });

    try {
        const [result] = await pool.query(
            'INSERT INTO campaigns (name, description, status) VALUES (?, ?, ?)',
            [name, description || '', status || 'active']
        );
        res.status(201).json({ id: result.insertId, name, description, status: status || 'active' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// POST /api/campaigns/:id/agents - Assign agents to campaign (Admin)
router.post('/:id/agents', authenticateToken, requireAdmin, async (req, res) => {
    const campaignId = req.params.id;
    const { agentIds } = req.body; // Array of agent IDs

    if (!Array.isArray(agentIds)) return res.status(400).json({ error: 'agentIds must be an array' });

    try {
        // Clear existing assignments for this campaign if we want a fresh sync, 
        // or just insert new ones with ignore. 
        // Let's do a sync: delete then insert.
        await pool.query('DELETE FROM campaign_agents WHERE campaign_id = ?', [campaignId]);

        if (agentIds.length > 0) {
            const values = agentIds.map(agentId => [campaignId, agentId]);
            await pool.query('INSERT INTO campaign_agents (campaign_id, agent_id) VALUES ?', [values]);
        }

        res.json({ success: true, message: 'Agents assigned successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// GET /api/campaigns/:id/agents - Get agents assigned to campaign
router.get('/:id/agents', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const [rows] = await pool.query(
            `SELECT u.id, u.name, u.email, u.department 
             FROM users u 
             JOIN campaign_agents ca ON u.id = ca.agent_id 
             WHERE ca.campaign_id = ?`,
            [req.params.id]
        );
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

export default router;
