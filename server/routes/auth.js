import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import passport from 'passport';
import pool from '../db.js';
import { JWT_SECRET, authenticateToken } from '../middleware/auth.js';
import { assignDailyLeads } from '../utils/leadAssignment.js';

const router = express.Router();

// POST /api/auth/login
router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password required' });
    }

    try {
        const [rows] = await pool.query(
            'SELECT * FROM users WHERE email = ? AND is_active = 1',
            [email]
        );
        const user = rows[0];
        if (!user) return res.status(401).json({ error: 'Invalid credentials' });

        const valid = await bcrypt.compare(password, user.password_hash);
        if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

        const token = jwt.sign(
            { id: user.id, role: user.role, name: user.name, email: user.email },
            JWT_SECRET,
            { expiresIn: '8h' }
        );

        res.json({
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                department: user.department,
                phone: user.phone,
            },
        });
    } catch (err) {
        console.error('Login Error:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

// POST /api/auth/register
router.post('/register', async (req, res) => {
    const { name, email, password, role, department, phone } = req.body;
    if (!name || !email || !password) {
        return res.status(400).json({ error: 'Name, email and password required' });
    }

    try {
        // Check if exists
        const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
        if (existing.length > 0) {
            return res.status(400).json({ error: 'Email already registered' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const userRole = 'agent'; // All new signups default to agent
        
        const [result] = await pool.query(
            'INSERT INTO users (name, email, password_hash, role, department, phone) VALUES (?, ?, ?, ?, ?, ?)',
            [name, email, hashedPassword, userRole, department || 'General', phone || '']
        );

        const userId = result.insertId;
        const token = jwt.sign(
            { id: userId, role: userRole, name, email },
            JWT_SECRET,
            { expiresIn: '8h' }
        );

        res.status(201).json({
            token,
            user: {
                id: userId,
                name,
                email,
                role: userRole,
                department: department || 'General',
                phone: phone || '',
            },
        });
    } catch (err) {
        console.error('Registration Error:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

// GET /api/auth/google
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));

// GET /api/auth/google/callback
router.get('/google/callback',
    passport.authenticate('google', { failureRedirect: '/login?error=oauth_failed' }),
    (req, res) => {
        // Issue JWT for the authenticated user
        const token = jwt.sign(
            { id: req.user.id, role: req.user.role, name: req.user.name, email: req.user.email },
            JWT_SECRET,
            { expiresIn: '8h' }
        );
        // Redirect to a frontend route that handles the token (e.g., /auth-success?token=...)
        // For simplicity in this demo, we can just redirect to / with the token in query
        // OR better: set it in a cookie (but our frontend expects it in localStorage)
        // Let's use a temporary HTML page to store token and redirect
        res.send(`
            <script>
                localStorage.setItem('crm_token', '${token}');
                localStorage.setItem('crm_user', JSON.stringify(${JSON.stringify({
            id: req.user.id,
            name: req.user.name,
            email: req.user.email,
            role: req.user.role,
            department: req.user.department,
            phone: req.user.phone
        })}));
                window.location.href = '/';
            </script>
        `);
    }
);

// GET /api/auth/me
router.get('/me', authenticateToken, async (req, res) => {
    try {
        // Trigger daily assignment if agent
        if (req.user.role === 'agent') {
            await assignDailyLeads(req.user.id);
        }

        const [rows] = await pool.query(
            'SELECT id, name, email, role, department, phone FROM users WHERE id = ?',
            [req.user.id]
        );
        if (!rows[0]) return res.status(404).json({ error: 'User not found' });
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});

export default router;
