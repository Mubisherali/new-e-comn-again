import mongoose from "mongoose";

const CartSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User is required"],
      unique: true,
    },
    
    items: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },
        variant: {
          type: mongoose.Schema.Types.Mixed,
          default: {}, // ✅ Allow empty object for simple products
        },
        variantId: {
          type: mongoose.Schema.Types.ObjectId,
        },
        quantity: {
          type: Number,
          required: true,
          min: [1, "Quantity cannot be less than 1"],
          default: 1,
        },
        price: {
          type: Number,
          required: true,
          min: [0, "Price cannot be negative"],
        },
        productSnapshot: {
          name: String,
          thumbnail: String,
          category: String,
        },
      },
    ],
    
    totalPrice: {
      type: Number,
      default: 0,
      min: 0,
    },
    
    totalItems: {
      type: Number,
      default: 0,
      min: 0,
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

// Method to add or update item
CartSchema.methods.addItem = async function (productId, variant, quantity, price, productSnapshot) {
  const variantKey = variant || {};
  
  const existingItemIndex = this.items.findIndex(
    (item) => 
      item.product.toString() === productId && 
      JSON.stringify(item.variant || {}) === JSON.stringify(variantKey)
  );
  
  if (existingItemIndex > -1) {
    this.items[existingItemIndex].quantity += quantity;
  } else {
    this.items.push({
      product: productId,
      variant: variantKey,
      quantity,
      price,
      productSnapshot,
    });
  }
  
  // Recalculate totals
  let totalPrice = 0;
  let totalItems = 0;
  for (const item of this.items) {
    totalPrice += item.price * item.quantity;
    totalItems += item.quantity;
  }
  this.totalPrice = totalPrice;
  this.totalItems = totalItems;
  
  return this.save();
};

// Method to remove item
CartSchema.methods.removeItem = async function (productId, variant) {
  const variantKey = variant || {};
  
  this.items = this.items.filter(
    (item) => 
      !(item.product.toString() === productId && 
        JSON.stringify(item.variant || {}) === JSON.stringify(variantKey))
  );
  
  // Recalculate totals
  let totalPrice = 0;
  let totalItems = 0;
  for (const item of this.items) {
    totalPrice += item.price * item.quantity;
    totalItems += item.quantity;
  }
  this.totalPrice = totalPrice;
  this.totalItems = totalItems;
  
  return this.save();
};

// Method to update quantity
CartSchema.methods.updateQuantity = async function (productId, variant, newQuantity) {
  const variantKey = variant || {};
  
  const item = this.items.find(
    (item) => 
      item.product.toString() === productId && 
      JSON.stringify(item.variant || {}) === JSON.stringify(variantKey)
  );
  
  if (!item) {
    throw new Error("Item not found in cart");
  }
  
  if (newQuantity <= 0) {
    return this.removeItem(productId, variant);
  }
  
  item.quantity = newQuantity;
  
  // Recalculate totals
  let totalPrice = 0;
  let totalItems = 0;
  for (const item of this.items) {
    totalPrice += item.price * item.quantity;
    totalItems += item.quantity;
  }
  this.totalPrice = totalPrice;
  this.totalItems = totalItems;
  
  return this.save();
};

const Cart = mongoose.models.Cart || mongoose.model("Cart", CartSchema);
export default Cart;