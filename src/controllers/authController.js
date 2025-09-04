// src/controllers/authController.js
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const getMessage = (lang, en, ar) => (lang === "ar" ? ar : en);

const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: "30d" });
};

// تسجيل مستخدم جديد
const register = async (req, res) => {
  const { name, email, password, role = "user", lang = "en" } = req.body;
  try {
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({
        message: getMessage(lang, "Email already exists", "البريد الإلكتروني موجود بالفعل"),
      });
    }

    let finalRole = "user";
    if ((role === "admin" || role === "superadmin") && req.user?.role === "superadmin") {
      finalRole = role;
    }

    // 🔹 مافي أي Hash هنا - نخلي الـ pre("save") في الموديل يتولى التشفير
    const user = await User.create({ name, email, password, role: finalRole });

    res.status(201).json({
      message: getMessage(lang, "User registered successfully", "تم تسجيل المستخدم بنجاح"),
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
      token: generateToken(user._id, user.role),
      role: user.role,
    });
  } catch (error) {
    console.error("Register error:", error);
    res.status(500).json({
      message: getMessage(lang, "Server error", "خطأ في السيرفر"),
      error: error.message,
    });
  }
};

// تسجيل الدخول
const login = async (req, res) => {
  const { email, password, lang = "en" } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({
        message: getMessage(lang, "User not found", "المستخدم غير موجود"),
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({
        message: getMessage(lang, "Invalid credentials", "بيانات الدخول غير صحيحة"),
      });
    }

    res.status(200).json({
      message: getMessage(lang, "Login successful", "تم تسجيل الدخول بنجاح"),
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
      token: generateToken(user._id, user.role),
      role: user.role,
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({
      message: getMessage(lang, "Server error", "خطأ في السيرفر"),
      error: error.message,
    });
  }
};

module.exports = { register, login };
