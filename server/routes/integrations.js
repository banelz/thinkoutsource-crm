import express from 'express';
import pool from '../db.js';
import { authenticateToken, requireAdmin } from '../middleware/auth.js';
import axios from 'axios';

const router = express.Router();

// Helper to get all settings as a key-value object
async function getSettings() {
    const [rows] = await pool.query('SELECT config_key, config_value FROM integration_settings');
    const settings = {};
    for (const r of rows) settings[r.config_key] = r.config_value;
    return settings;
}

// GET /api/integrations/settings - Admin only
router.get('/settings', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const settings = await getSettings();
        // Mask the actual secrets so they aren't fully exposed in UI, just return boolean flags
        res.json({
            metaConfigured: !!(settings['META_APP_ID'] && settings['META_APP_SECRET']),
            linkedinConfigured: !!(settings['LINKEDIN_CLIENT_ID'] && settings['LINKEDIN_CLIENT_SECRET']),
            emailConfigured: !!(settings['SENDGRID_API_KEY'] && settings['SENDER_EMAIL']),
        });
    } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

// POST /api/integrations/settings - Admin only
router.post('/settings', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const { META_APP_ID, META_APP_SECRET, LINKEDIN_CLIENT_ID, LINKEDIN_CLIENT_SECRET } = req.body;
        
        const updates = [];
        if (META_APP_ID !== undefined) updates.push(['META_APP_ID', META_APP_ID]);
        if (META_APP_SECRET !== undefined) updates.push(['META_APP_SECRET', META_APP_SECRET]);
        if (LINKEDIN_CLIENT_ID !== undefined) updates.push(['LINKEDIN_CLIENT_ID', LINKEDIN_CLIENT_ID]);
        if (LINKEDIN_CLIENT_SECRET !== undefined) updates.push(['LINKEDIN_CLIENT_SECRET', LINKEDIN_CLIENT_SECRET]);
        
        const { SENDGRID_API_KEY, SENDER_EMAIL } = req.body;
        if (SENDGRID_API_KEY !== undefined) updates.push(['SENDGRID_API_KEY', SENDGRID_API_KEY]);
        if (SENDER_EMAIL !== undefined) updates.push(['SENDER_EMAIL', SENDER_EMAIL]);
        
        for (const [key, val] of updates) {
            await pool.query(
                `INSERT INTO integration_settings (config_key, config_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE config_value = ?`,
                [key, val, val]
            );
        }
        res.json({ success: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to update settings' });
    }
});

// GET /api/integrations/status
router.get('/status', authenticateToken, async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT provider, account_name, created_at FROM connected_accounts');
        res.json(rows);
    } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

// -------------------------------------------------------------------------------- //
// META (FACEBOOK/INSTAGRAM) OAUTH
// -------------------------------------------------------------------------------- //
router.get('/meta/auth', async (req, res) => {
    const token = req.query.token; // Pass JWT via query from frontend for redirect
    if (!token) return res.status(401).send('Unauthorized. Token required.');
    
    // In a real app we'd verify the JWT here. For simplicity in the CRM, we'll store it as 'state'
    const settings = await getSettings();
    if (!settings.META_APP_ID) return res.status(400).send('Meta App ID not configured in DB.');
    
    const redirectUri = `http://localhost:5001/api/integrations/meta/callback`;
    const scopes = 'public_profile,pages_show_list,pages_messaging,instagram_basic,instagram_manage_messages';
    
    const url = `https://www.facebook.com/v19.0/dialog/oauth?client_id=${settings.META_APP_ID}&redirect_uri=${redirectUri}&scope=${scopes}&state=${token}`;
    res.redirect(url);
});

router.get('/meta/callback', async (req, res) => {
    const { code, state: token } = req.query;
    if (!code) return res.redirect('http://localhost:3000/error?msg=No+Code+Received');
    
    try {
        const settings = await getSettings();
        const redirectUri = `http://localhost:5001/api/integrations/meta/callback`;
        
        // 1. Exchange code for Short Lived Access Token
        const tokenResp = await axios.get(`https://graph.facebook.com/v19.0/oauth/access_token`, {
            params: { client_id: settings.META_APP_ID, redirect_uri: redirectUri, client_secret: settings.META_APP_SECRET, code }
        });
        const shortToken = tokenResp.data.access_token;

        // 2. Exchange Short Lived for Long Lived Access Token
        const longTokenResp = await axios.get(`https://graph.facebook.com/v19.0/oauth/access_token`, {
            params: { grant_type: 'fb_exchange_token', client_id: settings.META_APP_ID, client_secret: settings.META_APP_SECRET, fb_exchange_token: shortToken }
        });
        const longToken = longTokenResp.data.access_token;
        
        // 3. Get User ID & Pages (Mocked here since we don't have real app config yet)
        const accountId = 'ACT_' + Math.random().toString(36).substr(2, 9);
        const accountName = 'Facebook Page (Authorized)';
        
        // In real life:
        // const pages = await axios.get(`https://graph.facebook.com/v19.0/me/accounts?access_token=${longToken}`);
        
        await pool.query(
            `INSERT INTO connected_accounts (provider, account_id, account_name, access_token) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE access_token = ?, account_name = ?`,
            ['meta', accountId, accountName, longToken, longToken, accountName]
        );
        
        res.redirect('http://localhost:3000/?view=channels&success=meta-connected');
    } catch (err) {
        console.error('Meta OAuth Error:', err.response?.data || err.message);
        res.redirect('http://localhost:3000/?view=channels&error=meta-oauth-failed');
    }
});


// -------------------------------------------------------------------------------- //
// LINKEDIN OAUTH
// -------------------------------------------------------------------------------- //
router.get('/linkedin/auth', async (req, res) => {
    const token = req.query.token;
    if (!token) return res.status(401).send('Unauthorized. Token required.');
    
    const settings = await getSettings();
    if (!settings.LINKEDIN_CLIENT_ID) return res.status(400).send('LinkedIn Client ID not configured.');
    
    const redirectUri = `http://localhost:5001/api/integrations/linkedin/callback`;
    const scopes = 'r_liteprofile r_emailaddress w_member_social';
    
    const url = `https://www.linkedin.com/oauth/v2/authorization?response_type=code&client_id=${settings.LINKEDIN_CLIENT_ID}&redirect_uri=${redirectUri}&state=${token}&scope=${scopes}`;
    res.redirect(url);
});

router.get('/linkedin/callback', async (req, res) => {
    const { code, state: token } = req.query;
    if (!code) return res.redirect('http://localhost:3000/error?msg=No+Code+Received');
    
    try {
        const settings = await getSettings();
        const redirectUri = `http://localhost:5001/api/integrations/linkedin/callback`;
        
        // 1. Exchange code for Access Token
        const tokenResp = await axios.post(`https://www.linkedin.com/oauth/v2/accessToken`, null, {
            params: { grant_type: 'authorization_code', code, redirect_uri: redirectUri, client_id: settings.LINKEDIN_CLIENT_ID, client_secret: settings.LINKEDIN_CLIENT_SECRET },
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
        });
        const accessToken = tokenResp.data.access_token;
        
        const accountId = 'LNK_' + Math.random().toString(36).substr(2, 9);
        const accountName = 'LinkedIn Profile (Authorized)';
        
        await pool.query(
            `INSERT INTO connected_accounts (provider, account_id, account_name, access_token) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE access_token = ?, account_name = ?`,
            ['linkedin', accountId, accountName, accessToken, accessToken, accountName]
        );
        
        res.redirect('http://localhost:3000/?view=channels&success=linkedin-connected');
    } catch (err) {
        console.error('LinkedIn OAuth Error:', err.response?.data || err.message);
        res.redirect('http://localhost:3000/?view=channels&error=linkedin-oauth-failed');
    }
});

// POST /api/integrations/whatsapp/config - Direct connect since it uses systemic token
router.post('/whatsapp/config', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const { accountId, token } = req.body;
        if (!accountId || !token) return res.status(400).json({ error: 'Missing params' });
        
        await pool.query(
            `INSERT INTO connected_accounts (provider, account_id, account_name, access_token) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE access_token = ?, account_name = ?`,
            ['whatsapp', accountId, 'WhatsApp Business Configured', token, token, 'WhatsApp Business Configured']
        );
        res.json({ success: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// POST /api/integrations/email/send - Dispatch email via SendGrid
router.post('/email/send', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const { to, subject, body } = req.body;
        const settings = await getSettings();
        
        if (!settings.SENDGRID_API_KEY || !settings.SENDER_EMAIL) {
            return res.status(400).json({ error: 'SendGrid not configured' });
        }

        let recipients = [];
        if (to === 'ALL_LEADS') {
            const [leads] = await pool.query('SELECT email FROM leads WHERE email IS NOT NULL AND email != ""');
            recipients = leads.map(l => l.email);
        } else {
            recipients = [to];
        }

        if (recipients.length === 0) return res.status(400).json({ error: 'No recipients found' });

        // Send via SendGrid API
        // For bulk, SendGrid allows up to 1000 personalizations per request
        const data = {
            personalizations: recipients.map(email => ({ to: [{ email }] })),
            from: { email: settings.SENDER_EMAIL, name: "ThinkOutsource CRM" },
            subject: subject,
            content: [{ type: 'text/html', value: body }]
        };

        const sgRes = await axios.post('https://api.sendgrid.com/v3/mail/send', data, {
            headers: {
                'Authorization': `Bearer ${settings.SENDGRID_API_KEY}`,
                'Content-Type': 'application/json'
            }
        });

        res.json({ success: true, count: recipients.length });
    } catch (err) {
        console.error('SendGrid Error:', err.response?.data || err.message);
        res.status(500).json({ error: 'Failed to dispatch email via SendGrid' });
    }
});

export default router;
