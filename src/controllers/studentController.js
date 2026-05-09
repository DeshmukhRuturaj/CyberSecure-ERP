const { listByStudent } = require("../models/attendanceModel");
const { listByStudent: listCoursesByStudent } = require("../models/courseModel");
const { getFeeStatus, listPayments } = require("../models/feeModel");
const { findById } = require("../models/userModel");

const getDashboard = async (req, res) => {
  const studentId = req.user.id;
  try {
    const [attendance, courses, feeStatus, payments, profile] = await Promise.all([
      listByStudent(studentId),
      listCoursesByStudent(studentId),
      getFeeStatus(studentId),
      listPayments(studentId),
      findById(studentId),
    ]);
    return res.json({ attendance, courses, feeStatus, payments, profile });
  } catch (error) {
    return res.status(500).json({ error: "Server error" });
  }
};

const updateProfile = async (req, res) =>
  res.json({ message: "Profile update submitted (simulated)" });

module.exports = { getDashboard, updateProfile };
