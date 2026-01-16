import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { User } from "../drizzle/schema";
import { getUserById } from "./db";

const JWT_SECRET = process.env.JWT_SECRET || "electro-pos-secret-key-change-in-production";
const COOKIE_NAME = "electro_pos_session";

export interface AuthSession {
  userId: number;
  role: string;
  restaurantId?: number | null;
}

export function generateToken(user: User): string {
  const payload: AuthSession = {
    userId: user.id,
    role: user.role,
    restaurantId: user.restaurantId,
  };
  
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

export function verifyToken(token: string): AuthSession | null {
  try {
    return jwt.verify(token, JWT_SECRET) as AuthSession;
  } catch {
    return null;
  }
}

export function setAuthCookie(res: Response, token: string) {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    path: "/",
  });
}

export function clearAuthCookie(res: Response) {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });
}

export async function getUserFromRequest(req: Request): Promise<User | null> {
  const token = req.cookies[COOKIE_NAME];
  
  if (!token) {
    return null;
  }
  
  const session = verifyToken(token);
  if (!session) {
    return null;
  }
  
  const user = await getUserById(session.userId);
  return user || null;
}

export { COOKIE_NAME };
