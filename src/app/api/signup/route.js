import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import bcrypt from 'bcryptjs';

export async function POST(request) {
  try {
    const { name, email, password } = await request.json();

    await connectDB();

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      throw Response.json({ error: "User already exists" }, { status: 400 });
    }
    const hashedpassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name,
      email,
      password: hashedpassword,
      role: "customer",
    });

    return Response.json({
      message: "User is created successfully",
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Signup error:", error);
    return Response.json(
      {
        error: error.message || "Something went wrong",
      },
      { status: 500 },
    );
  }
}
