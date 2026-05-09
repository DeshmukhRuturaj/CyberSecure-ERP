const pool = require("../config/db");

const listAll = async () => {
  const [rows] = await pool.execute("SELECT id, name, head FROM departments ORDER BY name");
  return rows;
};
const createDepartment = async ({ name, head }) => {
  const [result] = await pool.execute(
    "INSERT INTO departments (name, head) VALUES (?, ?)", [name, head]
  );
  return result.insertId;
};
module.exports = { listAll, createDepartment };
