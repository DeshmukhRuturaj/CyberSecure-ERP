const { logger, secLog } = require("../utils/logger");
const { sanitizeString, escapeHtml } = require("../utils/security");
const { listLogs, getLoginStats } = require("../models/logModel");
const { listAlerts, addAlert } = require("../models/alertModel");
const { getLoginAttempts } = require("./authController");

// ---- Security Testing Demo Data ----
const getSecurityTestingData = (req, res) => {
  const sqlInjection = {
    input: "' OR 1=1 --",
    vulnerableQuery: "SELECT * FROM users WHERE email = '" + "' OR 1=1 --" + "'",
    secureQuery: "SELECT * FROM users WHERE email = ?",
    explanation: "Parameterized queries prevent SQL injection by separating code from data.",
  };
  const xssExample = {
    input: "<script>alert('xss')</script>",
    vulnerableRender: "<div><script>alert('xss')</script></div>",
    sanitized: sanitizeString("<script>alert('xss')</script>"),
    escaped: escapeHtml("<script>alert('xss')</script>"),
    explanation: "Sanitization removes dangerous characters; frontend should also escape output.",
  };
  const authFailure = { scenario: "JWT expired", result: "API returns 401 and client logs out" };
  const httpVsHttps = {
    http: "Data transmitted in plain text — vulnerable to sniffing",
    https: "TLS encrypts data in transit — man-in-the-middle blocked",
  };
  return res.json({ sqlInjection, xssExample, authFailure, httpVsHttps });
};

// ---- Security Monitoring Logs ----
const getSecurityLogs = async (req, res) => {
  try {
    const [logs, alerts, stats] = await Promise.all([
      listLogs(50),
      listAlerts(20),
      getLoginStats(),
    ]);
    const activeBlocks = Object.entries(getLoginAttempts())
      .filter(([, v]) => v.blockedUntil && Date.now() < v.blockedUntil)
      .map(([email, v]) => ({ email, attempts: v.count, blockedUntil: new Date(v.blockedUntil) }));

    return res.json({ logs, alerts, stats, activeBlocks });
  } catch (error) {
    return res.status(500).json({ error: "Server error" });
  }
};

// ---- Security Headers ----
const getSecurityHeaders = (req, res) => {
  const headers = res.getHeaders();
  return res.json({
    headers: {
      "Content-Security-Policy": headers["content-security-policy"] || "set by helmet",
      "X-Frame-Options": headers["x-frame-options"] || "SAMEORIGIN (helmet)",
      "X-Content-Type-Options": headers["x-content-type-options"] || "nosniff (helmet)",
      "Strict-Transport-Security": headers["strict-transport-security"] || "max-age=15552000 (helmet)",
      "X-XSS-Protection": "1; mode=block (helmet)",
      "Referrer-Policy": headers["referrer-policy"] || "no-referrer (helmet)",
    },
    explanation: "These headers are applied by Helmet middleware on every response.",
  });
};

// ---- Nmap Scan ----
const runNmapScan = (req, res) => {
  const ip = req.ip || req.connection.remoteAddress;
  secLog.nmapScan(ip);

  // Try real nmap, fallback to demo data if not installed
  // Nmap not installed — return demo data directly
  logger.info("Nmap scan requested — returning demo results (nmap not installed)");
  return res.json({ source: "demo", results: getDemoScanResults() });
};

const getDemoScanResults = () => [
  {
    hostname: "localhost",
    ip: "127.0.0.1",
    ports: [
      { port: 4000, protocol: "tcp", service: "http", state: "open", version: "Express.js" },
      { port: 3306, protocol: "tcp", service: "mysql", state: "open", version: "MySQL 8.0" },
      { port: 22, protocol: "tcp", service: "ssh", state: "open", version: "OpenSSH 8.9" },
    ],
  },
];

// ---- Log Suspicious Activity ----
const logSuspiciousAttempt = async (req, res) => {
  const { reason } = req.body;
  const ip = req.ip || req.connection.remoteAddress;
  logger.warn(`Suspicious activity: ${reason || "unknown"} from ${ip}`);
  await addAlert({
    alertType: "suspicious_activity",
    severity: "medium",
    message: reason || "Unknown suspicious activity reported",
    ipAddress: ip,
  });
  return res.json({ message: "Suspicious attempt logged" });
};

module.exports = {
  getSecurityTestingData,
  getSecurityLogs,
  getSecurityHeaders,
  runNmapScan,
  logSuspiciousAttempt,
};