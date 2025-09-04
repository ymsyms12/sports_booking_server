const express = require("express");
const router = express.Router();
const { register, login } = require("../controllers/authController");

const { verifyToken } = require("../middlewares/authMiddleware");
console.log("Loading auth.js...");


console.log("verifyToken loaded:", verifyToken);

const { authorizeRoles } = require("../middlewares/roleMiddleware");

// تسجيل مستخدم جديد
router.post("/register", register);

// تسجيل الدخول
router.post("/login", login);

// إنشاء Admin (Super Admin فقط)
router.post("/create-admin", verifyToken, authorizeRoles(["superadmin"]), async (req, res) => {
  const { name, email, password, lang = "en" } = req.body;
  try {
    const User = require("../models/User");
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: lang === "ar" ? "البريد الإلكتروني موجود بالفعل" : "Email already exists" });

    const admin = await User.create({ name, email, password, role: "admin" });
    res.status(201).json({ message: lang === "ar" ? "تم إنشاء المدير بنجاح" : "Admin created successfully", admin });
  } catch (error) {
    res.status(500).json({ message: lang === "ar" ? "خطأ في السيرفر" : "Server error", error });
  }
});

module.exports = router;
