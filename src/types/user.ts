import { User } from '@supabase/supabase-js';

export interface UserProfile {
  id?: string;
  user_id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  job_title?: string;
  company?: string;
  location?: string;
  avatar_url?: string;
  bio?: string;
  website?: string;
  social_links?: {
    linkedin?: string;
    twitter?: string;
    github?: string;
    other?: string;
  };
  preferences?: {
    theme?: 'light' | 'dark' | 'system';
    email_notifications?: boolean;
  };
  created_at?: string;
  updated_at?: string;
}

export interface UserWithProfile extends User {
  profile?: UserProfile;
}

export interface UserSubscription {
  id: string;
  user_id: string;
  status: 'active' | 'trialing' | 'canceled' | 'incomplete' | 'past_due' | 'unpaid';
  plan: 'free' | 'basic' | 'premium' | 'professional';
  current_period_end: string;
  created_at: string;
  updated_at: string;
} 