const { body, validationResult } = require("express-validator");

const validateLogin = [
  body("email").isEmail().withMessage("Valid email required"),
  body("password").isLength({ min: 6 }).withMessage("Password min 6 chars"),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    return next();
  },
];

const isValidTimestamp = (v) => !Number.isNaN(new Date(v).getTime());

const validateAttendanceEntry = [
  body("studentId").trim().isInt({ min: 1 }).withMessage("studentId must be numeric"),
  body("deviceId").trim().isLength({ min: 3 }).withMessage("deviceId required"),
  body("timestamp").custom(isValidTimestamp).withMessage("timestamp must be valid datetime"),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    return next();
  },
];

const validateAttendanceUpdate = [
  body("id").trim().isInt({ min: 1 }).withMessage("id must be numeric"),
  body("studentId").trim().isInt({ min: 1 }).withMessage("studentId must be numeric"),
  body("deviceId").trim().isLength({ min: 3 }).withMessage("deviceId required"),
  body("timestamp").custom(isValidTimestamp).withMessage("timestamp must be valid datetime"),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    return next();
  },
];

module.exports = { validateLogin, validateAttendanceEntry, validateAttendanceUpdate };
