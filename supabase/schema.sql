-- Create tables for VeoResume application

-- User Profiles Table
CREATE TABLE user_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  job_title TEXT,
  company TEXT,
  location TEXT,
  avatar_url TEXT,
  bio TEXT,
  website TEXT,
  social_links JSONB DEFAULT '{}',
  preferences JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE (user_id)
);

-- Add row level security policies
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- Allow users to read only their own profile
CREATE POLICY "Users can view own profile"
  ON user_profiles
  FOR SELECT
  USING (auth.uid() = user_id);

-- Allow users to create their own profile
CREATE POLICY "Users can create own profile"
  ON user_profiles
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Allow users to update their own profile
CREATE POLICY "Users can update own profile"
  ON user_profiles
  FOR UPDATE
  USING (auth.uid() = user_id);

-- Resumes Table
CREATE TABLE resumes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL DEFAULT 'Untitled Resume',
  data JSONB NOT NULL,
  is_public BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add row level security policies
ALTER TABLE resumes ENABLE ROW LEVEL SECURITY;

-- Allow users to read their own resumes
CREATE POLICY "Users can view own resumes"
  ON resumes
  FOR SELECT
  USING (auth.uid() = user_id);

-- Allow anyone to view public resumes
CREATE POLICY "Anyone can view public resumes"
  ON resumes
  FOR SELECT
  USING (is_public = TRUE);

-- Allow users to create their own resumes
CREATE POLICY "Users can create own resumes"
  ON resumes
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Allow users to update their own resumes
CREATE POLICY "Users can update own resumes"
  ON resumes
  FOR UPDATE
  USING (auth.uid() = user_id);

-- Allow users to delete their own resumes
CREATE POLICY "Users can delete own resumes"
  ON resumes
  FOR DELETE
  USING (auth.uid() = user_id);

-- User Subscriptions Table
CREATE TABLE user_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status TEXT NOT NULL,
  plan TEXT NOT NULL,
  current_period_end TIMESTAMP WITH TIME ZONE,
  cancel_at_period_end BOOLEAN DEFAULT FALSE,
  payment_method JSONB,
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE (user_id)
);

-- Add row level security policies
ALTER TABLE user_subscriptions ENABLE ROW LEVEL SECURITY;

-- Allow users to view their own subscription
CREATE POLICY "Users can view own subscription"
  ON user_subscriptions
  FOR SELECT
  USING (auth.uid() = user_id);

-- Function to automatically update the updated_at column
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add triggers to update the updated_at column
CREATE TRIGGER update_user_profiles_updated_at
  BEFORE UPDATE ON user_profiles
  FOR EACH ROW
  EXECUTE PROCEDURE update_updated_at_column();

CREATE TRIGGER update_resumes_updated_at
  BEFORE UPDATE ON resumes
  FOR EACH ROW
  EXECUTE PROCEDURE update_updated_at_column();

CREATE TRIGGER update_user_subscriptions_updated_at
  BEFORE UPDATE ON user_subscriptions
  FOR EACH ROW
  EXECUTE PROCEDURE update_updated_at_column();

-- Create storage buckets for profile photos
INSERT INTO storage.buckets (id, name, public) 
VALUES ('profile_photos', 'Profile Photos', true);

-- Set up storage policies
CREATE POLICY "Users can upload own profile photos"
  ON storage.objects
  FOR INSERT
  WITH CHECK (
    bucket_id = 'profile_photos' AND
    auth.uid() = (storage.foldername(name))[1]::uuid
  );

CREATE POLICY "Users can update own profile photos" 
  ON storage.objects 
  FOR UPDATE
  USING (
    bucket_id = 'profile_photos' AND 
    auth.uid() = (storage.foldername(name))[1]::uuid
  );

CREATE POLICY "Users can read own profile photos" 
  ON storage.objects 
  FOR SELECT
  USING (
    bucket_id = 'profile_photos' AND 
    auth.uid() = (storage.foldername(name))[1]::uuid
  );

CREATE POLICY "Public reads for profile photos" 
  ON storage.objects 
  FOR SELECT
  USING (bucket_id = 'profile_photos');

CREATE POLICY "Users can delete own profile photos" 
  ON storage.objects 
  FOR DELETE
  USING (
    bucket_id = 'profile_photos' AND 
    auth.uid() = (storage.foldername(name))[1]::uuid
  ); 

-- Create a function to automatically create a user profile when a new user signs up
CREATE OR REPLACE FUNCTION public.create_profile_on_signup()
RETURNS TRIGGER AS $$
DECLARE
  first_name_val TEXT;
  last_name_val TEXT;
  email_val TEXT;
BEGIN
  -- Extract values with fallbacks
  first_name_val := COALESCE(NEW.raw_user_meta_data->>'first_name', '');
  last_name_val := COALESCE(NEW.raw_user_meta_data->>'last_name', '');
  email_val := COALESCE(NEW.email, '');
  
  -- Ensure we have at least some values to meet NOT NULL constraints
  IF first_name_val = '' THEN
    first_name_val := 'User';
  END IF;
  
  IF last_name_val = '' THEN
    last_name_val := SUBSTRING(NEW.id::text FROM 1 FOR 8);
  END IF;
  
  IF email_val = '' THEN
    email_val := 'user-' || NEW.id || '@example.com';
  END IF;
  
  -- Insert the profile
  INSERT INTO public.user_profiles (
    user_id,
    first_name,
    last_name,
    email
  ) VALUES (
    NEW.id,
    first_name_val,
    last_name_val,
    email_val
  );
  
  RETURN NEW;
EXCEPTION
  WHEN others THEN
    -- Log error but don't prevent user creation
    RAISE NOTICE 'Error creating user profile: %', SQLERRM;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create a trigger to call the function when a new user is created
CREATE OR REPLACE TRIGGER create_profile_on_signup_trigger
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.create_profile_on_signup(); 