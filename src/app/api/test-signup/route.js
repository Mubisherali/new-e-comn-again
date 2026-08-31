import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import bcrypt from 'bcryptjs';

export async function GET() {
  try {
    await connectDB();
    
    // Test data
    const testUser = {
      name: 'Test User',
      email: 'test@example.com',
      password: 'test123456'
    };
    
    // Check if user already exists
    const existingUser = await User.findOne({ email: testUser.email });
    if (existingUser) {
      return Response.json({
        success: false,
        message: 'Test user already exists!',
        user: {
          id: existingUser._id,
          email: existingUser.email,
          name: existingUser.name,
          role: existingUser.role
        }
      });
    }
    
    // Hash password
    const hashedPassword = await bcrypt.hash(testUser.password, 12);
    
    // Create user
    const user = await User.create({
      name: testUser.name,
      email: testUser.email,
      password: hashedPassword,
      role: 'customer',
    });
    
    return Response.json({
      success: true,
      message: '✅ Test user created successfully!',
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
        createdAt: user.createdAt
      }
    });
    
  } catch (error) {
    return Response.json({
      success: false,
      message: error.message
    }, { status: 500 });
  }
}