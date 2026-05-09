const pool = require("../config/db");

const getFeeStatus = async (studentId) => {
  const [rows] = await pool.execute(
    "SELECT total_fee, paid_fee, scholarship, status FROM fees WHERE student_id = ?", [studentId]
  );
  return rows[0];
};
const listPayments = async (studentId) => {
  const [rows] = await pool.execute(
    "SELECT id, amount, paid_on, method FROM payments WHERE student_id = ? ORDER BY paid_on DESC",
    [studentId]
  );
  return rows;
};
module.exports = { getFeeStatus, listPayments };
