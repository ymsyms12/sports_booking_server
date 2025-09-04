// src/middlewares/roleMiddleware.js

// دالة للتحقق من صلاحيات المستخدم
const authorizeRoles = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(403).json({ message: "Access denied: no user" });
    }

    // ✅ السماح دائماً للـ Super Admin بالدخول لأي Route
    if (req.user.role === "superadmin") {
      console.log("Superadmin bypass -> Access granted");
      return next();
    }

    // التحقق من أن دور المستخدم موجود في قائمة الأدوار المسموح بها
    if (!roles.includes(req.user.role)) {
      console.log(
        `Access denied! Required roles: ${roles}, but user role is: ${req.user.role}`
      );
      return res.status(403).json({ message: "Access denied" });
    }

    console.log(`Access granted for role: ${req.user.role}`);
    next();
  };
};

module.exports = { authorizeRoles };
