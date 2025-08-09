import React, { useState, useEffect } from 'react';
import { useSupabase } from '../../lib/supabase';
import { userProfileService } from '../../lib/supabase/service';
import { UserProfile } from '../../types/user';
import { FiSave } from 'react-icons/fi';

const UserProfileManager: React.FC = () => {
  const { user, isLoading, isConfigured } = useSupabase();
  
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  
  // Check if logged in user has a profile
  useEffect(() => {
    if (user && isConfigured) {
      fetchUserProfile();
    }
  }, [user, isConfigured]);
  
  const fetchUserProfile = async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      const { data, error } = await userProfileService.getCurrentUserProfile();
      
      if (error) throw error;
      
      if (data) {
        setProfile(data as UserProfile);
      } else {
        // Initialize with empty profile
        setProfile({
          user_id: user.id,
          first_name: '',
          last_name: '',
          email: user.email || '',
        });
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load profile');
      console.error('Error fetching user profile:', err);
    } finally {
      setLoading(false);
    }
  };
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setProfile(prev => {
      if (!prev) return null;
      return {
        ...prev,
        [name]: value
      };
    });
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!profile) return;
    
    try {
      setLoading(true);
      setError(null);
      setSuccess(null);
      
      const { data, error } = await userProfileService.upsertProfile(profile);
      
      if (error) throw error;
      
      if (data) {
        setProfile(data[0] as UserProfile);
        setSuccess('Profile updated successfully!');
        
        // Show success message for a limited time
        setTimeout(() => setSuccess(null), 3000);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to save profile changes');
      console.error('Error saving profile:', err);
    } finally {
      setLoading(false);
    }
  };
  
  if (isLoading || !isConfigured) {
    return <div className="p-6 text-center">Loading...</div>;
  }
  
  if (!user) {
    return <div className="p-6 text-center">Please log in to manage your profile.</div>;
  }
  
  return (
    <div className="w-full">
      <h2 className="text-2xl font-bold text-slate-800 mb-6">Your Profile</h2>
        
        {error && (
          <div className="mb-6 p-4 bg-red-100 border border-red-200 text-red-700 rounded-lg">
            {error}
          </div>
        )}
        
        {success && (
          <div className="mb-6 p-4 bg-green-100 border border-green-200 text-green-700 rounded-lg">
            {success}
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="first_name" className="block text-sm font-medium text-slate-700">
                First Name
              </label>
              <input
                type="text"
                id="first_name"
                name="first_name"
                value={profile?.first_name || ''}
                onChange={handleChange}
                className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                required
              />
            </div>
            
            <div>
              <label htmlFor="last_name" className="block text-sm font-medium text-slate-700">
                Last Name
              </label>
              <input
                type="text"
                id="last_name"
                name="last_name"
                value={profile?.last_name || ''}
                onChange={handleChange}
                className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                required
              />
            </div>
            
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-700">
                Email Address
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={profile?.email || ''}
                onChange={handleChange}
                className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                required
              />
            </div>
            
            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-slate-700">
                Phone Number
              </label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={profile?.phone || ''}
                onChange={handleChange}
                className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
              />
            </div>
          </div>
          
          {/* Professional Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="job_title" className="block text-sm font-medium text-slate-700">
                Job Title
              </label>
              <input
                type="text"
                id="job_title"
                name="job_title"
                value={profile?.job_title || ''}
                onChange={handleChange}
                className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
              />
            </div>
            
            <div>
              <label htmlFor="company" className="block text-sm font-medium text-slate-700">
                Company
              </label>
              <input
                type="text"
                id="company"
                name="company"
                value={profile?.company || ''}
                onChange={handleChange}
                className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
              />
            </div>
          </div>
          
          {/* Submit Button */}
          <div className="flex justify-end pt-4">
            <button
              type="submit"
              className="px-6 py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
              disabled={loading}
            >
              {loading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Saving...
                </>
              ) : (
                <>
                  <FiSave className="mr-2 h-5 w-5" />
                  Save Profile
                </>
              )}
            </button>
          </div>
        </form>
    </div>
  );
};

export default UserProfileManager; 