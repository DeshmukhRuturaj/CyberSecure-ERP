const pool = require("../config/db");

const addLog = async ({ userId, action, ipAddress, status, details = null }) => {
  const [result] = await pool.execute(
    "INSERT INTO logs (user_id, action, ip_address, status, details) VALUES (?, ?, ?, ?, ?)",
    [userId, action, ipAddress, status, details]
  );
  return result.insertId;
};

const listLogs = async (limit = 50) => {
  const [rows] = await pool.execute(
    `SELECT l.id, l.user_id, u.email, l.action, l.ip_address, l.status, l.details, l.created_at
     FROM logs l LEFT JOIN users u ON u.id = l.user_id
     ORDER BY l.created_at DESC LIMIT ${limit}`
  );
  return rows;
};

const getLoginStats = async () => {
  const [rows] = await pool.execute(`
    SELECT
      SUM(status = 'success') AS successful_logins,
      SUM(status = 'failed') AS failed_logins,
      SUM(action = 'sql_injection_attempt') AS sql_attempts,
      SUM(action = 'account_blocked') AS blocked_accounts,
      SUM(action = 'rate_limit_hit') AS rate_limit_hits
    FROM logs
  `);
  return rows[0];
};

module.exports = { addLog, listLogs, getLoginStats };
