import express from 'express';
import pool from '../db.js';
import { authenticateToken, requireAdmin } from '../middleware/auth.js';
import multer from 'multer';
import * as xlsx from 'xlsx';
import fs from 'fs';

const upload = multer({ dest: 'server/uploads/' });
const router = express.Router();

// GET /api/leads - list (admin=all, agent=assigned)
router.get('/', authenticateToken, async (req, res) => {
    try {
        let query, params;
        const { status, priority, search } = req.query;

        let where = req.user.role === 'admin' ? '' : 'WHERE l.assigned_to = ?';
        params = req.user.role === 'admin' ? [] : [req.user.id];

        const conditions = [];
        if (req.user.role !== 'admin') conditions.push(`l.assigned_to = ${req.user.id}`);
        if (status) conditions.push(`l.status = '${pool.escape(status).slice(1, -1)}'`);
        if (priority) conditions.push(`l.priority = '${pool.escape(priority).slice(1, -1)}'`);
        if (search) {
            const s = pool.escape(`%${search}%`);
            conditions.push(`(l.name LIKE ${s} OR l.company LIKE ${s} OR l.email LIKE ${s})`);
        }

        const whereClause = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';

        const [rows] = await pool.query(`
      SELECT l.*, 
        u.name AS assigned_to_name,
        (SELECT COUNT(*) FROM call_logs cl WHERE cl.lead_id = l.id) AS call_count
      FROM leads l
      LEFT JOIN users u ON l.assigned_to = u.id
      ${whereClause}
      ORDER BY l.updated_at DESC
    `);
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// GET /api/leads/:id
router.get('/:id', authenticateToken, async (req, res) => {
    try {
        const [rows] = await pool.query(`
      SELECT l.*, u.name AS assigned_to_name, u2.name AS created_by_name
      FROM leads l
      LEFT JOIN users u ON l.assigned_to = u.id
      LEFT JOIN users u2 ON l.created_by = u2.id
      WHERE l.id = ?
    `, [req.params.id]);

        if (!rows[0]) return res.status(404).json({ error: 'Lead not found' });

        // Agents can only see their own leads
        if (req.user.role === 'agent' && rows[0].assigned_to !== req.user.id) {
            return res.status(403).json({ error: 'Access denied' });
        }

        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});

// POST /api/leads (admin only)
router.post('/', authenticateToken, requireAdmin, async (req, res) => {
    const { name, company, email, phone, location, campaign, status, priority, score, value, assigned_to } = req.body;
    if (!name) return res.status(400).json({ error: 'Name required' });

    try {
        const [result] = await pool.query(`
      INSERT INTO leads (name, company, email, phone, location, campaign, status, priority, score, value, assigned_to, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [name, company, email, phone, location, campaign, status || 'new', priority || 'medium', score || 50, value, assigned_to || null, req.user.id]);

        const [newLead] = await pool.query('SELECT * FROM leads WHERE id = ?', [result.insertId]);
        res.status(201).json(newLead[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// PUT /api/leads/:id
router.put('/:id', authenticateToken, async (req, res) => {
    const { name, company, email, phone, location, campaign, priority, score, value, assigned_to, payment_plan, next_debit_date } = req.body;
    try {
        const [existing] = await pool.query('SELECT * FROM leads WHERE id = ?', [req.params.id]);
        if (!existing[0]) return res.status(404).json({ error: 'Lead not found' });

        // Agents can only edit their assigned leads (limited fields)
        if (req.user.role === 'agent' && existing[0].assigned_to !== req.user.id) {
            return res.status(403).json({ error: 'Access denied' });
        }

        await pool.query(`
      UPDATE leads SET name=?, company=?, email=?, phone=?, location=?, campaign=?,
        priority=?, score=?, value=?, assigned_to=?, payment_plan=?, next_debit_date=?
      WHERE id = ?
    `, [name, company, email, phone, location, campaign, priority, score, value, assigned_to, payment_plan || null, next_debit_date || null, req.params.id]);

        const [updated] = await pool.query('SELECT * FROM leads WHERE id = ?', [req.params.id]);
        res.json(updated[0]);
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});

// PATCH /api/leads/:id/status (admin only)
router.patch('/:id/status', authenticateToken, requireAdmin, async (req, res) => {
    const { status } = req.body;
    if (!status) return res.status(400).json({ error: 'Status required' });

    try {
        await pool.query('UPDATE leads SET status = ? WHERE id = ?', [status, req.params.id]);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});

// DELETE /api/leads/:id (admin only)
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
    try {
        await pool.query('DELETE FROM leads WHERE id = ?', [req.params.id]);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});

// POST /api/leads/import/bulk - Bulk JSON import (Admin)
router.post('/import/bulk', authenticateToken, requireAdmin, async (req, res) => {
    const { leads } = req.body;
    if (!Array.isArray(leads)) return res.status(400).json({ error: 'Leads must be an array' });

    try {
        const values = leads.map(l => [
            l.name, l.company || '', l.email || '', l.phone || '', l.location || '',
            l.campaign_id || null, l.status || 'new', l.priority || 'medium',
            l.score || 50, l.value || null, req.user.id
        ]);

        await pool.query(
            'INSERT INTO leads (name, company, email, phone, location, campaign_id, status, priority, score, value, created_by) VALUES ?',
            [values]
        );
        res.json({ success: true, count: leads.length });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error during bulk import' });
    }
});

// POST /api/leads/import/excel - Excel file import (Admin)
router.post('/import/excel', authenticateToken, requireAdmin, upload.single('file'), async (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

    try {
        const workbook = xlsx.readFile(req.file.path);
        const sheetName = workbook.SheetNames[0];
        const rows = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);

        const values = rows.map(r => [
            r.Name || r.name,
            r.Company || r.company || '',
            r.Email || r.email || '',
            r.Phone || r.phone || '',
            r.Location || r.location || '',
            r.CampaignID || r.campaign_id || null,
            r.Status || r.status || 'new',
            r.Priority || r.priority || 'medium',
            parseInt(r.Score || r.score || 50),
            parseFloat(r.Value || r.value || 0),
            req.user.id
        ]);

        if (values.length > 0) {
            await pool.query(
                'INSERT INTO leads (name, company, email, phone, location, campaign_id, status, priority, score, value, created_by) VALUES ?',
                [values]
            );
        }

        // Cleanup temp file
        fs.unlinkSync(req.file.path);
        res.json({ success: true, count: values.length });
    } catch (err) {
        console.error(err);
        if (req.file) fs.unlinkSync(req.file.path);
        res.status(500).json({ error: 'Server error during excel import' });
    }
});

// POST /api/leads/:id/payment (log payment cycle)
router.post('/:id/payment', authenticateToken, async (req, res) => {
    try {
        await pool.query(`
            UPDATE leads 
            SET payments_made = payments_made + 1,
                next_debit_date = DATE_ADD(next_debit_date, INTERVAL 1 MONTH)
            WHERE id = ? AND payment_plan IS NOT NULL
        `, [req.params.id]);
        
        const [updated] = await pool.query('SELECT * FROM leads WHERE id = ?', [req.params.id]);
        res.json(updated[0] || { success: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error tracking payment' });
    }
});

export default router;
