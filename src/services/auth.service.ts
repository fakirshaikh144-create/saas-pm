import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { pool } from "../config/db.js";
import { JWT_SECRET } from "../config/env.js";
import { AppError } from "../utils/AppError.js";

export async function signup(name: string, email: string, password: string) {
  const hash = await bcrypt.hash(password, 10);

  try {
    const result = await pool.query(
      `INSERT INTO users (name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, name, email`,
      [name, email.toLowerCase(), hash]
    );
    return result.rows[0];
  } catch (error: any) {
    if (error.code === "23505") throw new AppError(409, "email already registered");
    throw error;
  }
}

export async function login(email: string, password: string) {
  const result = await pool.query(
    "SELECT id, password_hash FROM users WHERE email = $1",
    [email.toLowerCase()]
  );
  const user = result.rows[0];

  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    throw new AppError(401, "wrong email or password");
  }

  return jwt.sign({}, JWT_SECRET, { subject: String(user.id), expiresIn: "1h" });
}

export async function getUser(id: number) {
  const result = await pool.query(
    "SELECT id, name, email FROM users WHERE id = $1",
    [id]
  );
  return result.rows[0];
}