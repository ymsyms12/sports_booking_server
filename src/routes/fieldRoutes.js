const express = require("express");
const router = express.Router();
const { verifyToken } = require("../middlewares/authMiddleware");
const { authorizeRoles } = require("../middlewares/roleMiddleware");
const { addField, getAllFields, updateField, deleteField } = require("../controllers/fieldController");

router.use(verifyToken);

// إضافة ملعب (Super Admin فقط)
router.post("/", authorizeRoles(["superadmin"]), addField);

// جلب كل الملاعب
router.get("/", authorizeRoles(["superadmin","admin","user"]), getAllFields);

// تعديل ملعب (Super Admin فقط)
router.put("/:id", authorizeRoles(["superadmin"]), updateField);

// حذف ملعب (Super Admin فقط)
router.delete("/:id", authorizeRoles(["superadmin"]), deleteField);

module.exports = router;
