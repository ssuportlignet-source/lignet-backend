const router = require("express").Router();
const Post = require("../models/Post");
const auth = require("../middlewares/auth");

// Crear post
router.post("/", auth, async (req, res) => {
  try {
    const post = new Post({
      author: req.user._id,
      imageUrl: req.body.imageUrl,
      description: req.body.description || ""
    });
    await post.save();
    res.status(201).json(post);
  } catch (err) {
    res.status(500).json({ message: "Error al crear post" });
  }
});

// Obtener feed cronológico
router.get("/", async (req, res) => {
  try {
    const posts = await Post.find()
      .sort({ createdAt: -1 })
      .limit(20)
      .populate("author", "username profilePic");
    res.json(posts);
  } catch (err) {
    res.status(500).json({ message: "Error al obtener feed" });
  }
});

// Dar like
router.post("/:id/like", auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post no encontrado" });

    const hasLiked = post.likedBy.includes(req.user._id);
    if (hasLiked) return res.status(400).json({ message: "Ya le diste like a este post" });

    post.likes += 1;
    post.likedBy.push(req.user._id);
    await post.save();

    res.json({ message: "Like agregado", likes: post.likes });
  } catch (err) {
    res.status(500).json({ message: "Error al dar like" });
  }
});

// Quitar like
router.post("/:id/unlike", auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post no encontrado" });

    const hasLiked = post.likedBy.includes(req.user._id);
    if (!hasLiked) return res.status(400).json({ message: "No habías dado like" });

    post.likes -= 1;
    post.likedBy = post.likedBy.filter(u => !u.equals(req.user._id));
    await post.save();

    res.json({ message: "Like removido", likes: post.likes });
  } catch (err) {
    res.status(500).json({ message: "Error al quitar like" });
  }
});

// Posts de un usuario
router.get("/user/:username", async (req, res) => {
  try {
    const user = await require("../models/User").findOne({
      username: req.params.username.toLowerCase()
    });
    if (!user) return res.status(404).json({ message: "Usuario no encontrado" });

    const posts = await Post.find({ author: user._id })
      .sort({ createdAt: -1 });

    res.json(posts);
  } catch (err) {
    res.status(500).json({ message: "Error al obtener posts" });
  }
});


module.exports = router;
