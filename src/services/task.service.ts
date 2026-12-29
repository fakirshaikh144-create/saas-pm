import { prisma } from "../config/prisma.js";
import { AppError } from "../utils/AppError.js";
import { requireProject } from "./project.service.js";
import { getRole } from "./organization.service.js";

export type TaskInput = {
  title?: string;
  status?: string;
  assignee_id?: number | null;
  due_date?: Date | null;
};

async function checkAssignee(organizationId: number, userId?: number | null) {
  if (userId && !(await getRole(organizationId, userId))) {
    throw new AppError(400, "assignee is not a member of this company");
  }
}

async function findTask(projectId: number, taskId: number) {
  const task = await prisma.tasks.findFirst({ where: { id: taskId, project_id: projectId } });
  if (!task) throw new AppError(404, "task not found");
  return task;
}

export async function createTask(orgId: number, projectId: number, title: string, data: TaskInput) {
  await requireProject(orgId, projectId);
  await checkAssignee(orgId, data.assignee_id);
  return prisma.tasks.create({ data: { ...data, title, project_id: projectId } });
}

export async function listTasks(orgId: number, projectId: number) {
  await requireProject(orgId, projectId);
  return prisma.tasks.findMany({
    where: { project_id: projectId },
    include: { users: { select: { name: true } } }, // the assignee's name
    orderBy: { id: "asc" },
  });
}

export async function updateTask(
  orgId: number, projectId: number, taskId: number,
  data: TaskInput, userId: number, role: string
) {
  await requireProject(orgId, projectId);
  const task = await findTask(projectId, taskId);

  if (role === "EMPLOYEE") {
    const onlyStatus = Object.keys(data).every((key) => key === "status");
    if (task.assignee_id !== userId || !onlyStatus) throw new AppError(403, "not allowed");
  }

  await checkAssignee(orgId, data.assignee_id);
  return prisma.tasks.update({ where: { id: taskId }, data });
}

export async function deleteTask(orgId: number, projectId: number, taskId: number) {
  await requireProject(orgId, projectId);
  await findTask(projectId, taskId);
  await prisma.tasks.delete({ where: { id: taskId } });
}