const express = require("express");
const pool = require("../config/database");
const router = express.Router();

router.patch("/:id/resolve", async (req, res, next) => {
  try {
    const [result] = await pool.execute("UPDATE alerts SET resolved=1 WHERE id=?", [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ message: "Alert not found." });
    res.json({ message: "Alert marked as resolved." });
  } catch (e) { next(e); }
});

module.exports = router;
