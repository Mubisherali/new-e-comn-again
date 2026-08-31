import mongoose from "mongoose";

const UserSchema = new mongoose.Schema(
  {
    // Remove auth0Id completely
    // ❌ auth0Id: { type: String, required: true, unique: true },
    
    email: {
      type: String,
      required: true,
      trim: true,
      unique: true,
      lowercase: true,
      index: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        "Please provide a valid email address",
      ],
    },
    
    // Add password for email/password users
    password: {
      type: String,
      select: false, // Don't return password by default
    },
    
    name: {
      type: String,
      trim: true,
      required: true,
    },
    
    // For Google OAuth users
    googleId: {
      type: String,
      unique: true,
      sparse: true,
      index: true,
    },
    
    role: {
      type: String,
      enum: ["customer", "admin"],
      default: "customer",
    },
    
    picture: {
      type: String,
      default: "",
    },

    emailVerified: {
      type: Boolean,
      default: false,
    },
    
    lastLogin: {
      type: Date,
      default: Date.now,
    },
    
    preferences: {
      type: mongoose.Schema.Types.Mixed,
      default: {
        theme: "light",
        currency: "PKR",
        language: "en",
      },
    },

    address: [
      {
        street: { type: String, required: true },
        city: { type: String, required: true },
        state: { type: String, required: true },
        zipCode: { type: String, required: true },
        country: { type: String, required: true, default: "Pakistan" },
        isDefault: { type: Boolean, default: false },
      },
    ],
  },
  {
    timestamps: true,
    toJSON: {
      transform(doc, ret) {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        delete ret.password;
        return ret;
      },
    },
  }
);

const User = mongoose.models.User || mongoose.model("User", UserSchema);
export default User;