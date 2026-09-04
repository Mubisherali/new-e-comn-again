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
        select: "name thumbnail category productType",
      });

    if (!cart) {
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
// ============================================
// POST: Add item to cart
// ============================================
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

    if (!productId) {
      return Response.json(
        {
          success: false,
          message: "Product ID is required",
        },
        { status: 400 }
      );
    }

    await connectDB();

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

    let productPrice = 0;
    let productVariant = {};

    // ✅ Simple product
    if (product.productType === "simple") {
      productPrice = product.price || 0;
      productVariant = {};
    }
    
    // ✅ Variant product
    else if (product.productType === "variant") {
      if (!variant || Object.keys(variant).length === 0) {
        return Response.json(
          {
            success: false,
            message: "Please select a variant",
          },
          { status: 400 }
        );
      }

      let variantFound = false;
      
      for (const v of product.variants) {
        // ✅ Convert Map to plain object
        let vAttrs = v.attributes;
        
        // If it's a Map, convert to object
        if (vAttrs && typeof vAttrs === 'object') {
          if (vAttrs instanceof Map) {
            vAttrs = Object.fromEntries(vAttrs);
          } else if (vAttrs.toObject && typeof vAttrs.toObject === 'function') {
            vAttrs = vAttrs.toObject();
          }
        }

        // ✅ Compare using JSON.stringify (simple and reliable)
        const variantStr = JSON.stringify(variant);
        const vAttrsStr = JSON.stringify(vAttrs);
        
        if (variantStr === vAttrsStr) {
          productPrice = v.price;
          productVariant = variant;
          variantFound = true;
          break;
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
    }

    // ✅ Get or create cart
    let cart = await Cart.findOne({ user: session.user.id });

    if (!cart) {
      cart = await Cart.create({
        user: session.user.id,
        items: [],
        totalPrice: 0,
        totalItems: 0,
      });
    }

    // ✅ Check if item exists in cart
    const variantKey = product.productType === "simple" ? {} : productVariant;
    
    const existingItemIndex = cart.items.findIndex(
      (item) =>
        item.product.toString() === productId &&
        JSON.stringify(item.variant || {}) === JSON.stringify(variantKey)
    );

    if (existingItemIndex > -1) {
      cart.items[existingItemIndex].quantity += quantity;
    } else {
      cart.items.push({
        product: productId,
        variant: variantKey,
        quantity,
        price: productPrice,
        productSnapshot: {
          name: product.name,
          thumbnail: product.thumbnail,
          category: product.category,
        },
      });
    }

    // ✅ Recalculate totals
    let totalPrice = 0;
    let totalItems = 0;
    for (const item of cart.items) {
      totalPrice += item.price * item.quantity;
      totalItems += item.quantity;
    }
    cart.totalPrice = totalPrice;
    cart.totalItems = totalItems;

    await cart.save();

    // ✅ Populate and return
    await cart.populate({
      path: "items.product",
      select: "name thumbnail category productType",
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

    if (!productId || quantity === undefined) {
      return Response.json(
        {
          success: false,
          message: "Product ID and quantity are required",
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

    const variantKey = variant || {};

    const itemIndex = cart.items.findIndex(
      (item) =>
        item.product.toString() === productId &&
        JSON.stringify(item.variant || {}) === JSON.stringify(variantKey)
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
      cart.items.splice(itemIndex, 1);
    } else {
      cart.items[itemIndex].quantity = quantity;
    }

    let totalPrice = 0;
    let totalItems = 0;
    for (const item of cart.items) {
      totalPrice += item.price * item.quantity;
      totalItems += item.quantity;
    }
    cart.totalPrice = totalPrice;
    cart.totalItems = totalItems;

    await cart.save();

    await cart.populate({
      path: "items.product",
      select: "name thumbnail category productType",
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

// DELETE: Remove item from cart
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

    if (!productId) {
      return Response.json(
        {
          success: false,
          message: "Product ID is required",
        },
        { status: 400 }
      );
    }

    // ✅ Parse variant from JSON string (if provided)
    let parsedVariant = {};
    if (variant) {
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

    // ✅ Find and remove the specific item
    const itemIndex = cart.items.findIndex(
      (item) =>
        item.product.toString() === productId &&
        JSON.stringify(item.variant || {}) === JSON.stringify(parsedVariant)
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

    // ✅ Remove only this item
    cart.items.splice(itemIndex, 1);

    // ✅ Recalculate totals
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
      select: "name thumbnail category productType",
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