import { AppError } from "./AppError.js";

export function toId(value: unknown) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1 || id > 2147483647) throw new AppError(400, "invalid id");
  return id;
}