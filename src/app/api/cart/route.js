import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";
import { connectDB } from "@/lib/mongodb";
import Cart from "@/models/Cart";
import Product from "@/models/Product";

// ============================================
// GET: Get user's cart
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

    await connectDB();

    let cart = await Cart.findOne({ user: session.user.id })
      .populate({
        path: "items.product",
        select: "name thumbnail category",
      });

    if (!cart) {
      // Create empty cart for user
      cart = await Cart.create({
        user: session.user.id,
        items: [],
        totalPrice: 0,
        totalItems: 0,
      });
    }

    return Response.json({
      success: true,
      cart,
    });
  } catch (error) {
    console.error("Get cart error:", error);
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
// POST: Add item to cart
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
        { status: 401 }
      );
    }

    const { productId, variant, quantity = 1 } = await request.json();

    if (!productId || !variant) {
      return Response.json(
        {
          success: false,
          message: "Product ID and variant are required",
        },
        { status: 400 }
      );
    }

    await connectDB();

    // Check if product exists
    const product = await Product.findById(productId);
    if (!product) {
      return Response.json(
        {
          success: false,
          message: "Product not found",
        },
        { status: 404 }
      );
    }

    // Find the variant and get price
    let variantPrice = 0;
    let variantFound = false;
    
    if (product.variants && product.variants.length > 0) {
      for (const v of product.variants) {
        // Compare variant attributes
        const match = Object.keys(variant).every(
          (key) => v.attributes && v.attributes.get(key) === variant[key]
        );
        if (match) {
          variantPrice = v.price;
          variantFound = true;
          break;
        }
      }
    }

    if (!variantFound) {
      return Response.json(
        {
          success: false,
          message: "Variant not found",
        },
        { status: 404 }
      );
    }

    // Get or create cart
    let cart = await Cart.findOne({ user: session.user.id });

    if (!cart) {
      cart = await Cart.create({
        user: session.user.id,
        items: [],
        totalPrice: 0,
        totalItems: 0,
      });
    }

    // Check if item already exists (same product + same variant)
    const existingItemIndex = cart.items.findIndex(
      (item) =>
        item.product.toString() === productId &&
        JSON.stringify(item.variant) === JSON.stringify(variant)
    );

    if (existingItemIndex > -1) {
      // Update existing item quantity
      cart.items[existingItemIndex].quantity += quantity;
    } else {
      // Add new item
      cart.items.push({
        product: productId,
        variant,
        quantity,
        price: variantPrice,
        productSnapshot: {
          name: product.name,
          thumbnail: product.thumbnail,
          category: product.category,
        },
      });
    }

    // Recalculate totals
    let totalPrice = 0;
    let totalItems = 0;
    for (const item of cart.items) {
      totalPrice += item.price * item.quantity;
      totalItems += item.quantity;
    }
    cart.totalPrice = totalPrice;
    cart.totalItems = totalItems;

    await cart.save();

    // Populate product details
    await cart.populate({
      path: "items.product",
      select: "name thumbnail category",
    });

    return Response.json({
      success: true,
      message: "Item added to cart",
      cart,
    });
  } catch (error) {
    console.error("Add to cart error:", error);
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
// PUT: Update item quantity in cart
// ============================================
export async function PUT(request) {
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

    const { productId, variant, quantity } = await request.json();

    if (!productId || !variant || quantity === undefined) {
      return Response.json(
        {
          success: false,
          message: "Product ID, variant, and quantity are required",
        },
        { status: 400 }
      );
    }

    if (quantity < 0) {
      return Response.json(
        {
          success: false,
          message: "Quantity cannot be negative",
        },
        { status: 400 }
      );
    }

    await connectDB();

    let cart = await Cart.findOne({ user: session.user.id });

    if (!cart) {
      return Response.json(
        {
          success: false,
          message: "Cart not found",
        },
        { status: 404 }
      );
    }

    const itemIndex = cart.items.findIndex(
      (item) =>
        item.product.toString() === productId &&
        JSON.stringify(item.variant) === JSON.stringify(variant)
    );

    if (itemIndex === -1) {
      return Response.json(
        {
          success: false,
          message: "Item not found in cart",
        },
        { status: 404 }
      );
    }

    if (quantity === 0) {
      // Remove item
      cart.items.splice(itemIndex, 1);
    } else {
      // Update quantity
      cart.items[itemIndex].quantity = quantity;
    }

    // Recalculate totals
    let totalPrice = 0;
    let totalItems = 0;
    for (const item of cart.items) {
      totalPrice += item.price * item.quantity;
      totalItems += item.quantity;
    }
    cart.totalPrice = totalPrice;
    cart.totalItems = totalItems;

    await cart.save();

    // Populate product details
    await cart.populate({
      path: "items.product",
      select: "name thumbnail category",
    });

    return Response.json({
      success: true,
      message: quantity === 0 ? "Item removed from cart" : "Cart updated",
      cart,
    });
  } catch (error) {
    console.error("Update cart error:", error);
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
// DELETE: Remove item from cart
// ============================================
export async function DELETE(request) {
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

    const { searchParams } = new URL(request.url);
    const productId = searchParams.get("productId");
    const variant = searchParams.get("variant");

    if (!productId || !variant) {
      return Response.json(
        {
          success: false,
          message: "Product ID and variant are required",
        },
        { status: 400 }
      );
    }

    // Parse variant from JSON string
    let parsedVariant;
    try {
      parsedVariant = JSON.parse(variant);
    } catch {
      return Response.json(
        {
          success: false,
          message: "Invalid variant format",
        },
        { status: 400 }
      );
    }

    await connectDB();

    let cart = await Cart.findOne({ user: session.user.id });

    if (!cart) {
      return Response.json(
        {
          success: false,
          message: "Cart not found",
        },
        { status: 404 }
      );
    }

    const itemIndex = cart.items.findIndex(
      (item) =>
        item.product.toString() === productId &&
        JSON.stringify(item.variant) === JSON.stringify(parsedVariant)
    );

    if (itemIndex === -1) {
      return Response.json(
        {
          success: false,
          message: "Item not found in cart",
        },
        { status: 404 }
      );
    }

    cart.items.splice(itemIndex, 1);

    // Recalculate totals
    let totalPrice = 0;
    let totalItems = 0;
    for (const item of cart.items) {
      totalPrice += item.price * item.quantity;
      totalItems += item.quantity;
    }
    cart.totalPrice = totalPrice;
    cart.totalItems = totalItems;

    await cart.save();

    // Populate product details
    await cart.populate({
      path: "items.product",
      select: "name thumbnail category",
    });

    return Response.json({
      success: true,
      message: "Item removed from cart",
      cart,
    });
  } catch (error) {
    console.error("Remove from cart error:", error);
    return Response.json(
      {
        success: false,
        message: error.message || "Something went wrong",
      },
      { status: 500 }
    );
  }
}