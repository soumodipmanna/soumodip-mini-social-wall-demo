const pool = require("../models/db");

async function getPosts(req, res, next) {
  try {
    const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
    const search = q ? `%${q}%` : null;
    const query = `
      SELECT p.id,
             p.username,
             p.text,
             p.image_url,
             p.likes,
             p.created_at,
             p.updated_at,
             COUNT(c.id)::int AS comments_count
      FROM posts p
      LEFT JOIN comments c ON c.post_id = p.id
      ${search ? "WHERE p.username ILIKE $1 OR p.text ILIKE $1" : ""}
      GROUP BY p.id
      ORDER BY p.created_at DESC;
    `;
    const params = search ? [search] : [];
    const { rows } = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    next(err);
  }
}

async function createPost(req, res, next) {
  try {
    const { username, text } = req.body;
    if (!username || !text) {
      return res.status(400).json({ error: "username and text are required" });
    }

    const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;
    const { rows } = await pool.query(
      `
      INSERT INTO posts (username, text, image_url)
      VALUES ($1, $2, $3)
      RETURNING id, username, text, image_url, likes, created_at, updated_at;
      `,
      [username.trim(), text.trim(), imageUrl]
    );

    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
}

async function likePost(req, res, next) {
  try {
    const postId = Number(req.params.id);
    if (!Number.isInteger(postId)) {
      return res.status(400).json({ error: "invalid post id" });
    }

    const { rows } = await pool.query(
      `
      UPDATE posts
      SET likes = likes + 1
      WHERE id = $1
      RETURNING id, likes;
      `,
      [postId]
    );

    if (!rows[0]) {
      return res.status(404).json({ error: "post not found" });
    }

    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
}

async function addComment(req, res, next) {
  try {
    const postId = Number(req.params.id);
    const { username, comment } = req.body;

    if (!Number.isInteger(postId)) {
      return res.status(400).json({ error: "invalid post id" });
    }

    if (!username || !comment) {
      return res.status(400).json({ error: "username and comment are required" });
    }

    const postExists = await pool.query("SELECT 1 FROM posts WHERE id = $1", [postId]);
    if (!postExists.rows[0]) {
      return res.status(404).json({ error: "post not found" });
    }

    const { rows } = await pool.query(
      `
      INSERT INTO comments (post_id, username, comment)
      VALUES ($1, $2, $3)
      RETURNING id, post_id, username, comment, created_at;
      `,
      [postId, username.trim(), comment.trim()]
    );

    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
}

async function getComments(req, res, next) {
  try {
    const postId = Number(req.params.id);
    if (!Number.isInteger(postId)) {
      return res.status(400).json({ error: "invalid post id" });
    }

    const { rows } = await pool.query(
      `
      SELECT id, post_id, username, comment, created_at
      FROM comments
      WHERE post_id = $1
      ORDER BY created_at ASC;
      `,
      [postId]
    );

    res.json(rows);
  } catch (err) {
    next(err);
  }
}

async function updatePost(req, res, next) {
  try {
    const postId = Number(req.params.id);
    const { text } = req.body;

    if (!Number.isInteger(postId)) {
      return res.status(400).json({ error: "invalid post id" });
    }

    if (!text) {
      return res.status(400).json({ error: "text is required" });
    }

    const { rows } = await pool.query(
      `
      UPDATE posts
      SET text = $2,
          updated_at = NOW()
      WHERE id = $1
      RETURNING id, username, text, image_url, likes, created_at, updated_at;
      `,
      [postId, text.trim()]
    );

    if (!rows[0]) {
      return res.status(404).json({ error: "post not found" });
    }

    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
}

async function deletePost(req, res, next) {
  try {
    const postId = Number(req.params.id);
    if (!Number.isInteger(postId)) {
      return res.status(400).json({ error: "invalid post id" });
    }

    const { rows } = await pool.query(
      `
      DELETE FROM posts
      WHERE id = $1
      RETURNING id;
      `,
      [postId]
    );

    if (!rows[0]) {
      return res.status(404).json({ error: "post not found" });
    }

    res.json({ id: rows[0].id });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getPosts,
  createPost,
  likePost,
  addComment,
  getComments,
  updatePost,
  deletePost
};
