import { getUser } from "@/lib/auth";

// GET /api/me   who is logged in?
export async function GET() {
  const user = await getUser();
  return Response.json(user && { id: user.id, name: user.name, role: user.role });
}
