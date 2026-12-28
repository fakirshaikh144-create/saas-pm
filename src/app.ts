import express from "express";
import { authRoutes } from "./routes/auth.routes.js";
import { organizationRoutes } from "./routes/organization.routes.js";
import { me } from "./controllers/auth.controller.js";
import { requireAuth } from "./middleware/auth.middleware.js";
import { errorHandler } from "./middleware/error.middleware.js";

export const app = express();

app.use(express.json());

app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use("/auth", authRoutes);
app.use("/organizations", organizationRoutes);
app.get("/me", requireAuth, me);

app.use(errorHandler); // must be last