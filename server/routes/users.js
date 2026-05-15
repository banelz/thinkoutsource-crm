import express from 'express';
import bcrypt from 'bcryptjs';
import pool from '../db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// PUT /api/users/profile - Update user profile
router.put('/profile', authenticateToken, async (req, res) => {
    const { name, email, phone, department } = req.body;
    const userId = req.user.id;

    if (!name || !email) {
        return res.status(400).json({ error: 'Name and email are required' });
    }

    try {
        // Check if email is already taken by another user
        const [existing] = await pool.query('SELECT id FROM users WHERE email = ? AND id != ?', [email, userId]);
        if (existing.length > 0) {
            return res.status(400).json({ error: 'Email already in use' });
        }

        await pool.query(
            'UPDATE users SET name = ?, email = ?, phone = ?, department = ? WHERE id = ?',
            [name, email, phone || '', department || 'General', userId]
        );

        res.json({ message: 'Profile updated successfully' });
    } catch (err) {
        console.error('Profile Update Error:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

// PUT /api/users/password - Change password
router.put('/password', authenticateToken, async (req, res) => {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user.id;

    if (!currentPassword || !newPassword) {
        return res.status(400).json({ error: 'Current and new password required' });
    }

    try {
        const [rows] = await pool.query('SELECT password_hash FROM users WHERE id = ?', [userId]);
        const user = rows[0];

        const valid = await bcrypt.compare(currentPassword, user.password_hash);
        if (!valid) {
            return res.status(401).json({ error: 'Incorrect current password' });
        }

        const hashedNewPassword = await bcrypt.hash(newPassword, 10);
        await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [hashedNewPassword, userId]);

        res.json({ message: 'Password updated successfully' });
    } catch (err) {
        console.error('Password Update Error:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

// POST /api/users/admin-request - Submit admin request
router.post('/admin-request', authenticateToken, async (req, res) => {
    const { reason } = req.body;
    const userId = req.user.id;

    if (req.user.role === 'admin') {
        return res.status(400).json({ error: 'You are already an administrator' });
    }

    try {
        // Check if there's already a pending request
        const [existing] = await pool.query(
            'SELECT id FROM admin_requests WHERE user_id = ? AND status = "pending"',
            [userId]
        );
        if (existing.length > 0) {
            return res.status(400).json({ error: 'You already have a pending request' });
        }

        await pool.query(
            'INSERT INTO admin_requests (user_id, reason) VALUES (?, ?)',
            [userId, reason || 'No reason provided']
        );

        res.status(201).json({ message: 'Admin request submitted successfully' });
    } catch (err) {
        console.error('Admin Request Error:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

// GET /api/users/admin-request/status - Get current user's request status
router.get('/admin-request/status', authenticateToken, async (req, res) => {
    const userId = req.user.id;
    try {
        const [rows] = await pool.query(
            'SELECT * FROM admin_requests WHERE user_id = ? ORDER BY created_at DESC LIMIT 1',
            [userId]
        );
        res.json(rows[0] || null);
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});

// GET /api/users/admin-requests - List all requests (Admin only)
router.get('/admin-requests', authenticateToken, async (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Forbidden' });
    }

    try {
        const [rows] = await pool.query(`
            SELECT ar.*, u.name, u.email 
            FROM admin_requests ar 
            JOIN users u ON ar.user_id = u.id 
            WHERE ar.status = 'pending'
            ORDER BY ar.created_at ASC
        `);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});

// PUT /api/users/admin-requests/:id - Approve/Reject request (Admin only)
router.put('/admin-requests/:id', authenticateToken, async (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Forbidden' });
    }

    const { id } = req.params;
    const { status, admin_notes } = req.body;

    if (!['approved', 'rejected'].includes(status)) {
        return res.status(400).json({ error: 'Invalid status' });
    }

    try {
        // Get the user ID first
        const [requests] = await pool.query('SELECT user_id FROM admin_requests WHERE id = ?', [id]);
        if (requests.length === 0) return res.status(404).json({ error: 'Request not found' });
        
        const targetUserId = requests[0].user_id;

        await pool.query(
            'UPDATE admin_requests SET status = ?, admin_notes = ? WHERE id = ?',
            [status, admin_notes || '', id]
        );

        if (status === 'approved') {
            await pool.query('UPDATE users SET role = "admin" WHERE id = ?', [targetUserId]);
        }

        res.json({ message: `Request ${status} successfully` });
    } catch (err) {
        console.error('Process Admin Request Error:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

export default router;
