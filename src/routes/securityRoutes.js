const express = require("express");
const {
  getSecurityTestingData,
  getSecurityLogs,
  getSecurityHeaders,
  runNmapScan,
  logSuspiciousAttempt,
} = require("../controllers/securityController");
const { authenticateJWT, authorizeRoles } = require("../middleware/authMiddleware");
const router = express.Router();

router.get("/testing", getSecurityTestingData);
router.post("/suspicious", logSuspiciousAttempt);
router.get("/logs", authenticateJWT, authorizeRoles("admin"), getSecurityLogs);
router.get("/headers", getSecurityHeaders);
router.get("/nmap-scan", authenticateJWT, authorizeRoles("admin"), runNmapScan);

module.exports = router;
