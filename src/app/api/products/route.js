import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";
import { connectDB } from "@/lib/mongodb";
import Product from "@/models/Product";
import cloudinary from "@/lib/cloudinary";

// ============================================
// POST: Create new product (Admin only)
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
      productType,
      price,
      stock,
      attributes,
      variants,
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

    // ✅ Validate based on product type
    if (productType === "simple" || !productType) {
      if (price === undefined || price === null || stock === undefined || stock === null) {
        return Response.json(
          {
            success: false,
            message: "Price and stock are required for simple products",
          },
          { status: 400 }
        );
      }
      if (parseFloat(price) < 0) {
        return Response.json(
          {
            success: false,
            message: "Price cannot be negative",
          },
          { status: 400 }
        );
      }
      if (parseInt(stock) < 0) {
        return Response.json(
          {
            success: false,
            message: "Stock cannot be negative",
          },
          { status: 400 }
        );
      }
    }

    if (productType === "variant") {
      if (!variants || variants.length === 0) {
        return Response.json(
          {
            success: false,
            message: "At least one variant is required for variant products",
          },
          { status: 400 }
        );
      }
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

    // ✅ Build product data
    let productData = {
      name,
      description,
      category,
      thumbnail: thumbnailResult.secure_url,
      gallery: galleryUrls,
      productType: productType || "simple",
      discount: discount || 0,
      isFeatured: isFeatured || false,
      tags: tags || [],
      createdBy: session.user.id,
    };

    // ✅ Handle Simple Product
    if (productType === "simple" || !productType) {
      const productPrice = parseFloat(price);
      const productStock = parseInt(stock);

      productData.price = productPrice;
      productData.stock = productStock;
      productData.minPrice = productPrice;
      productData.maxPrice = productPrice;
      productData.attributes = {};
      productData.variants = [];
    }

    // ✅ Handle Variant Product
    else if (productType === "variant") {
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
          price: parseFloat(variant.price) || 0,
          stock: parseInt(variant.stock) || 0,
          sku: variant.sku || "",
          images: variantImages,
        });
      }

      // Calculate price range from variants
      const prices = processedVariants.map((v) => v.price);
      const minPrice = Math.min(...prices);
      const maxPrice = Math.max(...prices);

      productData.attributes = attributes || {};
      productData.variants = processedVariants;
      productData.minPrice = minPrice;
      productData.maxPrice = maxPrice;
      // ✅ Clear simple fields
      productData.price = undefined;
      productData.stock = undefined;
    }

    // Create product
    const product = await Product.create(productData);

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
        { category: { $regex: search, $options: "i" } },
      ];
    }

    if (category && category !== "all") {
      filter.category = category;
    }

    if (exclude) {
      filter._id = { $ne: exclude };
    }

    // 💡 Build the aggregation pipeline
    let pipeline = [{ $match: filter }];

    // 💡 If "newest" (default), we use $sample to randomly mix them up.
    // Otherwise, we apply the specific sort requested.
    if (sort === "newest") {
      // Grabs up to 100 random products matching the filter
      pipeline.push({ $sample: { size: 100 } });
    } else {
      let sortOption = {};
      switch (sort) {
        case "oldest": sortOption = { createdAt: 1 }; break;
        case "price-low": sortOption = { minPrice: 1 }; break;
        case "price-high": sortOption = { minPrice: -1 }; break;
        case "name": sortOption = { name: 1 }; break;
        default: sortOption = { _id: 1 };
      }
      pipeline.push({ $sort: sortOption });
    }

    // Apply limit if specified
    if (limit > 0) {
      pipeline.push({ $limit: limit });
    }

    // 💡 Project only the fields we need (same as .select())
    pipeline.push({
      $project: {
        name: 1,
        thumbnail: 1,
        minPrice: 1,
        maxPrice: 1,
        category: 1,
        discount: 1,
        isFeatured: 1,
        variants: 1,
        price: 1,
        stock: 1,
        productType: 1,
        totalStock: 1,
      }
    });

    const products = await Product.aggregate(pipeline);

    // ✅ Transform products for consistent frontend display
    // Note: aggregate returns raw objects, not Mongoose docs, so no toObject() needed.
    const transformedProducts = products.map((productObj) => {
      
      // ✅ Calculate total stock based on product type
      let totalStock = 0;
      if (productObj.productType === "variant" && productObj.variants?.length > 0) {
        totalStock = productObj.variants.reduce(
          (sum, variant) => sum + (variant.stock || 0),
          0
        );
      } else if (productObj.productType === "simple") {
        totalStock = productObj.stock || 0;
      }

      // ✅ Determine display price
      let displayPrice = productObj.minPrice || 0;
      if (productObj.productType === "simple") {
        displayPrice = productObj.price || 0;
      }

      return {
        ...productObj,
        _id: productObj._id.toString(), // Ensure ID is a string
        totalStock,
        displayPrice,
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