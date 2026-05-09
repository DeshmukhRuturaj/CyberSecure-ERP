// ============ userModel.js ============
const pool = require("../config/db");

const findByEmail = async (email) => {
  const [rows] = await pool.execute("SELECT * FROM users WHERE email = ?", [email]);
  return rows[0];
};
const findById = async (id) => {
  const [rows] = await pool.execute(
    "SELECT id, name, email, role, department_id FROM users WHERE id = ?", [id]
  );
  return rows[0];
};
const listAll = async () => {
  const [rows] = await pool.execute(
    "SELECT id, name, email, role, department_id FROM users ORDER BY id DESC"
  );
  return rows;
};
const createUser = async ({ name, email, passwordHash, role, departmentId }) => {
  const [result] = await pool.execute(
    "INSERT INTO users (name, email, password_hash, role, department_id) VALUES (?, ?, ?, ?, ?)",
    [name, email, passwordHash, role, departmentId]
  );
  return result.insertId;
};

module.exports = { findByEmail, findById, listAll, createUser };
