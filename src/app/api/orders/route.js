import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";
import { connectDB } from "@/lib/mongodb";
import Order from "@/models/Order";
import { sendAdminNotification, sendOrderConfirmation } from "@/lib/email";

// ============================================
// POST: Create new order
// ============================================
export async function POST(request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return Response.json(
        {
          success: false,
          message: "Please login first",
        },
        { status: 401 },
      );
    }

    const {
      items,
      totalPrice,
      totalItems,
      shippingAddress,
      paymentMethod,
      status,
    } = await request.json();

    if (!items || items.length === 0) {
      return Response.json(
        {
          success: false,
          message: "At least one item is required",
        },
        { status: 400 },
      );
    }

    if (
      !shippingAddress ||
      !shippingAddress.fullName ||
      !shippingAddress.address
    ) {
      return Response.json(
        {
          success: false,
          message: "Shipping address is required",
        },
        { status: 400 },
      );
    }

    await connectDB();

    // ✅ Generate order number manually
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const random = Math.floor(1000 + Math.random() * 9000);
    const orderNumber = `ORD-${year}${month}${day}-${random}`;

    const order = await Order.create({
      user: session.user.id,
      items,
      totalPrice,
      totalItems,
      shippingAddress,
      paymentMethod: paymentMethod || "Cash on Delivery",
      status: status || "Pending",
      orderNumber, // ✅ Add the generated order number
    });
    Promise.all([
      sendOrderConfirmation(order).catch((err) =>
        console.error("Customer email failed:", err),
      ),
      sendAdminNotification(order).catch((err) =>
        console.error("Admin email failed:", err),
      ),
    ]);
    return Response.json(
      {
        success: true,
        message: "Order placed successfully",
        order,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Order creation error:", error);
    return Response.json(
      {
        success: false,
        message: error.message || "Something went wrong",
      },
      { status: 500 },
    );
  }
}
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
        { status: 401 },
      );
    }

    await connectDB();

    const orders = await Order.find({ user: session.user.id })
      .sort({ createdAt: -1 })
      .populate({
        path: "items.product",
        select: "name thumbnail category",
      });

    return Response.json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    console.error("Get orders error:", error);
    return Response.json(
      {
        success: false,
        message: error.message || "Something went wrong",
      },
      { status: 500 },
    );
  }
}
