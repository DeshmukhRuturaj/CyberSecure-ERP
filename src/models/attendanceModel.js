// attendanceModel.js
const pool = require("../config/db");

const addEntry = async ({ studentId, deviceId, timestamp }) => {
  const [result] = await pool.execute(
    "INSERT INTO attendance (student_id, device_id, `timestamp`) VALUES (?, ?, ?)",
    [studentId, deviceId, timestamp]
  );
  return result.insertId;
};
const listByStudent = async (studentId) => {
  const [rows] = await pool.execute(
    "SELECT * FROM attendance WHERE student_id = ? ORDER BY `timestamp` DESC", [studentId]
  );
  return rows;
};
const listAll = async () => {
  const [rows] = await pool.execute("SELECT * FROM attendance ORDER BY `timestamp` DESC");
  return rows;
};
const updateEntry = async ({ id, studentId, deviceId, timestamp }) => {
  const [result] = await pool.execute(
    "UPDATE attendance SET student_id = ?, device_id = ?, `timestamp` = ? WHERE id = ?",
    [studentId, deviceId, timestamp, id]
  );
  return result.affectedRows;
};

module.exports = { addEntry, listByStudent, listAll, updateEntry };
