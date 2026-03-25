import express from 'express';
import pool from '../db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// GET /api/leads/:id/notes
router.get('/:id/notes', authenticateToken, async (req, res) => {
    try {
        const [rows] = await pool.query(`
      SELECT n.*, u.name AS author_name
      FROM notes n
      JOIN users u ON n.author_id = u.id
      WHERE n.lead_id = ?
      ORDER BY n.created_at ASC
    `, [req.params.id]);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});

// POST /api/leads/:id/notes
router.post('/:id/notes', authenticateToken, async (req, res) => {
    const { content } = req.body;
    if (!content?.trim()) return res.status(400).json({ error: 'Content required' });

    try {
        const [result] = await pool.query(
            'INSERT INTO notes (lead_id, author_id, content) VALUES (?, ?, ?)',
            [req.params.id, req.user.id, content]
        );
        const [newNote] = await pool.query(`
      SELECT n.*, u.name AS author_name FROM notes n
      JOIN users u ON n.author_id = u.id WHERE n.id = ?
    `, [result.insertId]);
        res.status(201).json(newNote[0]);
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});

export default router;
