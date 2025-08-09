import { supabase } from './client';

// Authentication services
export const authService = {
  // Sign up a new user
  signUp: async (email: string, password: string, fullName: string) => {
    const [firstName, ...lastNameParts] = fullName.split(' ');
    const lastName = lastNameParts.join(' ');
    
    return await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          first_name: firstName,
          last_name: lastName,
        }
      }
    });
  },

  // Sign in a user
  signIn: async (email: string, password: string) => {
    return await supabase.auth.signInWithPassword({
      email,
      password,
    });
  },

  // Sign out the current user
  signOut: async () => {
    return await supabase.auth.signOut();
  },

  // Get the current user
  getCurrentUser: async () => {
    return await supabase.auth.getUser();
  },

  // Get the current session
  getSession: async () => {
    return await supabase.auth.getSession();
  },
};

// Database services
export const dbService = {
  // Generic function to fetch data from any table
  getAll: async (table: string) => {
    return await supabase.from(table).select('*');
  },

  // Get a single record by ID
  getById: async (table: string, id: string) => {
    return await supabase.from(table).select('*').eq('id', id).single();
  },

  // Insert a new record
  insert: async (table: string, data: any) => {
    return await supabase.from(table).insert(data);
  },

  // Update a record
  update: async (table: string, id: string, data: any) => {
    return await supabase.from(table).update(data).eq('id', id);
  },

  // Delete a record
  delete: async (table: string, id: string) => {
    return await supabase.from(table).delete().eq('id', id);
  },
};

// Storage services
export const storageService = {
  // Upload a file to a bucket
  uploadFile: async (bucket: string, path: string, file: File, options?: any) => {
    return await supabase.storage.from(bucket).upload(path, file, options);
  },

  // Get a public URL for a file
  getPublicUrl: (bucket: string, path: string) => {
    return supabase.storage.from(bucket).getPublicUrl(path);
  },

  // Delete a file
  deleteFile: async (bucket: string, path: string) => {
    return await supabase.storage.from(bucket).remove([path]);
  },

  // List all files in a bucket
  listFiles: async (bucket: string, path: string) => {
    return await supabase.storage.from(bucket).list(path);
  },
};

// User profile services
export const userProfileService = {
  // Get the current user's profile
  getCurrentUserProfile: async (retries = 3, delay = 1000) => {
    try {
      const { data: authData, error: authError } = await supabase.auth.getUser();
      
      if (authError) {
        console.error('Auth error:', authError);
        return { data: null, error: authError };
      }
      
      if (!authData.user) {
        return { data: null, error: new Error('Not authenticated') };
      }
      
      // Try to get the user profile
      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('user_id', authData.user.id)
        .single();
      
      // If we get an error and have retries left, wait and try again
      if (error && retries > 0) {
        console.log(`Error fetching profile, retrying in ${delay}ms... (${retries} retries left)`);
        
        // Return a promise that resolves after the delay
        return new Promise(resolve => {
          setTimeout(async () => {
            // Call recursively with one less retry and increased delay (exponential backoff)
            const result = await userProfileService.getCurrentUserProfile(retries - 1, delay * 1.5);
            resolve(result);
          }, delay);
        });
      }
      
      // If we're out of retries or got data successfully, return the result
      return { data, error };
    } catch (e) {
      console.error('Unexpected error in getCurrentUserProfile:', e);
      return { data: null, error: e instanceof Error ? e : new Error('Unknown error') };
    }
  },

  updateAvatar: async (avatarUrl: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { data: null, error: new Error('Not authenticated') };

    try {
      const { data: profile } = await supabase.from('user_profiles').select('avatar_url').eq('user_id', user.id).single();

      // Case 1: Photo removed by user
      if (!avatarUrl) {
        // If there was an old photo, remove it from storage
        if (profile?.avatar_url) {
          const oldPath = new URL(profile.avatar_url).pathname.split('/profile_photos/')[1];
          await storageService.deleteFile('profile_photos', oldPath);
        }
        // Update profile with null avatar_url
        return await supabase.from('user_profiles').update({ avatar_url: null }).eq('user_id', user.id);
      }
      
      // Case 2: New photo uploaded (it's a data URL)
      if (avatarUrl.startsWith('data:')) {
        const fileExt = avatarUrl.split(';')[0].split('/')[1];
        const filePath = `${user.id}/profile.${fileExt}`;
        const blob = await (await fetch(avatarUrl)).blob();
        
        // Upload the new file
        await storageService.uploadFile('profile_photos', filePath, blob as File, { upsert: true });

        // Get public URL
        const { data: { publicUrl } } = storageService.getPublicUrl('profile_photos', filePath);

        // Update profile
        return await supabase.from('user_profiles').update({ avatar_url: publicUrl }).eq('user_id', user.id);
      }
      
      // Case 3: URL hasn't changed, do nothing.
      return { data: null, error: null };

    } catch (error) {
      console.error('Error updating avatar:', error);
      return { data: null, error };
    }
  },

  // Create or update user profile
  upsertProfile: async (profile: any) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { data: null, error: new Error('Not authenticated') };
    
    // Include user_id in the profile data
    const profileWithUserId = {
      ...profile,
      user_id: user.id,
      updated_at: new Date().toISOString()
    };
    
    return await supabase
      .from('user_profiles')
      .upsert(profileWithUserId, { onConflict: 'user_id' })
      .select();
  },
  
  // Get user profile by ID
  getProfileById: async (userId: string) => {
    return await supabase
      .from('user_profiles')
      .select('*')
      .eq('user_id', userId)
      .single();
  },
  
  // Upload profile photo
  uploadProfilePhoto: async (file: File) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { data: null, error: new Error('Not authenticated') };
    
    const fileExt = file.name.split('.').pop();
    const filePath = `${user.id}/profile.${fileExt}`;
    
    // Upload the file
    const uploadResult = await supabase.storage
      .from('profile_photos')
      .upload(filePath, file, { upsert: true });
      
    if (uploadResult.error) return uploadResult;
    
    // Get the public URL
    const { data: { publicUrl } } = supabase.storage
      .from('profile_photos')
      .getPublicUrl(filePath);
      
    // Update profile with new photo URL
    return await supabase
      .from('user_profiles')
      .upsert({ 
        user_id: user.id,
        avatar_url: publicUrl,
        updated_at: new Date().toISOString()
      }, { onConflict: 'user_id' });
  }
};

// Resume services
export const resumeService = {
  // Get all resumes for the current user
  getUserResumes: async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { data: null, error: new Error('Not authenticated') };
    
    return await supabase
      .from('resumes')
      .select('*')
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false });
  },
  
  // Get a single resume by ID
  getResumeById: async (resumeId: string) => {
    return await supabase
      .from('resumes')
      .select('*')
      .eq('id', resumeId)
      .single();
  },
  
  // Create a new resume
  createResume: async (resumeData: any) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { data: null, error: new Error('Not authenticated') };
    
    const now = new Date().toISOString();
    
    return await supabase
      .from('resumes')
      .insert({
        ...resumeData,
        user_id: user.id,
        created_at: now,
        updated_at: now
      })
      .select();
  },
  
  // Update an existing resume
  updateResume: async (resumeId: string, resumeData: any) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { data: null, error: new Error('Not authenticated') };
    
    return await supabase
      .from('resumes')
      .update({
        ...resumeData,
        updated_at: new Date().toISOString()
      })
      .eq('id', resumeId)
      .eq('user_id', user.id) // Safety check to ensure user owns this resume
      .select();
  },
  
  // Delete a resume
  deleteResume: async (resumeId: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { data: null, error: new Error('Not authenticated') };
    
    return await supabase
      .from('resumes')
      .delete()
      .eq('id', resumeId)
      .eq('user_id', user.id); // Safety check to ensure user owns this resume
  }
}; 