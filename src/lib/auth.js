import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

// ✅ Server-only function to get session
export async function getAuthSession() {
  return await getServerSession(authOptions);
}