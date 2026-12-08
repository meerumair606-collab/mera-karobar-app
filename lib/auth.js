import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { getDb } from "@/lib/mongodb";
import bcrypt from "bcryptjs";

const JWT_SECRET = process.env.JWT_SECRET || "karrobar-secret-change-in-production";
const COOKIE_NAME = "karrobar_session";
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@karrobar.com";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin123";

export async function ensureAdminUser() {
  try {
    const db = await getDb();
    const existing = await db.collection("users").findOne({ email: ADMIN_EMAIL });
    if (!existing) {
      const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
      await db.collection("users").insertOne({
        email: ADMIN_EMAIL,
        password: passwordHash,
        role: "admin",
        name: "Administrator",
        createdAt: new Date(),
      });
    }
  } catch (error) {
    console.error("ensureAdminUser error:", error.message);
  }
}

export async function createSession(userId) {
  const token = jwt.sign({ userId }, JWT_SECRET, { expiresIn: "7d" });
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7,
    path: "/",
  });
}

export async function getSession() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    if (!token) return null;
    const decoded = jwt.verify(token, JWT_SECRET);
    return { userId: decoded.userId };
  } catch {
    return null;
  }
}

export async function destroySession() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function verifyPassword(plainPassword, hash) {
  return bcrypt.compare(plainPassword, hash);
}

export { JWT_SECRET };
