import express from 'express';
import pool from '../db.js';

const router = express.Router();

/**
 * 3CX Call Journaling Webhook
 * Expected Body (typical 3CX format):
 * {
 *   "number": "+27110000000",
 *   "agent_extension": "101",
 *   "agent_email": "agent@thinkoutsource.co.za",
 *   "duration": "45",
 *   "outcome": "Answered",
 *   "call_type": "Outbound",
 *   "subject": "Call to John Doe"
 * }
 */
router.post('/3cx', async (req, res) => {
    console.log('--- 3CX Webhook Received ---');
    console.log(req.body);

    const { number, agent_email, duration, outcome } = req.body;

    if (!number || !agent_email) {
        return res.status(400).json({ error: 'Missing number or agent_email' });
    }

    try {
        // 1. Find Lead by phone number (flexible match)
        // Strip non-digits for matching
        const cleanNumber = number.replace(/\D/g, '');
        const [leads] = await pool.query(
            "SELECT id FROM leads WHERE REPLACE(phone, ' ', '') LIKE ?",
            [`%${cleanNumber}%`]
        );

        if (leads.length === 0) {
            return res.status(404).json({ error: 'Lead not found for number: ' + number });
        }
        const leadId = leads[0].id;

        // 2. Find Agent by email
        const [agents] = await pool.query(
            "SELECT id FROM users WHERE email = ? AND role = 'agent'",
            [agent_email]
        );
        if (agents.length === 0) {
            return res.status(404).json({ error: 'Agent not found for email: ' + agent_email });
        }
        const agentId = agents[0].id;

        // 3. Map 3CX outcome to our ENUM
        // Our enum: 'answered','no-answer','voicemail','converted','follow-up','not-interested'
        let mappedOutcome = 'answered';
        const rawOutcome = String(outcome).toLowerCase();
        if (rawOutcome.includes('no answer')) mappedOutcome = 'no-answer';
        else if (rawOutcome.includes('voicemail')) mappedOutcome = 'voicemail';
        else if (rawOutcome.includes('not interested')) mappedOutcome = 'not-interested';

        // 4. Insert Call Log
        await pool.query(
            "INSERT INTO call_logs (lead_id, agent_id, duration_secs, outcome, notes) VALUES (?, ?, ?, ?, ?)",
            [leadId, agentId, parseInt(duration) || 0, mappedOutcome, `Automated log from 3CX. ${req.body.subject || ''}`]
        );

        console.log(`[3CX] Successfully logged call for lead ${leadId} by agent ${agentId}`);
        res.json({ success: true, message: 'Call logged' });
    } catch (err) {
        console.error('[3CX Webhook Error]', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

/**
 * Facebook Lead Ads Webhook
 * Expected Body (typical simplified format):
 * {
 *   "name": "Jane Smith",
 *   "email": "jane@example.com",
 *   "phone": "+1234567890",
 *   "campaign_name": "Spring Sale 2026"
 * }
 */
router.post('/facebook', async (req, res) => {
    console.log('--- Facebook Webhook Received ---');
    console.log(req.body);

    const { name, email, phone, campaign_name } = req.body;

    if (!name) {
        return res.status(400).json({ error: 'Missing name in lead payload' });
    }

    try {
        await pool.query(
            "INSERT INTO leads (name, email, phone, campaign, status, priority, score, assigned_to) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
            [name, email || null, phone || null, 'Facebook CRM', 'new', 'medium', 50, null]
        );
        console.log(`[Facebook Webhook] Successfully added new unassigned lead: ${name}`);
        res.json({ success: true, message: 'Lead added from Facebook' });
    } catch (err) {
        console.error('[Facebook Webhook Error]', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

export default router;
