import { prisma } from "../config/prisma.js";
import { AppError } from "../utils/AppError.js";
import { requireProject } from "./project.service.js";
import { getRole } from "./organization.service.js";
import type { TaskQuery } from "../validators/task.validator.js";
import { describeChanges } from "./activity.service.js";
import { removeFile } from "./attachment.service.js";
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

export async function createTask(orgId: number, projectId: number, title: string,
  data: TaskInput, userId: number) {
  await requireProject(orgId, projectId);
  await checkAssignee(orgId, data.assignee_id);

  return prisma.$transaction(async (tx) => {
    const task = await tx.tasks.create({ data: { ...data, title, project_id: projectId } });
    await tx.activities.create({
      data: { task_id: task.id, user_id: userId, action: "created the task" },
    });
    return task;
  });
}

export async function listTasks(orgId: number, projectId: number, q: TaskQuery) {
  await requireProject(orgId, projectId);

  const where = {
    project_id: projectId,
    status: q.status,
    assignee_id: q.assigneeId,
    title: q.search ? { contains: q.search, mode: "insensitive" as const } : undefined,
  };

  const [tasks, total] = await prisma.$transaction([
    prisma.tasks.findMany({
      where,
      include: { users: { select: { name: true } } },
      orderBy: [{ [q.sort]: q.order }, { id: "asc" }],
      skip: (q.page - 1) * q.limit,
      take: q.limit,
    }),
    prisma.tasks.count({ where }),
  ]);

  return { data: tasks, page: q.page, limit: q.limit, total, totalPages: Math.ceil(total / q.limit) };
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
   const changes = describeChanges(task, data);

  return prisma.$transaction(async (tx) => {
    const updated = await tx.tasks.update({ where: { id: taskId }, data });
    await tx.activities.createMany({
      data: changes.map((action) => ({ task_id: taskId, user_id: userId, action })),
    });
    return updated;
  });
}

export async function deleteTask(orgId: number, projectId: number, taskId: number) {
  await requireProject(orgId, projectId);
  await findTask(projectId, taskId);

  const files = await prisma.attachments.findMany({ where: { task_id: taskId } });
  await prisma.tasks.delete({ where: { id: taskId } });
  await Promise.all(files.map((file) => removeFile(file.stored_name)));
}