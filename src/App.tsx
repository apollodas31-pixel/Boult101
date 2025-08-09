import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import ResumeBuilder from './pages/ResumeBuilder';
import Dashboard from './pages/Dashboard';
import LandingPage from './pages/LandingPage';
import { ResumeProvider, useResume, loadUserProfile } from './contexts/ResumeContext';
import { TemplateProvider } from './contexts/TemplateContext';
import { SupabaseProvider, useSupabase } from './lib/supabase';
import './App.css';
import { useEffect } from 'react';
import { userProfileService } from './lib/supabase/service';
import BlogPage from './pages/blog/BlogPage';
import BlogPostPage from './pages/blog/BlogPostPage';

interface UserProfile {
  first_name?: string;
  last_name?: string;
  job_title?: string;
  email?: string;
  avatar_url?: string;
}

function App() {
  return (
    <div className="App">
      {/* App content */}
      <SupabaseProvider>
        <ResumeProvider>
          <TemplateProvider>
            <Router>
              <ProfileLoader />
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/dashboard" element={<DashboardWrapper />} />
                <Route path="/resume/:resumeId" element={<ResumeBuilderWrapper />} />
                <Route path="/resume/new" element={<ResumeBuilderWrapper isNew={true} />} />
                <Route path="/blog" element={<BlogPage />} />
                <Route path="/blog/:slug" element={<BlogPostPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Router>
          </TemplateProvider>
        </ResumeProvider>
      </SupabaseProvider>
    </div>
  );
}

// Wrapper components to provide navigation functionality
function DashboardWrapper() {
  const navigate = useNavigate();
  const { dispatch } = useResume();
  const { user } = useSupabase();

  useEffect(() => {
    // If there's no user, redirect to home
    if (!user) {
      navigate('/', { replace: true });
    }
  }, [user, navigate]);
  
  const handleResumeEdit = (resumeId: string) => {
    navigate(`/resume/${resumeId}`);
  };
  
  const handleCreateNewResume = async () => {
    try {
      // Get the current user profile to preserve personal details
      const { data: profile, error } = await userProfileService.getCurrentUserProfile() as { data: UserProfile | null; error: any };

      if (error) {
        console.error("Error fetching user profile:", error);
        // Fallback to empty details if profile fetch fails
      }

      // Reset the resume but preserve essential personal details
      dispatch({ 
        type: 'RESET_RESUME', 
        payload: { 
          id: crypto.randomUUID(),
          dbId: null,
          personalDetails: {
            firstName: profile?.first_name || '',
            lastName: profile?.last_name || '',
            jobTitle: profile?.job_title || '',
            email: profile?.email || '',
            phone: '', // Clear non-essential fields
            address: '', // Clear non-essential fields
            photo: profile?.avatar_url || ''
          },
          employmentHistory: [],
          education: [],
          skills: [],
          summary: '',
          templateId: 'toronto', // Default template
          accentColor: '#2563eb', // Default blue color
          fontSettings: {
            primary: 'Inter',
            secondary: 'Inter',
            size: 'medium',
            spacing: 100,
          },
          paperFormat: 'A4',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          isEmptyResume: false,
        } 
      });
      
      navigate('/resume/new');
    } catch (err) {
      console.error("Unexpected error creating new resume:", err);
      // Still navigate to allow user to create a resume manually
    navigate('/resume/new');
    }
  };
  
  return (
    <Dashboard 
      onResumeEdit={handleResumeEdit}
      onCreateNewResume={handleCreateNewResume}
    />
  );
}

function ResumeBuilderWrapper({ isNew = false }: { isNew?: boolean }) {
  const navigate = useNavigate();
  const { user } = useSupabase();
  
  const handleDashboardClick = () => {
    if (user) {
    navigate('/dashboard');
    } else {
      // If no user, redirect to home
      navigate('/');
    }
  };
  
  return <ResumeBuilder onDashboardClick={handleDashboardClick} isNewResume={isNew} />;
}

function ProfileLoader() {
  const { user } = useSupabase();
  const { dispatch } = useResume();

  useEffect(() => {
    if (user) {
      console.log("User detected, loading profile...");
      loadUserProfile(dispatch);
    }
  }, [user, dispatch]);

  return null; // This component doesn't render anything
}

export default App;