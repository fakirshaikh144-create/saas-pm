import express from "express";

const app = express();
const PORT = 3000;

app.use(express.json()); // lets the server read JSON sent to it

app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});