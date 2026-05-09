const { listAll: listUsers, createUser } = require("../models/userModel");
const { listLogs } = require("../models/logModel");
const { listAll: listDepartments, createDepartment } = require("../models/departmentModel");
const bcrypt = require("bcrypt");

const manageUsers = async (req, res) => {
  try {
    return res.json({ users: await listUsers() });
  } catch {
    return res.status(500).json({ error: "Server error" });
  }
};

const createUserAccount = async (req, res) => {
  const { name, email, password, role, departmentId } = req.body;
  try {
    const passwordHash = await bcrypt.hash(password, 10);
    const id = await createUser({ name, email, passwordHash, role, departmentId });
    return res.json({ message: "User created", id });
  } catch {
    return res.status(500).json({ error: "Server error" });
  }
};

const getSystemLogs = async (req, res) => {
  try {
    return res.json({ logs: await listLogs() });
  } catch {
    return res.status(500).json({ error: "Server error" });
  }
};

const manageDepartments = async (req, res) => {
  try {
    return res.json({ departments: await listDepartments() });
  } catch {
    return res.status(500).json({ error: "Server error" });
  }
};

const createDepartmentRecord = async (req, res) => {
  const { name, head } = req.body;
  try {
    const id = await createDepartment({ name, head });
    return res.json({ message: "Department created", id });
  } catch {
    return res.status(500).json({ error: "Server error" });
  }
};

module.exports = { manageUsers, createUserAccount, getSystemLogs, manageDepartments, createDepartmentRecord };
