import { query } from "@/lib/db";
import { checkPassword, getUser, logout } from "@/lib/auth";

// DELETE /api/account   delete my own account
export async function DELETE(req: Request) {
  const user = await getUser();
  if (!user) return Response.json({ error: "Please log in." }, { status: 401 });

  const { password } = await req.json();
  if (!checkPassword(password, user.password_hash))
    return Response.json({ error: "Password is incorrect." }, { status: 403 });

  // ON DELETE CASCADE also removes the futsal, its prices and its bookings
  await query("DELETE FROM users WHERE id = ?", [user.id]);
  await logout();
  return Response.json({ ok: true });
}
