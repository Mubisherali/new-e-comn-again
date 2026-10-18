import NextAuth from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';
import CredentialsProvider from 'next-auth/providers/credentials';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import bcrypt from 'bcryptjs';

export const authOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
    
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' }
      },
      async authorize(credentials) {
        await connectDB();
        
        const user = await User.findOne({ email: credentials.email }).select('+password');
        
        if (!user) {
          throw new Error('No user found with this email');
        }
        
        // Check if user has password (email/password user)
        if (!user.password) {
          throw new Error('This account uses Google login. Please sign in with Google.');
        }
        
        const isValid = await bcrypt.compare(credentials.password, user.password);
        
        if (!isValid) {
          throw new Error('Invalid password');
        }
        
        return {
          id: user._id.toString(),
          email: user.email,
          name: user.name,
          role: user.role,
          picture: user.picture,
        };
      }
    })
  ],
  
  callbacks: {
    async signIn({ user, account }) {
      // Handle Google sign-in
      if (account.provider === 'google') {
        await connectDB();
        
        let dbUser = await User.findOne({ email: user.email });
        
        if (!dbUser) {
          // Create new user for Google sign-in
          dbUser = await User.create({
            email: user.email,
            name: user.name,
            googleId: user.id,
            picture: user.image,
            role: 'customer',
            emailVerified: true,
            lastLogin: new Date(),
          });
        } else {
          // Update existing user
          dbUser.googleId = user.id;
          dbUser.picture = user.image || dbUser.picture;
          dbUser.lastLogin = new Date();
          await dbUser.save();
        }
        
        // Update user object with database info
        user.id = dbUser._id.toString();
        user.role = dbUser.role;
      }
      
      return true;
    },
    
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.id = user.id;
        token.picture = user.picture;
      }
      return token;
    },
    
    async session({ session, token }) {
      if (session?.user) {
        session.user.role = token.role;
        session.user.id = token.id;
        session.user.picture = token.picture;
      }
      return session;
    }
  },
  
  pages: {
  signIn: '/login',
  signUp: '/signup',
},

session: {
  strategy: 'jwt',
},

// =========================================================
// UNIQUE COOKIE NAME FOR NOVA
// Prevents collision with NEXORA on the same localhost
// =========================================================

cookies: {
  sessionToken: {
    name: 'nova.session-token',
    options: {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      secure: process.env.NODE_ENV === 'production',
    },
  },
},

secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };