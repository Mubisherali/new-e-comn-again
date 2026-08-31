import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';

export async function GET() {
  try {
    await connectDB();  // ✅ Make sure connection completes
    
    const user = await User.create({
      auth0Id: 'test123',
      email: 'sample@test.com',
      name: 'Sample User',
      role: 'customer'
    });

    return Response.json({ 
      success: true, 
      message: 'User created!', 
      user: user 
    });

  } catch (error) {
    return Response.json({ 
      success: false, 
      message: error.message 
    }, { status: 500 });
  }
}