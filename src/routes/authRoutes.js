// authRoutes.js
const express = require("express");
const { login, logout } = require("../controllers/authController");
const { validateLogin } = require("../middleware/validation");
const router = express.Router();
router.post("/login", login);
router.post("/logout", logout);
module.exports = router;
