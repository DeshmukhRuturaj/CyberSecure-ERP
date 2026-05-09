const pool = require("../config/db");

const addAlert = async ({ alertType, severity, message, ipAddress }) => {
  const [result] = await pool.execute(
    "INSERT INTO security_alerts (alert_type, severity, message, ip_address) VALUES (?, ?, ?, ?)",
    [alertType, severity, message, ipAddress]
  );
  return result.insertId;
};

const listAlerts = async (limit = 20) => {
  const [rows] = await pool.execute(
    `SELECT * FROM security_alerts ORDER BY created_at DESC LIMIT ${limit}`
  );
  return rows;
};

module.exports = { addAlert, listAlerts };
