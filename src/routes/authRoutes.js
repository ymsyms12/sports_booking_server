const express = require("express");
const router = express.Router();
const { register, login } = require("../controllers/authController");

// التسجيل
router.post("/register", register);

// تسجيل الدخول
router.post("/login", login);

module.exports = router;
