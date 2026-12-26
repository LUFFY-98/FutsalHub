import crypto from "crypto";
import { cookies } from "next/headers";
import { query } from "./db";

// ---- Password: we save "salt:hash", never the real password ----
export function hashPassword(password: string, salt = crypto.randomBytes(16).toString("hex")) {
  return salt + ":" + crypto.scryptSync(password, salt, 32).toString("hex");
}

export function checkPassword(password: string, saved: string) {
  const salt = saved.split(":")[0];
  return hashPassword(password, salt) === saved;
}

// ---- Login cookie: "userId.signature" ----
function sign(id: string) {
  return id + "." + crypto.createHmac("sha256", process.env.AUTH_SECRET || "dev-secret").update(id).digest("hex");
}

export async function login(id: number) {
  (await cookies()).set("session", sign(String(id)), { httpOnly: true });
}

export async function logout() {
  (await cookies()).delete("session");
}

// Returns the logged-in user, or null
export async function getUser() {
  const cookie = (await cookies()).get("session")?.value;
  if (!cookie) return null;
  const id = cookie.split(".")[0];
  if (sign(id) !== cookie) return null; // someone changed the cookie
  const users = await query("SELECT * FROM users WHERE id = ?", [id]);
  return users[0] || null;
}
