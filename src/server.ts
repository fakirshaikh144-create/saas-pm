import express from "express";
import { pool } from "./db.js";

const app = express();
const PORT = 3000;

app.use(express.json());

app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

app.get("/organizations/:id/members", async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id)) {
    res.status(400).json({ error: "id must be a whole number" });
    return;
  }

  const result = await pool.query(
    `SELECT u.name, m.role
     FROM memberships m
     JOIN users u ON u.id = m.user_id
     WHERE m.organization_id = $1`,
    [id]
  );

  res.status(200).json(result.rows);
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});