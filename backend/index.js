require("dotenv").config();

const path = require("path");
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const postsRoutes = require("./routes/posts");
const authRoutes = require("./routes/auth");

const app = express();
const port = process.env.PORT || 4000;

app.use(cors());
app.use(morgan("dev"));
app.use(express.json());

const uploadsDir = path.join(__dirname, "uploads");
app.use("/uploads", express.static(uploadsDir));

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/posts", postsRoutes);
app.use("/auth", authRoutes);

app.use((err, req, res, next) => {
  const status = err.status || 500;
  res.status(status).json({ error: err.message || "Server error" });
});

app.listen(port, () => {
  console.log(`MiniSocialWall API running on http://localhost:${port}`);
});
