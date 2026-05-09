const { addEntry, listAll, updateEntry } = require("../models/attendanceModel");
const { logger } = require("../utils/logger");
const { listAll: listUsers } = require("../models/userModel");

const markAttendance = async (req, res) => {
  const { studentId, deviceId, timestamp } = req.body;
  const parsedDate = new Date(timestamp);
  if (Number.isNaN(parsedDate.getTime()))
    return res.status(400).json({ error: "Invalid timestamp" });
  try {
    const entryId = await addEntry({ studentId, deviceId, timestamp: parsedDate });
    return res.json({ message: "Attendance recorded", entryId });
  } catch (error) {
    logger.warn(`Attendance insert failed: ${error.message}`);
    return res.status(500).json({ error: "Server error" });
  }
};

const manageStudentRecords = async (req, res) => {
  try {
    const users = await listUsers();
    return res.json({ students: users.filter((u) => u.role === "student") });
  } catch {
    return res.status(500).json({ error: "Server error" });
  }
};

const uploadGrades = async (req, res) =>
  res.json({ message: "Grades uploaded (simulated)" });

const updateAttendance = async (req, res) => {
  const { id, studentId, deviceId, timestamp } = req.body;
  const parsedDate = new Date(timestamp);
  if (Number.isNaN(parsedDate.getTime()))
    return res.status(400).json({ error: "Invalid timestamp" });
  try {
    const affected = await updateEntry({ id, studentId, deviceId, timestamp: parsedDate });
    if (!affected) return res.status(404).json({ error: "Attendance record not found" });
    return res.json({ message: "Attendance updated" });
  } catch (error) {
    logger.warn(`Attendance update failed: ${error.message}`);
    return res.status(500).json({ error: "Server error" });
  }
};

const getAttendanceLogs = async (req, res) => {
  try {
    return res.json({ logs: await listAll() });
  } catch {
    return res.status(500).json({ error: "Server error" });
  }
};

module.exports = { markAttendance, manageStudentRecords, uploadGrades, getAttendanceLogs, updateAttendance };
