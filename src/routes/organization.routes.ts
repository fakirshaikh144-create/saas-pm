import { Router } from "express";
import * as organizationController from "../controllers/organization.controller.js";
import * as projects from "../controllers/project.controller.js";
import * as tasks from "../controllers/task.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { requireRole } from "../middleware/role.middleware.js";

export const organizationRoutes = Router();

organizationRoutes.use(requireAuth);

const anyMember = requireRole("ADMIN", "MANAGER", "EMPLOYEE");
const leads = requireRole("ADMIN", "MANAGER");
const taskPath = "/:id/projects/:projectId/tasks";

organizationRoutes.post("/", organizationController.create);
organizationRoutes.get("/:id/members", anyMember, organizationController.getMembers);
organizationRoutes.post("/:id/members", requireRole("ADMIN"), organizationController.addMember);

organizationRoutes.post("/:id/projects", leads, projects.create);
organizationRoutes.get("/:id/projects", anyMember, projects.list);

organizationRoutes.post(taskPath, leads, tasks.create);
organizationRoutes.get(taskPath, anyMember, tasks.list);
organizationRoutes.patch(`${taskPath}/:taskId`, anyMember, tasks.update);
organizationRoutes.delete(`${taskPath}/:taskId`, leads, tasks.remove);