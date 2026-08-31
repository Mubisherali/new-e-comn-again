import mongoose from "mongoose";

const ProductSchema = new mongoose.Schema(
  {
    // ============================================
    // BASIC INFORMATION
    // ============================================
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
    },
    
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
    },
    
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: ["Electronics", "Clothing", "Books", "Home & Garden", "Beauty", "Sports", "Toys", "Other"],
    },

    // ============================================
    // IMAGES
    // ============================================
    thumbnail: {
      type: String,
      required: [true, "Thumbnail is required"],
    },
    
    gallery: {
      type: [String],
      default: [],
    },

    // ============================================
    // DYNAMIC ATTRIBUTES (User-defined)
    // ============================================
    attributes: {
      type: Map,
      of: [String],
      default: {},
    },

    // ============================================
    // VARIANTS
    // ============================================
    variants: [
      {
        attributes: {
          type: Map,
          of: String,
          required: true,
        },
        price: {
          type: Number,
          required: true,
          min: 0,
        },
        stock: {
          type: Number,
          required: true,
          min: 0,
          default: 0,
        },
        sku: {
          type: String,
          trim: true,
        },
        images: {
          type: [String],
          default: [],
        },
      },
    ],

    // ============================================
    // PRICE RANGE
    // ============================================
    minPrice: {
      type: Number,
      default: 0,
    },
    maxPrice: {
      type: Number,
      default: 0,
    },

    // ============================================
    // OTHER FIELDS
    // ============================================
    discount: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    
    isFeatured: {
      type: Boolean,
      default: false,
    },
    
    rating: {
      type: Number,
      min: 0,
      max: 5,
      default: 0,
    },
    
    numReviews: {
      type: Number,
      default: 0,
    },
    
    tags: {
      type: [String],
      default: [],
    },
    
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(doc, ret) {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

// ❌ REMOVE THIS - it's causing the error
// ProductSchema.pre("save", function (next) {
//   if (this.variants && this.variants.length > 0) {
//     const prices = this.variants.map(v => v.price);
//     this.minPrice = Math.min(...prices);
//     this.maxPrice = Math.max(...prices);
//   }
//   next();
// });

// ============================================
// TEXT INDEX FOR SEARCH
// ============================================
ProductSchema.index({ name: "text", description: "text", tags: "text" });

const Product = mongoose.models.Product || mongoose.model("Product", ProductSchema);
export default Product;