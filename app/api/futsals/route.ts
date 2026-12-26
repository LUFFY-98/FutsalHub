import { query } from "@/lib/db";
import { getUser } from "@/lib/auth";

// GET /api/futsals          all futsals with weekday and weekend price
// GET /api/futsals?mine=1   only the futsal of the logged-in owner
export async function GET(req: Request) {
  const mine = new URL(req.url).searchParams.get("mine");

  if (mine) {
    const user = await getUser();
    if (user?.role !== "owner")
      return Response.json({ error: "Please log in with an owner account." }, { status: 403 });
    const [futsal] = await query("SELECT * FROM futsals WHERE owner_id = ?", [user.id]);
    if (!futsal) return Response.json({ error: "No futsal found." }, { status: 404 });
    const prices = await query("SELECT dow, price FROM pricing WHERE futsal_id = ? ORDER BY dow", [futsal.id]);
    return Response.json({ futsal, prices });
  }

  // Monday (1) is shown as the weekday price, Saturday (6) as the weekend price
  const futsals = await query(
    `SELECT futsals.*, weekday.price AS weekday_price, weekend.price AS weekend_price
     FROM futsals
     LEFT JOIN pricing AS weekday ON weekday.futsal_id = futsals.id AND weekday.dow = 1
     LEFT JOIN pricing AS weekend ON weekend.futsal_id = futsals.id AND weekend.dow = 6
     ORDER BY futsals.name`
  );
  return Response.json(futsals);
}
