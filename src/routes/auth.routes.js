const express = require("express");
const router = express.Router();
const authController = require("../controllers/auth.controller");
const auth = require("../middlewares/auth");

router.post("/register", authController.register);
router.post("/login", authController.login);

// Obtener info del usuario logueado
router.get("/me", auth, (req, res) => {
  res.json({ message: "Acceso permitido", user: { username: req.user.username, role: req.user.role } });
});

module.exports = router;
