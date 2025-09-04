// src/routes/bookingRoutes.js
const express = require("express");
const router = express.Router();
const { verifyToken } = require("../middlewares/authMiddleware");
const { authorizeRoles } = require("../middlewares/roleMiddleware");
const {
  createBooking,
  getUserBookings,
  getAllBookings,
  updateBookingStatus,
  deleteBooking,
} = require("../controllers/bookingController");
const Booking = require("../models/Booking");

// إنشاء حجز (User فقط)
router.post("/", verifyToken, authorizeRoles(["user"]), createBooking);

// جلب حجوزات المستخدم (User فقط)
router.get("/my", verifyToken, authorizeRoles(["user"]), getUserBookings);

// جلب كل الحجوزات (Admin / Super Admin)
router.get("/", verifyToken, authorizeRoles(["admin", "superadmin"]), getAllBookings);

// تعديل حالة الحجز فقط (Admin / Super Admin)
router.put("/:id", verifyToken, authorizeRoles(["admin", "superadmin"]), updateBookingStatus);

// تعديل بيانات الحجز بالكامل (Admin / Super Admin)
router.put(
  "/edit/:id",
  verifyToken,
  authorizeRoles(["admin", "superadmin"]),
  async (req, res) => {
    const { id } = req.params;
    const { field, date, startTime, endTime, lang = "en" } = req.body;

    try {
      const booking = await Booking.findById(id);
      if (!booking) {
        return res.status(404).json({
          success: false,
          message: lang === "ar" ? "الحجز غير موجود" : "Booking not found",
        });
      }

      // تحديث الحقول المطلوبة
      booking.field = field || booking.field;
      booking.date = date || booking.date;
      booking.startTime = startTime || booking.startTime;
      booking.endTime = endTime || booking.endTime;

      await booking.save();

      const updatedBooking = await Booking.findById(id)
        .populate("field")
        .populate("user", "name email role");

      res.json({
        success: true,
        message: lang === "ar" ? "تم تعديل الحجز بنجاح" : "Booking updated successfully",
        booking: updatedBooking,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: lang === "ar" ? "خطأ في السيرفر" : "Server error",
        error: error.message,
      });
    }
  }
);

// حذف الحجز (Super Admin فقط)
router.delete("/:id", verifyToken, authorizeRoles(["superadmin"]), deleteBooking);

module.exports = router;
