const bcrypt = require("bcrypt");
const { generateToken, containsSqlInjection } = require("../utils/security");
const { logger, secLog } = require("../utils/logger");
const { findByEmail } = require("../models/userModel");
const { addLog } = require("../models/logModel");
const { addAlert } = require("../models/alertModel");

// In-memory brute force tracker: { email -> { count, blockedUntil } }
const loginAttempts = {};
const MAX_ATTEMPTS = 5;
const BLOCK_DURATION_MS = 10 * 60 * 1000; // 10 minutes

const isBlocked = (email) => {
  const record = loginAttempts[email];
  if (!record) return false;
  if (record.blockedUntil && Date.now() < record.blockedUntil) return true;
  if (record.blockedUntil && Date.now() >= record.blockedUntil) {
    delete loginAttempts[email]; // unblock after timeout
  }
  return false;
};

const recordFailedAttempt = async (email, ip) => {
  if (!loginAttempts[email]) loginAttempts[email] = { count: 0 };
  loginAttempts[email].count++;

  if (loginAttempts[email].count >= MAX_ATTEMPTS) {
    loginAttempts[email].blockedUntil = Date.now() + BLOCK_DURATION_MS;
    secLog.accountBlocked(email, ip);
    await addAlert({
      alertType: "brute_force",
      severity: "high",
      message: `Account ${email} blocked after ${MAX_ATTEMPTS} failed attempts`,
      ipAddress: ip,
    });
  }
};

const login = async (req, res) => {
  const { email, password } = req.body;
  const ip = req.ip || req.connection.remoteAddress;

  // --- SQL Injection Detection ---
  if (containsSqlInjection(email) || containsSqlInjection(password)) {
    secLog.sqlInjection(email, ip);
    await addLog({ userId: null, action: "sql_injection_attempt", ipAddress: ip, status: "blocked", details: `payload: ${email}` });
    await addAlert({
      alertType: "sql_injection",
      severity: "critical",
      message: `SQL injection payload detected in login from ${ip}`,
      ipAddress: ip,
    });
    return res.status(400).json({ error: "Invalid input detected" });
  }

  // --- Brute Force Check ---
  if (isBlocked(email)) {
    secLog.accountBlocked(email, ip);
    await addLog({ userId: null, action: "account_blocked", ipAddress: ip, status: "blocked", details: email });
    return res.status(429).json({ error: "Account temporarily blocked due to multiple failed attempts" });
  }

  try {
    const user = await findByEmail(email);
    if (!user) {
      await recordFailedAttempt(email, ip);
      secLog.loginFailed(email, ip);
      await addLog({ userId: null, action: "login_failed", ipAddress: ip, status: "failed" });
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const passwordMatch = await bcrypt.compare(password, user.password_hash);
    if (!passwordMatch) {
      await recordFailedAttempt(email, ip);
      secLog.loginFailed(email, ip);
      await addLog({ userId: user.id, action: "login_failed", ipAddress: ip, status: "failed" });
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // Success — reset brute force counter
    delete loginAttempts[email];
    secLog.loginSuccess(email, ip);
    const token = generateToken({ id: user.id, role: user.role, email: user.email });
    await addLog({ userId: user.id, action: "login_success", ipAddress: ip, status: "success" });

    return res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role, department_id: user.department_id },
    });
  } catch (error) {
    logger.error(`Login error: ${error.message}`);
    return res.status(500).json({ error: "Server error" });
  }
};

const logout = async (req, res) => res.json({ message: "Logged out" });

// Expose attempt map for monitoring dashboard
const getLoginAttempts = () => loginAttempts;

module.exports = { login, logout, getLoginAttempts };
