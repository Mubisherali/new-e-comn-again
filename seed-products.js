const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

// Read the MONGODB_URI manually from .env.local
const envPath = path.join(__dirname, '.env.local');
let mongoUri = process.env.MONGODB_URI;

if (!mongoUri && fs.existsSync(envPath)) {
  const envFile = fs.readFileSync(envPath, 'utf8');
  const match = envFile.match(/MONGODB_URI=(.*)/);
  if (match) mongoUri = match[1].trim().replace(/['"]/g, '');
}

if (!mongoUri) {
  console.error("❌ Could not find MONGODB_URI in .env.local");
  process.exit(1);
}

// --- Schemas (Minimal versions just for seeding) ---
const ProductSchema = new mongoose.Schema({
  name: String,
  description: String,
  category: String,
  thumbnail: String,
  gallery: [String],
  productType: { type: String, default: 'simple' },
  price: { type: Number, default: 0 },
  stock: { type: Number, default: 0 },
  attributes: { type: Map, of: [String], default: {} },
  variants: [{
    attributes: { type: Map, of: String },
    price: Number,
    stock: Number,
    sku: String,
    images: [String]
  }],
  minPrice: { type: Number, default: 0 },
  maxPrice: { type: Number, default: 0 },
  discount: { type: Number, default: 0 },
  isFeatured: { type: Boolean, default: false },
  rating: { type: Number, default: 0 },
  numReviews: { type: Number, default: 0 },
  tags: [String],
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
}, { timestamps: true });

const Product = mongoose.models.Product || mongoose.model("Product", ProductSchema);

// --- 15 NEW Amazing Products ---
const demoProducts = [
  {
    name: "DJI Mini 4 Pro Drone",
    category: "Electronics",
    description: "Lightweight and foldable mini camera drone with 4K HDR video and omnidirectional obstacle sensing.",
    price: 759.00, minPrice: 759.00, maxPrice: 759.00, discount: 0, stock: 12,
    thumbnail: "https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=800&q=80",
    rating: 4.9, numReviews: 215, isFeatured: true, tags: ["drone", "camera", "dji"]
  },
  {
    // ✅ VARIANT PRODUCT (Sneakers)
    name: "Adidas Ultraboost Light",
    category: "Sports",
    description: "Experience epic energy with the new Ultraboost Light, our lightest Ultraboost ever.",
    productType: "variant", price: 0, stock: 0,
    minPrice: 190.00, maxPrice: 190.00, discount: 15,
    thumbnail: "https://images.unsplash.com/photo-1587563871167-1ee9c731aefb?w=800&q=80",
    rating: 4.7, numReviews: 432, isFeatured: true, tags: ["running", "adidas", "shoes"],
    variants: [
      { attributes: { Size: "8", Color: "White" }, price: 190.00, stock: 12, sku: "AUB-8-WHT" },
      { attributes: { Size: "9", Color: "White" }, price: 190.00, stock: 15, sku: "AUB-9-WHT" },
      { attributes: { Size: "10", Color: "Black" }, price: 190.00, stock: 8, sku: "AUB-10-BLK" }
    ]
  },
  {
    name: "Minimalist Wooden Desk Lamp",
    category: "Home & Garden",
    description: "Solid oak wood base with an adjustable matte black shade. Perfect for a modern workspace.",
    price: 65.00, minPrice: 65.00, maxPrice: 65.00, discount: 0, stock: 35,
    thumbnail: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&q=80",
    rating: 4.6, numReviews: 89, isFeatured: false, tags: ["lighting", "desk", "minimal"]
  },
  {
    name: "Dyson V15 Detect Cordless Vacuum",
    category: "Home & Garden",
    description: "Dyson's most powerful, intelligent cordless vacuum. Laser reveals invisible dust.",
    price: 749.99, minPrice: 749.99, maxPrice: 749.99, discount: 10, stock: 6,
    thumbnail: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80",
    rating: 4.8, numReviews: 156, isFeatured: true, tags: ["cleaning", "dyson", "home"]
  },
  {
    name: "The North Face Nuptse Jacket",
    category: "Clothing",
    description: "An icon since 1992. The Nuptse delivers premium warmth with 700-fill ProDown.",
    price: 280.00, minPrice: 280.00, maxPrice: 280.00, discount: 0, stock: 18,
    thumbnail: "https://images.unsplash.com/photo-1548124664-4e8a5c1e8d47?w=800&q=80",
    rating: 4.9, numReviews: 312, isFeatured: false, tags: ["winter", "jacket", "outdoor"]
  },
  {
    // ✅ VARIANT PRODUCT (Hoodie)
    name: "Premium Heavyweight Hoodie",
    category: "Clothing",
    description: "Ultra-soft, 100% organic cotton hoodie with a relaxed fit. Perfect for everyday wear.",
    productType: "variant", price: 0, stock: 0,
    minPrice: 75.00, maxPrice: 75.00, discount: 0,
    thumbnail: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=800&q=80",
    rating: 4.8, numReviews: 205, isFeatured: false, tags: ["hoodie", "apparel", "essential"],
    variants: [
      { attributes: { Size: "S", Color: "Olive" }, price: 75.00, stock: 20, sku: "PHH-S-OLV" },
      { attributes: { Size: "M", Color: "Olive" }, price: 75.00, stock: 25, sku: "PHH-M-OLV" },
      { attributes: { Size: "L", Color: "Black" }, price: 75.00, stock: 30, sku: "PHH-L-BLK" }
    ]
  },
  {
    name: "Bose SoundLink Flex Bluetooth Speaker",
    category: "Electronics",
    description: "Portable Bluetooth speaker engineered for wherever the day takes you.",
    price: 149.00, minPrice: 149.00, maxPrice: 149.00, discount: 5, stock: 25,
    thumbnail: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800&q=80",
    rating: 4.7, numReviews: 188, isFeatured: false, tags: ["audio", "speaker", "bose"]
  },
  {
    name: "Atomic Habits by James Clear",
    category: "Books",
    description: "The #1 New York Times bestseller. Tiny Changes, Remarkable Results.",
    price: 21.99, minPrice: 21.99, maxPrice: 21.99, discount: 15, stock: 80,
    thumbnail: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&q=80",
    rating: 4.9, numReviews: 1200, isFeatured: true, tags: ["books", "self-help", "bestseller"]
  },
  {
    name: "Le Creuset Cast Iron Dutch Oven",
    category: "Home & Garden",
    description: "Enameled cast iron 5.5 qt round Dutch oven. A kitchen essential for generations.",
    price: 395.00, minPrice: 395.00, maxPrice: 395.00, discount: 0, stock: 8,
    thumbnail: "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=800&q=80",
    rating: 4.9, numReviews: 77, isFeatured: false, tags: ["kitchen", "cooking", "lecreuset"]
  },
  {
    // ✅ VARIANT PRODUCT (Sunglasses)
    name: "Gentle Monster Lang Sunglasses",
    category: "Clothing",
    description: "Bold, oversized acetate frames with 100% UV protection. A statement piece.",
    productType: "variant", price: 0, stock: 0,
    minPrice: 280.00, maxPrice: 320.00, discount: 0,
    thumbnail: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=800&q=80",
    rating: 4.6, numReviews: 45, isFeatured: false, tags: ["sunglasses", "fashion", "summer"],
    variants: [
      { attributes: { Color: "Black", Lens: "Dark" }, price: 280.00, stock: 12, sku: "GML-BLK-DRK" },
      { attributes: { Color: "Clear", Lens: "Light" }, price: 320.00, stock: 5, sku: "GML-CLR-LGT" }
    ]
  },
  {
    name: "Aesop Resurrection Hand Balm",
    category: "Beauty",
    description: "A luxurious, rapidly absorbed hand balm to nourish and soften tired hands.",
    price: 40.00, minPrice: 40.00, maxPrice: 40.00, discount: 0, stock: 45,
    thumbnail: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=800&q=80",
    rating: 4.7, numReviews: 320, isFeatured: false, tags: ["skincare", "aesop", "luxury"]
  },
  {
    name: "Apple iPad Pro 11-inch M4",
    category: "Electronics",
    description: "The ultimate iPad experience. Impossibly thin, incredibly powerful with the M4 chip.",
    price: 999.00, minPrice: 999.00, maxPrice: 1199.00, discount: 0, stock: 10,
    thumbnail: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=800&q=80",
    rating: 5.0, numReviews: 89, isFeatured: true, tags: ["tablet", "apple", "ipad"]
  },
  {
    name: "Minimalist Concrete Planter",
    category: "Home & Garden",
    description: "Hand-poured concrete planter with a drainage hole. Perfect for small succulents.",
    price: 32.00, minPrice: 32.00, maxPrice: 32.00, discount: 0, stock: 60,
    thumbnail: "https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=800&q=80",
    rating: 4.5, numReviews: 67, isFeatured: false, tags: ["plants", "decor", "concrete"]
  },
  {
    name: "Rolex Submariner Date",
    category: "Other",
    description: "The reference among divers' watches. Oystersteel and black ceramic bezel.",
    price: 9500.00, minPrice: 9500.00, maxPrice: 9500.00, discount: 0, stock: 2,
    thumbnail: "https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=800&q=80",
    rating: 5.0, numReviews: 15, isFeatured: true, tags: ["watch", "luxury", "rolex"]
  },
  {
    // ✅ VARIANT PRODUCT (Chair)
    name: "Herman Miller Aeron Chair",
    category: "Home & Garden",
    description: "The benchmark for ergonomic seating. Adjustable PostureFit SL and 8Z Pellicle mesh.",
    productType: "variant", price: 0, stock: 0,
    minPrice: 1400.00, maxPrice: 1400.00, discount: 0,
    thumbnail: "https://images.unsplash.com/photo-1505843490538-5133c6c7d0e1?w=800&q=80",
    rating: 4.9, numReviews: 87, isFeatured: true, tags: ["office", "chair", "ergonomic"],
    variants: [
      { attributes: { Size: "B", Color: "Graphite" }, price: 1400.00, stock: 5, sku: "HMA-B-GRP" },
      { attributes: { Size: "C", Color: "Graphite" }, price: 1400.00, stock: 3, sku: "HMA-C-GRP" }
    ]
  }
];

async function seed() {
  try {
    console.log("⏳ Connecting to MongoDB...");
    await mongoose.connect(mongoUri);
    console.log("✅ Connected.");

    const User = mongoose.models.User || mongoose.model("User", new mongoose.Schema({ role: String }));
    const adminUser = await User.findOne({ role: 'admin' });
    
    if (!adminUser) {
      console.error("❌ No admin user found. Please log into your app and create an admin account first.");
      process.exit(1);
    }
    
    console.log(`👤 Found Admin User: ${adminUser._id}`);

    console.log("📦 Inserting demo products...");
    
    const productsToInsert = demoProducts.map(p => ({
      ...p,
      createdBy: adminUser._id
    }));

    await Product.insertMany(productsToInsert);
    console.log(`✅ Successfully added ${productsToInsert.length} new demo products!`);

    process.exit(0);
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    process.exit(1);
  }
}

seed();