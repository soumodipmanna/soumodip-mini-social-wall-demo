const express = require("express");
const { requireBasicAuth } = require("../middleware/basicAuth");

const router = express.Router();

router.get("/check", requireBasicAuth, (req, res) => {
  res.json({ status: "ok" });
});

module.exports = router;
