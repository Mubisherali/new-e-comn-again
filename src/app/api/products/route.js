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
        { success: false, message: "Please login to add product" },
        { status: 401 }
      );
    }

    if (session.user.role !== "admin") {
      return Response.json(
        { success: false, message: "Access denied. Admin only." },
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

    if (!name || !description || !category || !thumbnail) {
      return Response.json(
        {
          success: false,
          message: "Please provide: name, description, category, thumbnail",
        },
        { status: 400 }
      );
    }

    if (productType === "simple" || !productType) {
      if (
        price === undefined ||
        price === null ||
        stock === undefined ||
        stock === null
      ) {
        return Response.json(
          {
            success: false,
            message: "Price and stock are required for simple products",
          },
          { status: 400 }
        );
      }

      if (parseFloat(price) < 0 || parseInt(stock) < 0) {
        return Response.json(
          {
            success: false,
            message: "Price and stock cannot be negative",
          },
          { status: 400 }
        );
      }
    }

    if (productType === "variant" && (!variants || variants.length === 0)) {
      return Response.json(
        {
          success: false,
          message: "At least one variant is required for variant products",
        },
        { status: 400 }
      );
    }

    await connectDB();

    const thumbnailResult = await cloudinary.uploader.upload(thumbnail, {
      folder: "ecommerce/products/thumbnails",
    });

    const galleryUrls = [];

    if (gallery && gallery.length > 0) {
      for (const image of gallery) {
        const result = await cloudinary.uploader.upload(image, {
          folder: "ecommerce/products/gallery",
        });

        galleryUrls.push(result.secure_url);
      }
    }

    const productData = {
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

    if (productType === "simple" || !productType) {
      const productPrice = parseFloat(price);
      const productStock = parseInt(stock);

      productData.price = productPrice;
      productData.stock = productStock;
      productData.minPrice = productPrice;
      productData.maxPrice = productPrice;
      productData.attributes = {};
      productData.variants = [];
    } else if (productType === "variant") {
      const processedVariants = [];

      for (const variant of variants) {
        const variantImages = [];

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

      const prices = processedVariants.map((variant) => variant.price);

      productData.attributes = attributes || {};
      productData.variants = processedVariants;
      productData.minPrice = Math.min(...prices);
      productData.maxPrice = Math.max(...prices);
      productData.price = undefined;
      productData.stock = undefined;
    }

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
// GET: Products with advanced filtering
// ============================================

// ============================================
// GET: Products with advanced filtering
// ============================================

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);

    const search = searchParams.get("search")?.trim() || "";
    const categoryParam = searchParams.get("category") || "";
    const availability = searchParams.get("availability") || "all";
    const productType = searchParams.get("productType") || "all";
    const discounted = searchParams.get("discounted") === "true";
    const sort = searchParams.get("sort") || "newest";
    const exclude = searchParams.get("exclude") || "";

    const minPriceParam = searchParams.get("minPrice");
    const maxPriceParam = searchParams.get("maxPrice");
    const ratingParam = searchParams.get("rating");

    const hasPagination =
      searchParams.has("page") || searchParams.has("limit");

    const parsedPage = Number.parseInt(
      searchParams.get("page") || "1",
      10
    );

    const parsedLimit = Number.parseInt(
      searchParams.get("limit") || "12",
      10
    );

    const page = Number.isFinite(parsedPage)
      ? Math.max(1, parsedPage)
      : 1;

    const limit = hasPagination
      ? Math.min(
          48,
          Math.max(1, Number.isFinite(parsedLimit) ? parsedLimit : 12)
        )
      : 0;

    const minPrice =
      minPriceParam !== null && minPriceParam !== ""
        ? Number(minPriceParam)
        : null;

    const maxPrice =
      maxPriceParam !== null && maxPriceParam !== ""
        ? Number(maxPriceParam)
        : null;

    const rating =
      ratingParam !== null && ratingParam !== ""
        ? Number(ratingParam)
        : null;

    if (
      (minPrice !== null &&
        (!Number.isFinite(minPrice) || minPrice < 0)) ||
      (maxPrice !== null &&
        (!Number.isFinite(maxPrice) || maxPrice < 0))
    ) {
      return Response.json(
        {
          success: false,
          message: "Invalid price range.",
        },
        { status: 400 }
      );
    }

    if (
      minPrice !== null &&
      maxPrice !== null &&
      minPrice > maxPrice
    ) {
      return Response.json(
        {
          success: false,
          message: "Minimum price cannot exceed maximum price.",
        },
        { status: 400 }
      );
    }

    if (
      rating !== null &&
      (!Number.isFinite(rating) || rating < 0 || rating > 5)
    ) {
      return Response.json(
        {
          success: false,
          message: "Rating must be between 0 and 5.",
        },
        { status: 400 }
      );
    }

    const categories = categoryParam
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    const filter = {};

    // Search
    if (search) {
      const safeSearch = escapeRegex(search);

      filter.$or = [
        { name: { $regex: safeSearch, $options: "i" } },
        { description: { $regex: safeSearch, $options: "i" } },
        { tags: { $regex: safeSearch, $options: "i" } },
        { category: { $regex: safeSearch, $options: "i" } },
      ];
    }

    // Category
    if (categories.length > 0) {
      filter.category = { $in: categories };
    }

    // Exclude a product when requested by existing API consumers.
    if (exclude) {
      filter._id = { $ne: exclude };
    }

    // Product type
    if (["simple", "variant"].includes(productType)) {
      filter.productType = productType;
    }

    // Discount
    if (discounted) {
      filter.discount = { $gt: 0 };
    }

    // Rating
    if (rating !== null && rating > 0) {
      filter.rating = { $gte: rating };
    }

    const pipeline = [
      { $match: filter },

      // Calculate consistent stock and price values.
      {
        $addFields: {
          totalStock: {
            $cond: [
              { $eq: ["$productType", "variant"] },
              {
                $reduce: {
                  input: { $ifNull: ["$variants", []] },
                  initialValue: 0,
                  in: {
                    $add: [
                      "$$value",
                      { $ifNull: ["$$this.stock", 0] },
                    ],
                  },
                },
              },
              { $ifNull: ["$stock", 0] },
            ],
          },

          effectiveMinPrice: {
            $ifNull: ["$minPrice", { $ifNull: ["$price", 0] }],
          },

          effectiveMaxPrice: {
            $ifNull: ["$maxPrice", { $ifNull: ["$price", 0] }],
          },
        },
      },
    ];

    // Availability
    if (availability === "in-stock") {
      pipeline.push({
        $match: {
          totalStock: { $gt: 0 },
        },
      });
    } else if (availability === "out-of-stock") {
      pipeline.push({
        $match: {
          totalStock: { $lte: 0 },
        },
      });
    }

    // Price range:
    // A product matches if its price range overlaps
    // the selected minimum and maximum.
    if (minPrice !== null) {
      pipeline.push({
        $match: {
          effectiveMaxPrice: { $gte: minPrice },
        },
      });
    }

    if (maxPrice !== null) {
      pipeline.push({
        $match: {
          effectiveMinPrice: { $lte: maxPrice },
        },
      });
    }

    // Sorting
    const sortOptions = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      "price-low": { effectiveMinPrice: 1 },
      "price-high": { effectiveMinPrice: -1 },
      rating: { rating: -1, numReviews: -1 },
      name: { name: 1 },
    };

    pipeline.push({
      $sort: sortOptions[sort] || sortOptions.newest,
    });

    // Pagination and total count from the same filtered results.
    pipeline.push({
      $facet: {
        products: [
          ...(hasPagination
            ? [{ $skip: (page - 1) * limit }, { $limit: limit }]
            : []),

          {
            $project: {
              name: 1,
              description: 1,
              thumbnail: 1,

              minPrice: 1,
              maxPrice: 1,
              effectiveMinPrice: 1,
              effectiveMaxPrice: 1,
              displayPrice: "$effectiveMinPrice",

              category: 1,
              discount: 1,
              isFeatured: 1,

              variants: 1,
              attributes: 1,
              productType: 1,

              price: 1,
              stock: 1,
              totalStock: 1,

              rating: 1,
              numReviews: 1,
              tags: 1,
              createdAt: 1,
            },
          },
        ],

        metadata: [{ $count: "total" }],
      },
    });

    const [result] = await Product.aggregate(pipeline);

    const products = (result?.products || []).map((product) => ({
      ...product,
      _id: product._id.toString(),
    }));

    const total = result?.metadata?.[0]?.total || 0;

    return Response.json({
      success: true,
      count: products.length,
      total,
      page: hasPagination ? page : 1,
      limit: hasPagination ? limit : total,
      totalPages: hasPagination
        ? Math.ceil(total / limit)
        : 1,
      products,
    });
  } catch (error) {
    console.error("Products fetch error:", error);

    return Response.json(
      {
        success: false,
        message: error.message || "Failed to fetch products",
      },
      { status: 500 }
    );
  }
}