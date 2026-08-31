import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";
import { connectDB } from "@/lib/mongodb";
import Product from "@/models/Product";
import cloudinary from "@/lib/cloudinary";

// ============================================
// POST: Create new product with variants (Admin only)
// ============================================
export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return Response.json(
        {
          success: false,
          message: "Please login to add product",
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

    const {
      name,
      description,
      category,
      thumbnail,
      gallery,
      attributes,
      variants,
      defaultVariant,
      discount,
      isFeatured,
      tags,
    } = await req.json();

    // Validation
    if (!name || !description || !category || !thumbnail) {
      return Response.json(
        {
          success: false,
          message: "Please provide: name, description, category, thumbnail",
        },
        { status: 400 }
      );
    }

    if (!variants || variants.length === 0) {
      return Response.json(
        {
          success: false,
          message: "At least one variant is required",
        },
        { status: 400 }
      );
    }

    await connectDB();

    // Upload thumbnail to Cloudinary
    const thumbnailResult = await cloudinary.uploader.upload(thumbnail, {
      folder: "ecommerce/products/thumbnails",
    });

    // Upload gallery images to Cloudinary
    const galleryUrls = [];
    if (gallery && gallery.length > 0) {
      for (const image of gallery) {
        const result = await cloudinary.uploader.upload(image, {
          folder: "ecommerce/products/gallery",
        });
        galleryUrls.push(result.secure_url);
      }
    }

    // Process variants
    const processedVariants = [];
    for (const variant of variants) {
      let variantImages = [];
      if (variant.images && variant.images.length > 0) {
        for (const image of variant.images) {
          const result = await cloudinary.uploader.upload(image, {
            folder: "ecommerce/products/variants",
          });
          variantImages.push(result.secure_url);
        }
      }

      processedVariants.push({
        attributes: variant.attributes || {},
        price: variant.price,
        stock: variant.stock || 0,
        sku: variant.sku || "",
        images: variantImages,
      });
    }

    // Calculate price range from variants
    const prices = processedVariants.map((v) => v.price);
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);

    // Create product
    const product = await Product.create({
      name,
      description,
      category,
      thumbnail: thumbnailResult.secure_url,
      gallery: galleryUrls,
      attributes: attributes || {},
      variants: processedVariants,
      defaultVariant: defaultVariant || 0,
      minPrice,
      maxPrice,
      discount: discount || 0,
      isFeatured: isFeatured || false,
      tags: tags || [],
      createdBy: session.user.id,
    });

    return Response.json(
      {
        success: true,
        message: "Product created successfully!",
        product,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Product creation error:", error);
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
// GET: Fetch all products with filters
// ============================================
// ============================================
// GET: Fetch all products with filters
// ============================================
export async function GET(request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || "";
    const category = searchParams.get("category") || "all";
    const sort = searchParams.get("sort") || "newest";
    const limit = parseInt(searchParams.get("limit")) || 0;
    const exclude = searchParams.get("exclude") || "";

    let filter = {};

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { tags: { $regex: search, $options: "i" } },
      ];
    }

    if (category && category !== "all") {
      filter.category = category;
    }

    if (exclude) {
      filter._id = { $ne: exclude };
    }

    let sortOption = {};
    switch (sort) {
      case "newest":
        sortOption = { createdAt: -1 };
        break;
      case "oldest":
        sortOption = { createdAt: 1 };
        break;
      case "price-low":
        sortOption = { minPrice: 1 };
        break;
      case "price-high":
        sortOption = { minPrice: -1 };
        break;
      case "name":
        sortOption = { name: 1 };
        break;
      default:
        sortOption = { createdAt: -1 };
    }

    let query = Product.find(filter)
      .sort(sortOption)
      .select("name thumbnail minPrice maxPrice category discount isFeatured variants"); // ✅ Include variants

    if (limit > 0) {
      query = query.limit(limit);
    }

    const products = await query;

    // ✅ Transform products to include total stock
    const transformedProducts = products.map((product) => {
      const productObj = product.toObject();
      
      // Calculate total stock from variants
      let totalStock = 0;
      if (productObj.variants && productObj.variants.length > 0) {
        totalStock = productObj.variants.reduce((sum, variant) => sum + (variant.stock || 0), 0);
      }
      
      return {
        ...productObj,
        totalStock, // ✅ Add total stock to response
      };
    });

    return Response.json({
      success: true,
      count: transformedProducts.length,
      products: transformedProducts,
    });
  } catch (error) {
    console.error("Products fetch error:", error);
    return Response.json(
      {
        success: false,
        message: error.message,
      },
      { status: 500 }
    );
  }
}