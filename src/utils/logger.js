const path = require("path");
const fs = require("fs");
const winston = require("winston");

const logsDir = path.join(__dirname, "..", "..", "logs");
if (!fs.existsSync(logsDir)) fs.mkdirSync(logsDir);

const logger = winston.createLogger({
  level: "info",
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: path.join(logsDir, "app.log") }),
    new winston.transports.File({ filename: path.join(logsDir, "security.log"), level: "warn" }),
  ],
});

if (process.env.NODE_ENV !== "production") {
  logger.add(new winston.transports.Console({ format: winston.format.simple() }));
}

const httpLoggerStream = { write: (msg) => logger.info(msg.trim()) };

// Security-specific log helpers
const secLog = {
  loginSuccess: (email, ip) => logger.info({ event: "login_success", email, ip }),
  loginFailed: (email, ip) => logger.warn({ event: "login_failed", email, ip }),
  accountBlocked: (email, ip) => logger.warn({ event: "account_blocked", email, ip }),
  sqlInjection: (input, ip) => logger.warn({ event: "sql_injection_attempt", input, ip }),
  rateLimitHit: (ip) => logger.warn({ event: "rate_limit_triggered", ip }),
  nmapScan: (ip) => logger.info({ event: "nmap_scan_initiated", ip }),
};

module.exports = { logger, httpLoggerStream, secLog };
