import { connectDB } from "@/lib/mongodb";
import Product from "@/models/Product";

// ============================================
// GET: Get related products by category
// ============================================
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const excludeId = searchParams.get("exclude");
    const limit = parseInt(searchParams.get("limit")) || 4;

    if (!category) {
      return Response.json(
        {
          success: false,
          message: "Category is required",
        },
        { status: 400 }
      );
    }

    await connectDB();

    const filter = { category };

    if (excludeId) {
      filter._id = { $ne: excludeId };
    }

    const products = await Product.find(filter)
      .limit(limit)
      .sort({ createdAt: -1 })
      .select("name thumbnail minPrice maxPrice");

    return Response.json({
      success: true,
      products,
      count: products.length,
    });
  } catch (error) {
    console.error("Related products error:", error);
    return Response.json(
      {
        success: false,
        message: error.message || "Something went wrong",
      },
      { status: 500 }
    );
  }
}