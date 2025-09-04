const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const authRoutes = require("./routes/auth");
const userRoutes = require("./routes/userRoutes");
const fieldRoutes = require("./routes/fieldRoutes");
const bookingRoutes = require("./routes/bookingRoutes");

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

// اختبار سريع أن السيرفر شغال
app.get("/", (req, res) => res.json({ status: "OK", message: "Sports Booking API" }));

// مسارات الـ API
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/fields", fieldRoutes); 
app.use("/api/bookings", bookingRoutes);

// البورت يُحدد من البيئة أو 5000
const PORT = process.env.PORT || 5000;

// ربط قاعدة البيانات وتشغيل السيرفر
connectDB()
  .then(() => app.listen(PORT, () => console.log(`Server running on port ${PORT}`)))
  .catch(err => {
    console.error("DB connection failed:", err.message);
    process.exit(1);
  });
