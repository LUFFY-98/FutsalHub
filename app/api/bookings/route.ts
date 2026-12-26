import { query } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { dayOfWeek, getDate } from "@/lib/helpers";

// READ: GET /api/bookings   player: my bookings, owner: bookings on my futsal
export async function GET() {
  const user = await getUser();
  if (!user) return Response.json({ error: "Please log in." }, { status: 401 });

  const column = user.role === "owner" ? "futsals.owner_id" : "bookings.user_id";
  const bookings = await query(
    `SELECT bookings.*, futsals.name AS futsal, users.name AS player
     FROM bookings
     JOIN futsals ON futsals.id = bookings.futsal_id
     JOIN users ON users.id = bookings.user_id
     WHERE ${column} = ?
     ORDER BY play_date DESC, start_hour DESC`,
    [user.id]
  );
  return Response.json(bookings);
}

// CREATE: POST /api/bookings   player books a slot
export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return Response.json({ error: "Please log in as a player to book." }, { status: 401 });
  if (user.role !== "player") return Response.json({ error: "Owners cannot book." }, { status: 403 });

  const { futsalId, date, hour } = await req.json();
  if (!(date >= getDate(0) && date <= getDate(6) && hour >= 6 && hour <= 20))
    return Response.json({ error: "Invalid date or time." }, { status: 400 });

  // Price depends on the day of the week
  const [row] = await query("SELECT price FROM pricing WHERE futsal_id = ? AND dow = ?", [futsalId, dayOfWeek(date)]);
  if (!row) return Response.json({ error: "Futsal not found" }, { status: 404 });

  try {
    await query(
      "INSERT INTO bookings (futsal_id, user_id, play_date, start_hour, price) VALUES (?, ?, ?, ?, ?)",
      [futsalId, user.id, date, hour, row.price]
    );
    return Response.json({ ok: true });
  } catch (e: any) {
    // The UNIQUE key in the bookings table stops double booking
    if (e.code === "ER_DUP_ENTRY")
      return Response.json({ error: "That slot was just booked." }, { status: 409 });
    throw e;
  }
}

// DELETE: DELETE /api/bookings?id=3   player cancels own booking
export async function DELETE(req: Request) {
  const user = await getUser();
  if (!user) return Response.json({ error: "Please log in." }, { status: 401 });

  const id = new URL(req.url).searchParams.get("id");
  const result = await query(
    "DELETE FROM bookings WHERE id = ? AND user_id = ? AND play_date >= ?",
    [id, user.id, getDate(0)]
  );
  if (result.affectedRows === 0)
    return Response.json({ error: "Booking not found or already in the past." }, { status: 404 });
  return Response.json({ ok: true });
}
