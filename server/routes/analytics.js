import express from 'express';
import pool from '../db.js';
import { authenticateToken, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// GET /api/analytics/summary - fleet-wide metrics (admin)
router.get('/summary', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const [[totalLeads]] = await pool.query('SELECT COUNT(*) AS count FROM leads');
        const [[activeAgents]] = await pool.query("SELECT COUNT(*) AS count FROM users WHERE role='agent' AND is_active=1");
        const [[callsToday]] = await pool.query("SELECT COUNT(*) AS count FROM call_logs WHERE DATE(called_at) = CURDATE()");
        const [[callsMonth]] = await pool.query("SELECT COUNT(*) AS count FROM call_logs WHERE MONTH(called_at) = MONTH(CURDATE()) AND YEAR(called_at) = YEAR(CURDATE())");
        const [[conversions]] = await pool.query("SELECT COUNT(*) AS count FROM leads WHERE status = 'converted'");
        const [[avgDuration]] = await pool.query("SELECT AVG(duration_secs) AS avg FROM call_logs WHERE duration_secs > 0");
        const [[newLeads]] = await pool.query("SELECT COUNT(*) AS count FROM leads WHERE status = 'new'");
        
        const [[contacted]] = await pool.query("SELECT COUNT(*) AS count FROM leads WHERE status != 'new'");
        const [[revenue]] = await pool.query("SELECT SUM(CASE WHEN payment_plan = 7000 THEN 7000 WHEN payment_plan IS NOT NULL THEN 8000 ELSE 0 END) AS total FROM leads WHERE status = 'converted'");

        // Lead status breakdown
        const [statusBreakdown] = await pool.query("SELECT status, COUNT(*) AS count FROM leads GROUP BY status");

        // Agent performance ranking
        const [agentRanking] = await pool.query(`
      SELECT u.id, u.name, u.department,
        COUNT(cl.id) AS calls_count,
        SUM(CASE WHEN cl.outcome = 'converted' THEN 1 ELSE 0 END) AS conversions,
        ROUND(AVG(cl.duration_secs)) AS avg_duration
      FROM users u
      LEFT JOIN call_logs cl ON cl.agent_id = u.id AND MONTH(cl.called_at) = MONTH(CURDATE()) AND YEAR(cl.called_at) = YEAR(CURDATE())
      WHERE u.role = 'agent' AND u.is_active = 1
      GROUP BY u.id
      ORDER BY calls_count DESC
    `);

        // Daily call volume for past 14 days
        const [dailyVolume] = await pool.query(`
      SELECT DATE_FORMAT(called_at, '%Y-%m-%d') AS date, COUNT(*) AS calls,
        SUM(CASE WHEN outcome = 'converted' THEN 1 ELSE 0 END) AS conversions
      FROM call_logs
      WHERE called_at >= DATE_SUB(CURDATE(), INTERVAL 14 DAY)
      GROUP BY date ORDER BY date ASC
    `);

        // Priority breakdown
        const [priorityBreakdown] = await pool.query("SELECT priority, COUNT(*) AS count FROM leads GROUP BY priority");

        res.json({
            summary: {
                totalLeads: totalLeads.count,
                activeAgents: activeAgents.count,
                callsToday: callsToday.count,
                callsMonth: callsMonth.count,
                conversions: conversions.count,
                avgDurationSecs: Math.round(avgDuration.avg || 0),
                newLeads: newLeads.count,
                conversionRate: totalLeads.count > 0 ? ((conversions.count / totalLeads.count) * 100).toFixed(1) : 0,
                responseRate: totalLeads.count > 0 ? ((contacted.count / totalLeads.count) * 100).toFixed(1) : 0,
                revenueGenerated: revenue.total || 0,
            },
            statusBreakdown,
            agentRanking,
            dailyVolume,
            priorityBreakdown,
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// GET /api/analytics/agent/:id - individual agent analytics
router.get('/agent/:id', authenticateToken, async (req, res) => {
    const agentId = parseInt(req.params.id);
    if (req.user.role === 'agent' && req.user.id !== agentId) {
        return res.status(403).json({ error: 'Access denied' });
    }

    try {
        const [[callsThisMonth]] = await pool.query(
            "SELECT COUNT(*) AS count FROM call_logs WHERE agent_id = ? AND MONTH(called_at) = MONTH(CURDATE()) AND YEAR(called_at) = YEAR(CURDATE())",
            [agentId]
        );
        const [[conversions]] = await pool.query(
            "SELECT COUNT(*) AS count FROM leads WHERE assigned_to = ? AND status = 'converted'", [agentId]
        );
        const [[totalLeads]] = await pool.query("SELECT COUNT(*) AS count FROM leads WHERE assigned_to = ?", [agentId]);
        const [[avgDuration]] = await pool.query(
            "SELECT AVG(duration_secs) AS avg FROM call_logs WHERE agent_id = ? AND duration_secs > 0", [agentId]
        );
        const [[contacted]] = await pool.query(
            "SELECT COUNT(*) AS count FROM leads WHERE assigned_to = ? AND status != 'new'", [agentId]
        );
        const [[revenue]] = await pool.query(
            "SELECT SUM(CASE WHEN payment_plan = 7000 THEN 7000 WHEN payment_plan IS NOT NULL THEN 8000 ELSE 0 END) AS total FROM leads WHERE assigned_to = ? AND status = 'converted'", [agentId]
        );

        // Target
        const [target] = await pool.query(
            "SELECT * FROM agent_targets WHERE agent_id = ? AND month = DATE_FORMAT(CURDATE(), '%Y-%m')", [agentId]
        );

        // Daily calls past 14 days
        const [dailyCalls] = await pool.query(`
      SELECT DATE_FORMAT(called_at, '%Y-%m-%d') AS date, COUNT(*) AS calls,
        SUM(CASE WHEN outcome = 'converted' THEN 1 ELSE 0 END) AS conversions
      FROM call_logs WHERE agent_id = ?
        AND called_at >= DATE_SUB(CURDATE(), INTERVAL 14 DAY)
      GROUP BY date ORDER BY date ASC
    `, [agentId]);

        // Outcome breakdown
        const [outcomes] = await pool.query(
            "SELECT outcome, COUNT(*) AS count FROM call_logs WHERE agent_id = ? AND MONTH(called_at) = MONTH(CURDATE()) GROUP BY outcome",
            [agentId]
        );

        res.json({
            callsThisMonth: callsThisMonth.count,
            conversions: conversions.count,
            totalLeads: totalLeads.count,
            avgDurationSecs: Math.round(avgDuration.avg || 0),
            responseRate: totalLeads.count > 0 ? ((contacted.count / totalLeads.count) * 100).toFixed(1) : 0,
            closeRate: totalLeads.count > 0 ? ((conversions.count / totalLeads.count) * 100).toFixed(1) : 0,
            revenueGenerated: revenue.total || 0,
            target: target[0] || { calls_target: 200, conversions_target: 20 },
            dailyCalls,
            outcomes,
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// GET /api/analytics/leaderboard - basic ranking for all agents
router.get('/leaderboard', authenticateToken, async (req, res) => {
    try {
        const [ranking] = await pool.query(`
            SELECT u.name, u.department,
                COUNT(cl.id) AS calls_count,
                SUM(CASE WHEN cl.outcome = 'converted' THEN 1 ELSE 0 END) AS conversions
            FROM users u
            LEFT JOIN call_logs cl ON cl.agent_id = u.id AND MONTH(cl.called_at) = MONTH(CURDATE()) AND YEAR(cl.called_at) = YEAR(CURDATE())
            WHERE u.role = 'agent' AND u.is_active = 1
            GROUP BY u.id
            ORDER BY conversions DESC, calls_count DESC
            LIMIT 10
        `);
        res.json(ranking);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

export default router;
