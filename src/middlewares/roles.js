
// roles: array of allowed roles
// lang: optional, for future i18n support
const authorizeRoles = (roles, lang = "en") => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      const messages = {
        en: "You do not have permission to access this resource",
        ar: "ليس لديك صلاحية للوصول إلى هذا المورد"
      };
      return res.status(403).json({ message: messages[lang] || messages.en });
    }
    next();
  };
};

module.exports = { authorizeRoles };
