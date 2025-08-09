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