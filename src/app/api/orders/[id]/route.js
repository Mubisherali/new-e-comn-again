import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/route";
import { connectDB } from "@/lib/mongodb";
import Order from "@/models/Order";

// ============================================
// GET: Get single order by ID
// ============================================
export async function GET(request, { params }) {
  try {
    const { id } = await params;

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

    if (!id) {
      return Response.json(
        {
          success: false,
          message: "Order ID is required",
        },
        { status: 400 }
      );
    }

    await connectDB();

    const order = await Order.findOne({
      _id: id,
      user: session.user.id,
    }).populate({
      path: "items.product",
      select: "name thumbnail price",
    });

    if (!order) {
      return Response.json(
        {
          success: false,
          message: "Order not found",
        },
        { status: 404 }
      );
    }

    return Response.json({
      success: true,
      order,
    });
  } catch (error) {
    console.error("Get order error:", error);
    return Response.json(
      {
        success: false,
        message: error.message || "Something went wrong",
      },
      { status: 500 }
    );
  }
}

// ============================================
// PUT: Update order status (Admin only)
// ============================================
export async function PUT(request, { params }) {
  try {
    const { id } = await params;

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
          message: "Access Denied. Only Admin can update status",
        },
        { status: 403 }
      );
    }

    const { status } = await request.json();

    if (!status) {
      return Response.json(
        {
          success: false,
          message: "Status is required",
        },
        { status: 400 }
      );
    }

    const validStatuses = [
      "Pending",
      "Processing",
      "Shipped",
      "Delivered",
      "Cancelled",
    ];

    if (!validStatuses.includes(status)) {
      return Response.json(
        {
          success: false,
          message: "Invalid Status",
        },
        { status: 400 }
      );
    }

    if (!id) {
      return Response.json(
        {
          success: false,
          message: "Order ID is required",
        },
        { status: 400 }
      );
    }

    await connectDB();

    const order = await Order.findById(id);

    if (!order) {
      return Response.json(
        {
          success: false,
          message: "Order not found",
        },
        { status: 404 }
      );
    }

    order.status = status;
    await order.save();

    return Response.json({
      success: true,
      message: `Order status updated to ${status} successfully`,
      order,
    });
  } catch (error) {
    console.error("Update order error:", error);
    return Response.json(
      {
        success: false,
        message: error.message || "Something went wrong",
      },
      { status: 500 }
    );
  }
}