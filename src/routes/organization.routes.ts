import { Router } from "express";
import * as organizationController from "../controllers/organization.controller.js";

export const organizationRoutes = Router();

organizationRoutes.get("/:id/members", organizationController.getMembers);