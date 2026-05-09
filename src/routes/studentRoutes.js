const express = require("express");
const { getDashboard, updateProfile } = require("../controllers/studentController");
const { authenticateJWT, authorizeRoles } = require("../middleware/authMiddleware");
const router = express.Router();
router.get("/dashboard", authenticateJWT, authorizeRoles("student"), getDashboard);
router.put("/profile", authenticateJWT, authorizeRoles("student"), updateProfile);
module.exports = router;
