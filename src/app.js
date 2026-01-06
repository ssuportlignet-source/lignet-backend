const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const authRoutes = require("./routes/auth.routes");
const postsRoutes = require("./routes/posts"); // tu archivo posts.js
const usersRoutes = require("./routes/users"); // tu archivo users.js
const moderationRoutes = require("./routes/moderation.routes");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/posts", postsRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/moderation", moderationRoutes);

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("🟢 MongoDB conectado"))
  .catch((err) => console.error("🔴 Error MongoDB:", err));

module.exports = app;
