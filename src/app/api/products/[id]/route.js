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

    const product = await Product.findById(id).populate({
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

    // ✅ Convert Mongoose document to plain object with proper Map handling
    const productObj = product.toObject({
      getters: true,
      virtuals: true,
    });

    // ✅ Convert attributes Map to plain object
    if (productObj.attributes) {
      const attrs = productObj.attributes;
      if (typeof attrs === 'object' && attrs !== null) {
        // If it's a Map, convert to object
        if (attrs instanceof Map) {
          productObj.attributes = Object.fromEntries(attrs);
        }
      }
    }

    // ✅ Convert variants and their attributes Maps
    if (productObj.variants && productObj.variants.length > 0) {
      productObj.variants = productObj.variants.map((variant) => {
        const variantObj = { ...variant };
        
        // Convert variant attributes Map to plain object
        if (variantObj.attributes) {
          const attrs = variantObj.attributes;
          if (typeof attrs === 'object' && attrs !== null) {
            if (attrs instanceof Map) {
              variantObj.attributes = Object.fromEntries(attrs);
            }
          }
        }
        
        return variantObj;
      });
    }

    // Calculate total stock based on product type
    let totalStock = 0;
    if (productObj.productType === "variant" && productObj.variants?.length > 0) {
      totalStock = productObj.variants.reduce(
        (sum, variant) => sum + (variant.stock || 0),
        0
      );
    } else if (productObj.productType === "simple") {
      totalStock = productObj.stock || 0;
    }

    return Response.json({
      success: true,
      product: {
        ...productObj,
        totalStock,
      },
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
      "productType",
      "price",
      "stock",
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

    // Handle product type changes
    if (filteredUpdates.productType === "simple") {
      if (filteredUpdates.price !== undefined) {
        const price = parseFloat(filteredUpdates.price);
        filteredUpdates.minPrice = price;
        filteredUpdates.maxPrice = price;
      }
      filteredUpdates.variants = [];
      filteredUpdates.attributes = {};
    } else if (filteredUpdates.productType === "variant" && filteredUpdates.variants) {
      const prices = filteredUpdates.variants.map((v) => v.price);
      filteredUpdates.minPrice = Math.min(...prices);
      filteredUpdates.maxPrice = Math.max(...prices);
      filteredUpdates.price = undefined;
      filteredUpdates.stock = undefined;
    }

    const updatedProduct = await Product.findByIdAndUpdate(
      id,
      filteredUpdates,
      { new: true, runValidators: true }
    );

    // ✅ Convert the updated product to plain object with proper Map handling
    const updatedObj = updatedProduct.toObject({
      getters: true,
      virtuals: true,
    });

    // Convert attributes Map to plain object
    if (updatedObj.attributes) {
      const attrs = updatedObj.attributes;
      if (typeof attrs === 'object' && attrs !== null) {
        if (attrs instanceof Map) {
          updatedObj.attributes = Object.fromEntries(attrs);
        }
      }
    }

    // Convert variants and their attributes Maps
    if (updatedObj.variants && updatedObj.variants.length > 0) {
      updatedObj.variants = updatedObj.variants.map((variant) => {
        const variantObj = { ...variant };
        if (variantObj.attributes) {
          const attrs = variantObj.attributes;
          if (typeof attrs === 'object' && attrs !== null) {
            if (attrs instanceof Map) {
              variantObj.attributes = Object.fromEntries(attrs);
            }
          }
        }
        return variantObj;
      });
    }

    return Response.json({
      success: true,
      message: "Product updated successfully",
      product: updatedObj,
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