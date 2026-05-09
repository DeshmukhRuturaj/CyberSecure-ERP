const jwt = require("jsonwebtoken");

const generateToken = (payload) =>
  jwt.sign(payload, process.env.JWT_SECRET || "demo_secret", {
    expiresIn: process.env.JWT_EXPIRES_IN || "15m",
  });

const sanitizeString = (value) => {
  if (typeof value !== "string") return value;
  return value.replace(/[<>"'`]/g, "");
};

const escapeHtml = (value) => {
  if (typeof value !== "string") return value;
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
};

// Detect common SQL injection patterns in input
const containsSqlInjection = (value) => {
  if (typeof value !== "string") return false;
  const patterns = ["'", "--", "#", "OR 1=1", "or 1=1", "1=1", "DROP ", "UNION "];
  return patterns.some((p) => value.includes(p));
};

module.exports = { generateToken, sanitizeString, escapeHtml, containsSqlInjection };
