import { Router } from "express";
import * as organizationController from "../controllers/organization.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { requireRole } from "../middleware/role.middleware.js";

export const organizationRoutes = Router();

organizationRoutes.use(requireAuth); // every route below needs login

organizationRoutes.post("/", organizationController.create);
organizationRoutes.get("/:id/members", requireRole("ADMIN", "MANAGER", "EMPLOYEE"), organizationController.getMembers);
organizationRoutes.post("/:id/members", requireRole("ADMIN"), organizationController.addMember);