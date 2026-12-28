import { getCurrentUser } from "@/lib/api/server";

export async function GET() {
  const user = await getCurrentUser();
  return Response.json(user);
}
