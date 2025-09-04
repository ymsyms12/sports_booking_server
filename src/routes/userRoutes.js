const express = require("express");
const router = express.Router();
const User = require("../models/User");

// ✅ راوت اختبار للتأكد أن المسار يعمل
router.get("/test", (req, res) => {
  res.json({ message: "✅ User routes are working" });
});

// جلب كل المستخدمين
router.get("/", async (req, res) => {
  try {
    const users = await User.find();
    res.json({ users });
  } catch (err) {
    res.status(500).json({ message: "حدث خطأ أثناء جلب المستخدمين", error: err.message });
  }
});

// جلب مستخدم واحد
router.get("/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "المستخدم غير موجود" });
    }
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "حدث خطأ أثناء جلب المستخدم", error: err.message });
  }
});

// تسجيل مستخدم جديد
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: "جميع الحقول مطلوبة / All fields are required" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "هذا البريد مستخدم مسبقاً / Email already in use" });
    }

    const user = new User({ name, email, password, role });
    await user.save();

    res.status(201).json({ message: "تم تسجيل المستخدم بنجاح / User registered successfully", user });
  } catch (err) {
    res.status(500).json({ message: "حدث خطأ أثناء التسجيل / Error registering user", error: err.message });
  }
});

// تسجيل الدخول
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "البريد وكلمة المرور مطلوبة / Email and password are required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "البريد أو كلمة المرور غير صحيحة / Invalid email or password" });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: "البريد أو كلمة المرور غير صحيحة / Invalid email or password" });
    }

    res.json({ message: "تم تسجيل الدخول بنجاح / User login successful", user });
  } catch (err) {
    res.status(500).json({ message: "حدث خطأ أثناء تسجيل الدخول / Error logging in", error: err.message });
  }
});

// تعديل مستخدم
router.put("/:id", async (req, res) => {
  try {
    const updates = req.body;
    const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!user) {
      return res.status(404).json({ message: "المستخدم غير موجود" });
    }
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "حدث خطأ أثناء تعديل المستخدم", error: err.message });
  }
});

// حذف مستخدم
router.delete("/:id", async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "المستخدم غير موجود" });
    }
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ message: "حدث خطأ أثناء حذف المستخدم", error: err.message });
  }
});

module.exports = router;
