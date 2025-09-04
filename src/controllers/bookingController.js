// src/controllers/bookingController.js
const Booking = require("../models/Booking");

const getMessage = (lang, en, ar) => (lang === "ar" ? ar : en);

// إنشاء حجز (User / Admin / Super Admin)
const createBooking = async (req, res) => {
  const { field, date, startTime, endTime, lang = "en" } = req.body;

  try {
    // تحقق من وجود حجز متداخل لنفس الملعب والتاريخ
    const conflictingBooking = await Booking.findOne({
      field,
      date,
      $or: [
        { startTime: { $lt: endTime, $gte: startTime } },
        { endTime: { $gt: startTime, $lte: endTime } },
        { startTime: { $lte: startTime }, endTime: { $gte: endTime } },
      ],
    });

    if (conflictingBooking) {
      return res.status(400).json({
        success: false,
        message: getMessage(
          lang,
          "The booking time conflicts with an existing booking",
          "وقت الحجز يتعارض مع حجز موجود مسبقًا"
        ),
      });
    }

    const booking = await Booking.create({
      field,
      user: req.user._id,
      date,
      startTime,
      endTime,
    });

    res.status(201).json({
      success: true,
      message: getMessage(
        lang,
        "Booking created successfully",
        "تم إنشاء الحجز بنجاح"
      ),
      booking,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: getMessage(lang, "Server error", "خطأ في السيرفر"),
      error: error.message,
    });
  }
};

// جلب حجوزات المستخدم
const getUserBookings = async (req, res) => {
  const lang = req.query.lang || "en";
  try {
    const bookings = await Booking.find({ user: req.user._id }).populate("field");
    res.json({
      success: true,
      message: getMessage(
        lang,
        "Bookings fetched successfully",
        "تم جلب الحجوزات بنجاح"
      ),
      bookings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: getMessage(lang, "Server error", "خطأ في السيرفر"),
      error: error.message,
    });
  }
};

// جلب كل الحجوزات (Admin / Super Admin)
const getAllBookings = async (req, res) => {
  const lang = req.query.lang || "en";
  try {
    const bookings = await Booking.find()
      .populate("field")
      .populate("user", "name email role");
    res.json({
      success: true,
      message: getMessage(
        lang,
        "All bookings fetched successfully",
        "تم جلب كل الحجوزات بنجاح"
      ),
      bookings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: getMessage(lang, "Server error", "خطأ في السيرفر"),
      error: error.message,
    });
  }
};

// تعديل حالة الحجز
const updateBookingStatus = async (req, res) => {
  const { id } = req.params;
  const { status, lang = "en" } = req.body;
  try {
    const booking = await Booking.findById(id);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: getMessage(lang, "Booking not found", "الحجز غير موجود"),
      });
    }

    booking.status = status || booking.status;
    await booking.save();

    const updatedBooking = await Booking.findById(id)
      .populate("field")
      .populate("user", "name email role");

    res.json({
      success: true,
      message: getMessage(
        lang,
        "Booking status updated successfully",
        "تم تعديل حالة الحجز بنجاح"
      ),
      booking: updatedBooking,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: getMessage(lang, "Server error", "خطأ في السيرفر"),
      error: error.message,
    });
  }
};

// حذف حجز (Super Admin فقط) مع تتبع المشكلة
const deleteBooking = async (req, res) => {
  const { id } = req.params;
  const lang = req.query.lang || "en";
  console.log("Attempting to delete booking ID:", id, "by user:", req.user._id, "role:", req.user.role);

  try {
    const booking = await Booking.findById(id);
    if (!booking) {
      console.log("Booking not found");
      return res.status(404).json({
        success: false,
        message: getMessage(lang, "Booking not found", "الحجز غير موجود"),
      });
    }

    await booking.deleteOne();
    console.log("Booking deleted successfully");

    res.json({
      success: true,
      message: getMessage(
        lang,
        "Booking deleted successfully",
        "تم حذف الحجز بنجاح"
      ),
    });
  } catch (error) {
    console.error("Error deleting booking:", error);
    res.status(500).json({
      success: false,
      message: getMessage(lang, "Server error", "خطأ في السيرفر"),
      error: error.message,
    });
  }
};

module.exports = {
  createBooking,
  getUserBookings,
  getAllBookings,
  updateBookingStatus,
  deleteBooking,
};
