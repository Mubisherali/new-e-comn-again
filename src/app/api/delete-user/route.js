
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';

export async function GET() {
  try {
    await connectDB();
    await User.deleteOne({ email: 'sample@test.com' });
    return Response.json({ success: true, message: 'User deleted!' });
  } catch (error) {
    return Response.json({ success: false, message: error.message }, { status: 500 });
  }
}