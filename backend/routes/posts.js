const path = require("path");
const express = require("express");
const multer = require("multer");
const { requireBasicAuth } = require("../middleware/basicAuth");
const {
  getPosts,
  createPost,
  likePost,
  addComment,
  getComments,
  updatePost,
  deletePost
} = require("../controllers/postsController");

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "..", "uploads"));
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || ".jpg";
    const stamp = Date.now();
    const safeBase = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9_-]/g, "");
    cb(null, `${safeBase || "image"}-${stamp}${ext}`);
  }
});

const upload = multer({ storage });

router.get("/", getPosts);
router.post("/", upload.single("image"), createPost);
router.post("/:id/like", likePost);
router.post("/:id/comment", addComment);
router.get("/:id/comments", getComments);
router.put("/:id", updatePost);
router.delete("/:id", deletePost);

module.exports = router;
