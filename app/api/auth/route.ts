import { db, query } from "@/lib/db";
import { checkPassword, hashPassword, login, logout } from "@/lib/auth";
import { validLocation, validPassword } from "@/lib/validate";

// POST /api/auth   action = "register", "login" or "logout"
export async function POST(req: Request) {
  const data = await req.json();

  if (data.action === "logout") {
    await logout();
    return Response.json({ ok: true });
  }

  if (data.action === "login") {
    const users = await query("SELECT * FROM users WHERE email = ?", [data.email]);
    const user = users[0];
    if (!user || !checkPassword(data.password, user.password_hash))
      return Response.json({ error: "Email or password is incorrect." }, { status: 401 });
    await login(user.id);
    return Response.json({ role: user.role });
  }

  return register(data);
}

async function register(data: any) {
  const { name, email, password, futsalName, address, lat, lng } = data;
  const role = data.role === "owner" ? "owner" : "player";

  if (!name || !email) return Response.json({ error: "Name and email are required." }, { status: 400 });
  if (!validPassword(password))
    return Response.json({ error: "Password does not follow the rules." }, { status: 400 });
  if (role === "owner" && !futsalName)
    return Response.json({ error: "Futsal name is required." }, { status: 400 });
  if (role === "owner" && !validLocation(lat, lng))
    return Response.json({ error: "Exact latitude and longitude are required." }, { status: 400 });

  // Transaction: save user + futsal + 7 prices together, or save nothing
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const [user]: any = await conn.query(
      "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)",
      [name, email, hashPassword(password), role]
    );

    if (role === "owner") {
      const [futsal]: any = await conn.query(
        "INSERT INTO futsals (owner_id, name, address, lat, lng) VALUES (?, ?, ?, ?, ?)",
        [user.insertId, futsalName, address, lat, lng]
      );
      for (let day = 0; day <= 6; day++) {
        const price = day === 0 || day === 6 ? 1400 : 1200; // weekend : weekday
        await conn.query("INSERT INTO pricing (futsal_id, dow, price) VALUES (?, ?, ?)", [futsal.insertId, day, price]);
      }
    }

    await conn.commit();
    await login(user.insertId);
    return Response.json({ role });
  } catch (e: any) {
    await conn.rollback();
    if (e.code === "ER_DUP_ENTRY")
      return Response.json({ error: "That email is already registered." }, { status: 409 });
    throw e;
  } finally {
    conn.release();
  }
}
