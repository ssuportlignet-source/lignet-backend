const router = require("express").Router();
const User = require("../models/User");
const Post = require("../models/Post");
const auth = require("../middlewares/auth");

// Middleware para verificar rol
function requireRole(roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: "No tienes permisos" });
    }
    next();
  };
}

// Borrar post
router.delete("/posts/:id", auth, requireRole(["admin", "moderator"]), async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post no encontrado" });

    await post.deleteOne();
    res.json({ message: "Post eliminado correctamente" });
  } catch (err) {
    res.status(500).json({ message: "Error del servidor" });
  }
});

// Banear usuario
router.post("/ban/:username", auth, requireRole(["admin", "moderator"]), async (req, res) => {
  try {
    const { reason } = req.body;
    const user = await User.findOne({ username: req.params.username });
    if (!user) return res.status(404).json({ message: "Usuario no encontrado" });

    user.banned = { isBanned: true, reason, moderator: req.user.username };
    await user.save();
    res.json({ message: `Usuario ${user.username} baneado correctamente` });
  } catch (err) {
    res.status(500).json({ message: "Error del servidor" });
  }
});

// Agregar moderador (solo admin)
router.post("/add-moderator/:username", auth, requireRole(["admin"]), async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username });
    if (!user) return res.status(404).json({ message: "Usuario no encontrado" });

    user.role = "moderator";
    await user.save();
    res.json({ message: `${user.username} ahora es moderador` });
  } catch (err) {
    res.status(500).json({ message: "Error del servidor" });
  }
});

module.exports = router;
