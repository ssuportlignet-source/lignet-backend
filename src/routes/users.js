const router = require("express").Router();
const User = require("../models/User");
const Post = require("../models/Post");
const auth = require("../middlewares/auth");

// Todos los usuarios
router.get("/", auth, async (req, res) => {
  try {
    const users = await User.find({}, "username profilePic bio role");
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: "Error al obtener usuarios" });
  }
});

// Perfil de usuario
router.get("/:username", auth, async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username.toLowerCase() }, "-password -email");
    if (!user) return res.status(404).json({ message: "Usuario no encontrado" });

    const postsCount = await Post.countDocuments({ author: user._id });

    res.json({
      username: user.username,
      profilePic: user.profilePic,
      bio: user.bio,
      role: user.role,
      followers: user.followers.length,
      following: user.following.length,
      postsCount
    });
  } catch (err) {
    res.status(500).json({ message: "Error al obtener perfil" });
  }
});

// Seguir / dejar de seguir
router.post("/:username/follow", auth, async (req, res) => {
  try {
    const target = await User.findOne({ username: req.params.username.toLowerCase() });
    if (!target) return res.status(404).json({ message: "Usuario no encontrado" });
    if (target._id.equals(req.user._id)) return res.status(400).json({ message: "No puedes seguirte a ti mismo" });

    target.followers = target.followers || [];
    req.user.following = req.user.following || [];

    const isFollowing = target.followers.includes(req.user._id);
    if (isFollowing) {
      target.followers = target.followers.filter(f => !f.equals(req.user._id));
      req.user.following = req.user.following.filter(f => !f.equals(target._id));
      await target.save();
      await req.user.save();
      return res.json({ message: `Has dejado de seguir a ${target.username}` });
    } else {
      target.followers.push(req.user._id);
      req.user.following.push(target._id);
      await target.save();
      await req.user.save();
      return res.json({ message: `Ahora sigues a ${target.username}` });
    }
  } catch (err) {
    res.status(500).json({ message: "Error al seguir / dejar de seguir" });
  }
});

// Editar perfil
router.put("/me", auth, async (req, res) => {
  try {
    const { profilePic, bio } = req.body;
    if (profilePic !== undefined) req.user.profilePic = profilePic;
    if (bio !== undefined) req.user.bio = bio;

    await req.user.save();
    res.json({ message: "Perfil actualizado" });
  } catch (err) {
    res.status(500).json({ message: "Error al editar perfil" });
  }
});

// Editar perfil (solo el propio usuario)
router.put("/:username", auth, async (req, res) => {
  try {
    if (req.params.username.toLowerCase() !== req.user.username) {
      return res.status(403).json({ message: "No autorizado" });
    }

    const { profilePic, bio } = req.body;

    if (profilePic !== undefined) req.user.profilePic = profilePic;
    if (bio !== undefined) req.user.bio = bio;

    await req.user.save();

    res.json({
      message: "Perfil actualizado",
      profilePic: req.user.profilePic,
      bio: req.user.bio
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error al actualizar perfil" });
  }
});


module.exports = router;
