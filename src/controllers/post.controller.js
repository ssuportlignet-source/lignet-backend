const Post = require("../models/Post");

exports.createPost = async (req, res) => {
  try {
    const { imageUrl, description } = req.body;
    if (!imageUrl) return res.status(400).json({ message: "La imagen es obligatoria" });

    const newPost = new Post({ author: req.user._id, imageUrl, description });
    await newPost.save();

    res.status(201).json({ message: "Publicación creada", post: newPost });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error del servidor" });
  }
};
