// courseModel.js
const pool = require("../config/db");

const listByStudent = async (studentId) => {
  const [rows] = await pool.execute(
    "SELECT c.id, c.code, c.title, c.credits FROM courses c JOIN course_enrollments ce ON ce.course_id = c.id WHERE ce.student_id = ?",
    [studentId]
  );
  return rows;
};
const listAll = async () => {
  const [rows] = await pool.execute("SELECT id, code, title, credits FROM courses ORDER BY code");
  return rows;
};
module.exports = { listByStudent, listAll };
