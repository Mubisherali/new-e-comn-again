import { getServerSession } from "next-auth";
import { connectDB } from "@/lib/mongodb";
import Order from "@/models/Order";
import { authOptions } from "../../auth/[...nextauth]/route";

// ============================================
// GET: Get all orders (Admin only)
// ============================================
export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return Response.json(
        {
          success: false,
          message: "Please login first",
        },
        { status: 401 }
      );
    }

    if (session.user.role !== "admin") {
      return Response.json(
        {
          success: false,
          message: "Access denied. Admin only.",
        },
        { status: 403 }
      );
    }

    await connectDB();

    const orders = await Order.find({})
      .sort({ createdAt: -1 })
      .populate({
        path: "items.product",
        select: "name thumbnail price",
      })
      .populate({
        path: "user",
        select: "name email",
      });

    return Response.json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    console.error("Get all orders error:", error);
    return Response.json(
      {
        success: false,
        message: error.message || "Something went wrong",
      },
      { status: 500 }
    );
  }
}