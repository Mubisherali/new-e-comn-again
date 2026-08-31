'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    preferences: { theme: 'light', currency: 'PKR', language: 'en' }
  });
  const router = useRouter();

  // Fetch user profile from MongoDB
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
      return;
    }

    const fetchProfile = async () => {
      try {
        const response = await fetch('/api/user/profile');
        const data = await response.json();

        if (data.success) {
          setUser(data.user);
          setFormData({
            name: data.user.name || '',
            preferences: data.user.preferences || { theme: 'light', currency: 'PKR', language: 'en' }
          });
        } else {
          setError(data.message);
        }
      } catch (err) {
        setError('Failed to load profile');
      } finally {
        setLoading(false);
      }
    };

    if (session) {
      fetchProfile();
    }
  }, [session, status, router]);

  // Update profile
  const handleUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/user/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          preferences: formData.preferences,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setUser(data.user);
        setEditing(false);
        alert('Profile updated successfully!');
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading profile...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-red-600">{error}</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">No user data found</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="flex items-center gap-6">
            {user.picture && (
              <img
                src={user.picture}
                alt={user.name}
                className="w-24 h-24 rounded-full border-4 border-blue-500"
                onError={(e) => {
                  // If image fails to load, show fallback
                  e.target.style.display = 'none';
                  e.target.nextSibling.style.display = 'flex';
                }}
              />
            )}
            {!user.picture && (
              <div className="w-24 h-24 rounded-full bg-blue-500 flex items-center justify-center text-white text-3xl font-bold border-4 border-blue-500">
                {user.name?.charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <h1 className="text-3xl font-bold text-gray-800">{user.name}</h1>
              <p className="text-gray-600">{user.email}</p>
              <p className="text-sm">
                <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                  {user.role}
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* User Info */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Profile Information</h2>

          {editing ? (
            <form onSubmit={handleUpdate}>
              <div className="space-y-4">
                <div>
                  <label className="block text-gray-700 font-semibold mb-2">Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-gray-700 font-semibold mb-2">Theme</label>
                  <select
                    value={formData.preferences.theme}
                    onChange={(e) => setFormData({
                      ...formData,
                      preferences: { ...formData.preferences, theme: e.target.value }
                    })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="light">Light</option>
                    <option value="dark">Dark</option>
                  </select>
                </div>

                <div>
                  <label className="block text-gray-700 font-semibold mb-2">Currency</label>
                  <select
                    value={formData.preferences.currency}
                    onChange={(e) => setFormData({
                      ...formData,
                      preferences: { ...formData.preferences, currency: e.target.value }
                    })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="PKR">PKR (Rs.)</option>
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                  </select>
                </div>

                <div className="flex gap-4">
                  <button
                    type="submit"
                    disabled={loading}
                    className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
                  >
                    {loading ? 'Saving...' : 'Save Changes'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(false);
                      setFormData({
                        name: user.name || '',
                        preferences: user.preferences || { theme: 'light', currency: 'PKR', language: 'en' }
                      });
                    }}
                    className="bg-gray-500 text-white px-6 py-2 rounded-lg hover:bg-gray-600 transition"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <div className="space-y-3">
              <div className="flex justify-between py-2 border-b">
                <span className="font-semibold text-gray-600">Name</span>
                <span>{user.name}</span>
              </div>
              <div className="flex justify-between py-2 border-b">
                <span className="font-semibold text-gray-600">Email</span>
                <span>{user.email}</span>
              </div>
              <div className="flex justify-between py-2 border-b">
                <span className="font-semibold text-gray-600">Role</span>
                <span className="capitalize">{user.role}</span>
              </div>
              <div className="flex justify-between py-2 border-b">
                <span className="font-semibold text-gray-600">Theme</span>
                <span className="capitalize">{user.preferences?.theme || 'light'}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="font-semibold text-gray-600">Currency</span>
                <span>{user.preferences?.currency || 'PKR'}</span>
              </div>

              <button
                onClick={() => setEditing(true)}
                className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition mt-4"
              >
                Edit Profile
              </button>
            </div>
          )}
        </div>

        {/* Addresses Section */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Saved Addresses</h2>

          {user.address && user.address.length > 0 ? (
            <div className="space-y-3">
              {user.address.map((addr, index) => (
                <div key={index} className="border rounded-lg p-4">
                  <p><span className="font-semibold">Street:</span> {addr.street}</p>
                  <p><span className="font-semibold">City:</span> {addr.city}</p>
                  <p><span className="font-semibold">State:</span> {addr.state}</p>
                  <p><span className="font-semibold">Zip:</span> {addr.zipCode}</p>
                  <p><span className="font-semibold">Country:</span> {addr.country}</p>
                  {addr.isDefault && (
                    <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-sm">
                      Default Address
                    </span>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">No saved addresses yet</p>
          )}
        </div>
      </div>
    </div>
  );
}