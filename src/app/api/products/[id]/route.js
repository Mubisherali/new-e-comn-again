import { connectDB } from "@/lib/mongodb";
import Product from "@/models/Product";
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/route";
import cloudinary from "@/lib/cloudinary";

// ============================================
// GET: Get single product by ID
// ============================================
export async function GET(request, { params }) {
  try {
    const { id } = await params;

    if (!id) {
      return Response.json(
        {
          success: false,
          message: "Product ID is required",
        },
        { status: 400 }
      );
    }

    await connectDB();

    const product = await Product.findById(id)
      .populate({
        path: "createdBy",
        select: "name email",
      });

    if (!product) {
      return Response.json(
        {
          success: false,
          message: "Product not found",
        },
        { status: 404 }
      );
    }

    return Response.json({
      success: true,
      product,
    });
  } catch (error) {
    console.error("Get product error:", error);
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
// PUT: Update product (Admin only)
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
          message: "Access denied. Admin only.",
        },
        { status: 403 }
      );
    }

    if (!id) {
      return Response.json(
        {
          success: false,
          message: "Product ID is required",
        },
        { status: 400 }
      );
    }

    const updates = await request.json();

    await connectDB();

    const product = await Product.findById(id);

    if (!product) {
      return Response.json(
        {
          success: false,
          message: "Product not found",
        },
        { status: 404 }
      );
    }

    const allowedFields = [
      "name",
      "description",
      "category",
      "thumbnail",
      "gallery",
      "attributes",
      "variants",
      "defaultVariant",
      "discount",
      "isFeatured",
      "tags",
    ];

    const filteredUpdates = {};

    for (const key of allowedFields) {
      if (updates[key] !== undefined) {
        filteredUpdates[key] = updates[key];
      }
    }

    // Upload new thumbnail if provided
    if (filteredUpdates.thumbnail && filteredUpdates.thumbnail.startsWith("data:image")) {
      const result = await cloudinary.uploader.upload(filteredUpdates.thumbnail, {
        folder: "ecommerce/products/thumbnails",
      });
      filteredUpdates.thumbnail = result.secure_url;
    }

    // Upload new gallery images if provided
    if (filteredUpdates.gallery && filteredUpdates.gallery.length > 0) {
      const galleryUrls = [];
      for (const image of filteredUpdates.gallery) {
        if (image.startsWith("data:image")) {
          const result = await cloudinary.uploader.upload(image, {
            folder: "ecommerce/products/gallery",
          });
          galleryUrls.push(result.secure_url);
        } else {
          galleryUrls.push(image);
        }
      }
      filteredUpdates.gallery = galleryUrls;
    }

    // Recalculate price range if variants changed
    if (filteredUpdates.variants) {
      const prices = filteredUpdates.variants.map((v) => v.price);
      filteredUpdates.minPrice = Math.min(...prices);
      filteredUpdates.maxPrice = Math.max(...prices);
    }

    const updatedProduct = await Product.findByIdAndUpdate(
      id,
      filteredUpdates,
      { new: true, runValidators: true }
    );

    return Response.json({
      success: true,
      message: "Product updated successfully",
      product: updatedProduct,
    });
  } catch (error) {
    console.error("Update product error:", error);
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
// DELETE: Delete product (Admin only)
// ============================================
export async function DELETE(request, { params }) {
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
          message: "Access denied. Admin only.",
        },
        { status: 403 }
      );
    }

    if (!id) {
      return Response.json(
        {
          success: false,
          message: "Product ID is required",
        },
        { status: 400 }
      );
    }

    await connectDB();

    const product = await Product.findById(id);

    if (!product) {
      return Response.json(
        {
          success: false,
          message: "Product not found",
        },
        { status: 404 }
      );
    }

    await Product.findByIdAndDelete(id);

    return Response.json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    console.error("Delete product error:", error);
    return Response.json(
      {
        success: false,
        message: error.message || "Something went wrong",
      },
      { status: 500 }
    );
  }
}