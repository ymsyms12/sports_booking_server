const Field = require("../models/Field");

const getMessage = (lang, enMsg, arMsg) => lang === "ar" ? arMsg : enMsg;

// إضافة ملعب (Super Admin فقط)
const addField = async (req, res) => {
  const { name, location, pricePerHour, images = [], lang = "en" } = req.body;
  try {
    const field = await Field.create({ name, location, pricePerHour, images });
    res.status(201).json({ message: getMessage(lang, "Field added successfully", "تم إضافة الملعب بنجاح"), field });
  } catch (error) {
    res.status(500).json({ message: getMessage(lang, "Server error", "خطأ في السيرفر"), error });
  }
};

// جلب كل الملاعب
const getAllFields = async (req, res) => {
  const lang = req.query.lang || "en";
  try {
    const fields = await Field.find();
    res.json({ message: getMessage(lang, "Fields fetched successfully", "تم جلب الملاعب بنجاح"), fields });
  } catch (error) {
    res.status(500).json({ message: getMessage(lang, "Server error", "خطأ في السيرفر"), error });
  }
};

// تعديل ملعب (Super Admin فقط)
const updateField = async (req, res) => {
  const { id } = req.params;
  const { name, location, pricePerHour, images, lang = "en" } = req.body;
  try {
    const field = await Field.findById(id);
    if (!field) return res.status(404).json({ message: getMessage(lang, "Field not found", "الملعب غير موجود") });

    field.name = name || field.name;
    field.location = location || field.location;
    field.pricePerHour = pricePerHour || field.pricePerHour;
    field.images = images || field.images;

    await field.save();
    res.json({ message: getMessage(lang, "Field updated successfully", "تم تعديل الملعب بنجاح"), field });
  } catch (error) {
    res.status(500).json({ message: getMessage(lang, "Server error", "خطأ في السيرفر"), error });
  }
};

// حذف ملعب (Super Admin فقط)
const deleteField = async (req, res) => {
  const { id } = req.params;
  const lang = req.query.lang || "en";
  try {
    const field = await Field.findById(id);
    if (!field) return res.status(404).json({ message: getMessage(lang, "Field not found", "الملعب غير موجود") });

    await field.deleteOne();
    res.json({ message: getMessage(lang, "Field deleted successfully", "تم حذف الملعب بنجاح") });
  } catch (error) {
    res.status(500).json({ message: getMessage(lang, "Server error", "خطأ في السيرفر"), error });
  }
};

module.exports = { addField, getAllFields, updateField, deleteField };
