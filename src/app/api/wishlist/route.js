import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/route';
import { connectDB } from '@/lib/mongodb';
import Wishlist from '@/models/Wishlist';
import Product from '@/models/Product';
import mongoose from 'mongoose';

// ============================================
// GET: Get user's wishlist with product details
// ============================================
export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return Response.json(
        {
          success: false,
          message: 'Please login first',
        },
        { status: 401 }
      );
    }

    await connectDB();

    // ✅ Find wishlist and populate products with all needed fields
    let wishlist = await Wishlist.findOne({ user: session.user.id })
      .populate({
        path: 'products',
        select: 'name description thumbnail gallery images price minPrice maxPrice category variants stock discount isFeatured rating numReviews',
      });

    if (!wishlist) {
      wishlist = await Wishlist.create({
        user: session.user.id,
        products: [],
        totalItems: 0,
      });
    }

    // ✅ Process products to add total stock and ensure consistent structure
    const populatedProducts = wishlist.products.map((product) => {
      const productObj = product.toObject ? product.toObject() : product;
      
      // Calculate total stock from variants
      let totalStock = 0;
      if (productObj.variants && productObj.variants.length > 0) {
        totalStock = productObj.variants.reduce((sum, variant) => sum + (variant.stock || 0), 0);
      } else {
        totalStock = productObj.stock || 0;
      }
      
      // Ensure thumbnail exists (fallback to first image)
      const thumbnail = productObj.thumbnail || (productObj.images && productObj.images.length > 0 ? productObj.images[0] : null);
      
      return {
        ...productObj,
        thumbnail,
        totalStock,
        minPrice: productObj.minPrice || productObj.price || 0,
        maxPrice: productObj.maxPrice || productObj.price || 0,
      };
    });

    return Response.json({
      success: true,
      wishlist: {
        ...wishlist.toObject(),
        products: populatedProducts,
      },
      products: populatedProducts,
      totalItems: populatedProducts.length,
    });
  } catch (error) {
    console.error('Get wishlist error:', error);
    return Response.json(
      {
        success: false,
        message: error.message || 'Something went wrong',
      },
      { status: 500 }
    );
  }
}

// ============================================
// POST: Add product to wishlist
// ============================================
export async function POST(request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return Response.json(
        {
          success: false,
          message: 'Please login first',
        },
        { status: 401 }
      );
    }

    const { productId } = await request.json();

    if (!productId) {
      return Response.json(
        {
          success: false,
          message: 'Product ID is required',
        },
        { status: 400 }
      );
    }

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return Response.json(
        {
          success: false,
          message: 'Invalid product ID format',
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
          message: 'Product not found',
        },
        { status: 404 }
      );
    }

    let wishlist = await Wishlist.findOne({ user: session.user.id });

    if (!wishlist) {
      wishlist = await Wishlist.create({
        user: session.user.id,
        products: [productId],
        totalItems: 1,
      });

      // ✅ Populate the newly created wishlist
      await wishlist.populate({
        path: 'products',
        select: 'name description thumbnail gallery images price minPrice maxPrice category variants stock discount isFeatured',
      });

      return Response.json({
        success: true,
        message: 'Product added to wishlist',
        wishlist,
        added: true,
      });
    }

    const productExists = wishlist.products.some(
      (id) => id.toString() === productId
    );

    if (productExists) {
      return Response.json(
        {
          success: false,
          message: 'Product already in wishlist',
          alreadyExists: true,
        },
        { status: 400 }
      );
    }

    wishlist.products.push(productId);
    wishlist.totalItems = wishlist.products.length;
    await wishlist.save();

    // ✅ Populate the updated wishlist
    await wishlist.populate({
      path: 'products',
      select: 'name description thumbnail gallery images price minPrice maxPrice category variants stock discount isFeatured',
    });

    return Response.json({
      success: true,
      message: 'Product added to wishlist',
      wishlist,
      added: true,
    });
  } catch (error) {
    console.error('Add to wishlist error:', error);
    return Response.json(
      {
        success: false,
        message: error.message || 'Something went wrong',
      },
      { status: 500 }
    );
  }
}

// ============================================
// DELETE: Remove product from wishlist
// ============================================
export async function DELETE(request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return Response.json(
        {
          success: false,
          message: 'Please login first',
        },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const productId = searchParams.get('productId');

    if (!productId) {
      return Response.json(
        {
          success: false,
          message: 'Product ID is required',
        },
        { status: 400 }
      );
    }

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return Response.json(
        {
          success: false,
          message: 'Invalid product ID format',
        },
        { status: 400 }
      );
    }

    await connectDB();

    const wishlist = await Wishlist.findOne({ user: session.user.id });

    if (!wishlist) {
      return Response.json(
        {
          success: false,
          message: 'Wishlist not found',
        },
        { status: 404 }
      );
    }

    const productExists = wishlist.products.some(
      (id) => id.toString() === productId
    );

    if (!productExists) {
      return Response.json(
        {
          success: false,
          message: 'Product not found in wishlist',
        },
        { status: 404 }
      );
    }

    wishlist.products = wishlist.products.filter(
      (id) => id.toString() !== productId
    );
    wishlist.totalItems = wishlist.products.length;
    await wishlist.save();

    // ✅ Populate the updated wishlist
    await wishlist.populate({
      path: 'products',
      select: 'name description thumbnail gallery images price minPrice maxPrice category variants stock discount isFeatured',
    });

    return Response.json({
      success: true,
      message: 'Product removed from wishlist',
      wishlist,
      removed: true,
    });
  } catch (error) {
    console.error('Remove from wishlist error:', error);
    return Response.json(
      {
        success: false,
        message: error.message || 'Something went wrong',
      },
      { status: 500 }
    );
  }
}