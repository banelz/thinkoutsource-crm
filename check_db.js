import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import fs from 'fs';
dotenv.config();

const config = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || '',
  database: process.env.DB_NAME || 'thinkoutsource_crm',
};

const logFile = 'db_check.log';
if (fs.existsSync(logFile)) fs.unlinkSync(logFile);
const log = (msg) => {
  console.log(msg);
  fs.appendFileSync(logFile, msg + '\n');
};

async function check() {
  log(`Connecting to: ${config.host} as ${config.user} db: ${config.database}`);
  try {
    const connection = await mysql.createConnection(config);
    log('✅ Connected successfully');
    
    const tablesToCheck = ['users', 'leads', 'notes', 'call_logs', 'agent_targets', 'campaigns', 'campaign_agents', 'lead_assignments'];
    for (const table of tablesToCheck) {
      const [rows] = await connection.query(`SHOW TABLES LIKE '${table}'`);
      if (rows.length > 0) {
        log(`✅ table "${table}" exists`);
      } else {
        log(`❌ table "${table}" DOES NOT EXIST`);
      }
    }
    
    await connection.end();
  } catch (err) {
    log(`❌ Connection failed: ${err.message}`);
  }
}

check();
