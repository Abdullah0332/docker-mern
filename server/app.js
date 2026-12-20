const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const Post = require("./models/post");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => {
  const connected = mongoose.connection.readyState === 1;
  res.status(connected ? 200 : 503).json({ status: connected ? "ok" : "unavailable" });
});

app.get("/api/posts", async (req, res) => {
  const posts = await Post.find({}).sort({ createdAt: 1, _id: 1 });
  res.json(posts);
});

app.post("/api/posts", async (req, res) => {
  const post = await Post.create({ content: req.body?.content });
  res.status(201).json(post);
});

app.use((req, res) => {
  res.status(404).json({ message: "Not found" });
});

app.use((err, req, res, next) => {
  if (err instanceof mongoose.Error.ValidationError) {
    return res.status(400).json({ message: err.message });
  }
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Invalid JSON body" });
  }
  console.error(err);
  res.status(500).json({ message: "Internal server error" });
});

module.exports = app;
