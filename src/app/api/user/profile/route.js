import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/route";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";

export async function GET(req) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return Response.json(
        {
          sucess: false,
          message: "Please login first to setup your profile",
        },
        { status: 401 },
      );
    }
    await connectDB();

    const user = await User.findOne({ email: session.user.email });

    if (!user) {
      return Response.json(
        {
          success: false,
          message: "user not found plz contact with Mr Mubi",
        },
        { status: 404 },
      );
    }

    return Response.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        picture: user.picture,
        preferences: user.preferences,
        address: user.address,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    });
  } catch (error) {
    return response.json(
      {
        sucess: false,
        messgae: "something went wrong",
      },
      { status: 500 },
    );
  }
}



// PUT: Update user profile
export async function PUT(request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return Response.json({
        success: false,
        message: 'Please login first',
      }, { status: 401 });
    }
    
    const { name, preferences, address } = await request.json();
    
    await connectDB();
    
    const user = await User.findOne({ email: session.user.email });
    
    if (!user) {
      return Response.json({
        success: false,
        message: 'User not found',
      }, { status: 404 });
    }
    
    // Update fields
    if (name) user.name = name;
    if (preferences) user.preferences = { ...user.preferences, ...preferences };
    if (address) user.address = address;
    
    await user.save();
    
    return Response.json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        picture: user.picture,
        preferences: user.preferences,
        address: user.address,
      }
    });
    
  } catch (error) {
    console.error('Profile update error:', error);
    return Response.json({
      success: false,
      message: error.message || 'Something went wrong',
    }, { status: 500 });
  }
}
