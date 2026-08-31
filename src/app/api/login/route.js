import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import bcrypt from 'bcryptjs';

export async function POST(request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return Response.json(
        {
          success: false,
          message: "Email or password is required",
        },
        { status: 400 },
      );
    }

    await connectDB();

    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      if (!user) {
        return Response.json(
          {
            success: false,
            message: "No user found with this email",
          },
          { status: 404 },
        );
      }
    }

    if (!user.password) {
      return Response.json(
        {
          success: false,
          message:
            "This account uses Google login. Please sign in with Google.",
        },
        { status: 400 },
      );
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return Response.json(
        {
          success: false,
          message: "Invalid User",
        },
        { status: 401 },
      );
    }
    user.lastLogin = new Date();
    await user.save();

    return Response.json({
      success: true,
      message: "Login Successfully",
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
        picture: user.picture,
        lastLogin: user.lastLogin,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    return Response.json(
      {
        success: false,
        message: error.message || "Something went wrong",
      },
      { status: 500 },
    );
  }
}
