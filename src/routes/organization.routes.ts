import { Router } from "express";
import * as organizationController from "../controllers/organization.controller.js";
import * as projects from "../controllers/project.controller.js";
import * as tasks from "../controllers/task.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { requireRole } from "../middleware/role.middleware.js";
import * as comments from "../controllers/comment.controller.js";
import * as activities from "../controllers/activity.controller.js";
import * as attachments from "../controllers/attachment.controller.js";
import { upload } from "../middleware/upload.middleware.js";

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

const commentPath = `${taskPath}/:taskId/comments`;

organizationRoutes.post(commentPath, anyMember, comments.create);
organizationRoutes.get(commentPath, anyMember, comments.list);
organizationRoutes.delete(`${commentPath}/:commentId`, anyMember, comments.remove);

organizationRoutes.get(`${taskPath}/:taskId/activities`, anyMember, activities.list);

const filePath = `${taskPath}/:taskId/attachments`;
const { checkTask } = attachments;

organizationRoutes.post(filePath, anyMember, checkTask, upload.single("file"), attachments.create);
organizationRoutes.get(filePath, anyMember, checkTask, attachments.list);
organizationRoutes.get(`${filePath}/:fileId`, anyMember, checkTask, attachments.download);
organizationRoutes.delete(`${filePath}/:fileId`, anyMember, checkTask, attachments.remove);