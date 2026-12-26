import { query } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { validLocation } from "@/lib/validate";

// GET /api/futsals/5?date=2026-12-25   futsal, prices and booked hours
export async function GET(req: Request, { params }: any) {
  const { id } = await params;
  const date = new URL(req.url).searchParams.get("date");

  const [futsal] = await query("SELECT * FROM futsals WHERE id = ?", [id]);
  if (!futsal) return Response.json({ error: "Futsal not found" }, { status: 404 });

  const prices = await query("SELECT dow, price FROM pricing WHERE futsal_id = ? ORDER BY dow", [id]);
  const booked = await query(
    "SELECT id, user_id, start_hour FROM bookings WHERE futsal_id = ? AND play_date = ?",
    [id, date]
  );
  return Response.json({ futsal, prices, booked });
}

// PUT /api/futsals/5   owner updates address, location and prices
export async function PUT(req: Request, { params }: any) {
  const { id } = await params;
  const { address, lat, lng, prices } = await req.json();

  const user = await getUser();
  const [futsal] = await query("SELECT * FROM futsals WHERE id = ?", [id]);
  if (!user || futsal?.owner_id !== user.id)
    return Response.json({ error: "Not allowed." }, { status: 403 });
  if (!validLocation(lat, lng))
    return Response.json({ error: "Enter a valid latitude and longitude." }, { status: 400 });
  if (prices.some((p: any) => !(Number(p.price) > 0)))
    return Response.json({ error: "Every price must be more than 0." }, { status: 400 });

  await query("UPDATE futsals SET address = ?, lat = ?, lng = ? WHERE id = ?", [address, lat, lng, id]);
  for (const p of prices)
    await query("UPDATE pricing SET price = ? WHERE futsal_id = ? AND dow = ?", [p.price, id, p.dow]);
  return Response.json({ ok: true });
}
