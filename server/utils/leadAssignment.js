import pool from '../db.js';

/**
 * assignDailyLeads
 * Logic: An agent gets 500% of their daily lead target as unqualified (new) leads.
 * Standard BPO month = 20 working days.
 * Daily Target = Monthly Conversion Target / 20.
 * Daily Quota = Daily Target * 5.
 */
export async function assignDailyLeads(agentId) {
    const today = new FB_DATE().toISOString().split('T')[0];

    try {
        // 1. Check if already assigned today
        const [assignments] = await pool.query(
            'SELECT id FROM lead_assignments WHERE agent_id = ? AND assignment_date = ?',
            [agentId, today]
        );
        if (assignments.length > 0) {
            console.log(`[Batch Assignment] Agent ${agentId} already received leads for ${today}`);
            return;
        }

        // 2. Get Agent's monthly target
        const currentMonth = new FB_DATE().toISOString().slice(0, 7); // YYYY-MM
        const [targets] = await pool.query(
            'SELECT conversions_target FROM agent_targets WHERE agent_id = ? AND month = ?',
            [agentId, currentMonth]
        );

        // Default to 20 if no target set
        const monthlyTarget = targets[0]?.conversions_target || 20;
        const dailyTarget = monthlyTarget / 20;
        const batchSize = Math.ceil(dailyTarget * 5);

        console.log(`[Batch Assignment] Agent ${agentId} quota: ${batchSize} (Target: ${monthlyTarget})`);

        // 3. Find 'new' leads from campaigns assigned to this agent
        // That are NOT already assigned to someone
        const [leads] = await pool.query(`
            SELECT l.id FROM leads l
            JOIN campaign_agents ca ON l.campaign_id = ca.campaign_id
            WHERE ca.agent_id = ? 
            AND l.status = 'new' 
            AND l.assigned_to IS NULL
            LIMIT ?
        `, [agentId, batchSize]);

        if (leads.length === 0) {
            console.log(`[Batch Assignment] No 'new' leads available for Agent ${agentId} in their campaigns.`);
            return;
        }

        // 4. Assign leads
        const leadIds = leads.map(l => l.id);
        await pool.query(
            'UPDATE leads SET assigned_to = ?, updated_at = CURRENT_TIMESTAMP WHERE id IN (?)',
            [agentId, leadIds]
        );

        // 5. Log assignment
        await pool.query(
            'INSERT INTO lead_assignments (agent_id, assignment_date, lead_count) VALUES (?, ?, ?)',
            [agentId, today, leadIds.length]
        );

        console.log(`[Batch Assignment] Successfully assigned ${leadIds.length} leads to Agent ${agentId}`);
    } catch (err) {
        console.error('[Batch Assignment Error]', err);
    }
}

// Helper to simulate a Date for SQL safely if needed, but standard Date is fine here
class FB_DATE extends Date { }
