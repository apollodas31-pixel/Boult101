import React, { useState, useEffect, useMemo, lazy, Suspense, useRef } from 'react';
import { useResume } from '../contexts/ResumeContext';
import { templates } from '../data/templates';
import { Link, useNavigate } from 'react-router-dom';
import '../styles/LandingPage.css';
import { FiGrid, FiFileText, FiBriefcase, FiMessageSquare, FiBarChart2, FiTrendingUp, FiStar, FiLogOut, FiDollarSign, FiAward, FiTarget, FiCompass, FiZap, FiSettings, FiUser, FiCreditCard, FiHelpCircle, FiShield } from 'react-icons/fi';
import LogoIcon from '../components/LogoIcon';
import { userProfileService, resumeService } from '../lib/supabase/service';
import { supabase } from '../lib/supabase/client';
import NewResumeModal from '../components/ui/NewResumeModal';
import ResumeUploadModal from '../components/ui/ResumeUploadModal';
import { extractResumeData } from '../services/geminiService';
import ResumeProcessingAnimation from '../components/ui/ResumeProcessingAnimation';

// Lazy load components for better performance
const AIAssistant = lazy(() => import('../components/ai/AIAssistant'));
const JobSuggestions = lazy(() => import('../components/jobs/JobSuggestions'));
const ResumeAnalysis = lazy(() => import('../components/analysis/ResumeAnalysis'));
const CareerSuggestions = lazy(() => import('../components/analysis/CareerSuggestions'));
const CertificationPrep = lazy(() => import('../components/certification/CertificationPrep'));
const InterviewSimulator = lazy(() => import('../components/interview/InterviewSimulator'));
const ProfilePage = lazy(() => import('../components/profile/ProfilePage'));
const ManageSubscription = lazy(() => import('../components/subscription/ManageSubscription'));
const SalaryAnalyzer = lazy(() => import('../components/analyzer/SalaryAnalyzer'));
const SkillGapAnalyzer = lazy(() => import('../components/skillanalyzer/SkillGapAnalyzer'));
const ATSChecker = lazy(() => import('../components/analysis/ATSChecker'));
const MarketSentimentAnalyzer = lazy(() => import('../components/analysis/MarketSentimentAnalyzer'));

interface DashboardProps {
  onResumeEdit: (resumeId: string) => void;
  onCreateNewResume: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onResumeEdit, onCreateNewResume }) => {
  const { resume, dispatch } = useResume();
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [sidebarOpen, setSidebarOpen] = useState(!isMobile);
  const [activeComponent, setActiveComponent] = useState<'dashboard' | 'resumeAnalysis' | 'careerSuggestions' | 'certificationPrep' | 'interviewSimulator' | 'profile' | 'subscription' | 'salaryAnalyzer' | 'skillGapAnalyzer' | 'atsChecker' | 'documents'>('dashboard');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const settingsRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const [isEditingJobTitle, setIsEditingJobTitle] = useState(false);
  const [jobTitle, setJobTitle] = useState(resume.personalDetails.jobTitle || '');
  const [userResumes, setUserResumes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNewResumeModal, setShowNewResumeModal] = useState(false);
  const [showResumeUploadModal, setShowResumeUploadModal] = useState(false);
  const [isProcessingResume, setIsProcessingResume] = useState(false);
  
  useEffect(() => {
    setJobTitle(resume.personalDetails.jobTitle || '');
  }, [resume.personalDetails.jobTitle]);
  
  // Handle window resize for responsiveness
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (!mobile && !sidebarOpen) setSidebarOpen(true);
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [sidebarOpen]);

  // Calculate resume completion percentage - memoized for performance
  const calculateCompletion = useMemo(() => {
    let score = 0; // Start with 0 as base score
      
    // Personal details section - total 30%
    let personalDetailsScore = 0;
    if (resume.personalDetails.firstName && resume.personalDetails.lastName) personalDetailsScore += 5;
    if (resume.personalDetails.jobTitle) personalDetailsScore += 10;
    if (resume.personalDetails.email && resume.personalDetails.phone) personalDetailsScore += 10;
    if (resume.personalDetails.address) personalDetailsScore += 5;
    
    // Major sections - total 70%
    let majorSectionsScore = 0;
    if (resume.employmentHistory.length > 0) majorSectionsScore += 25;
    if (resume.education.length > 0) majorSectionsScore += 15;
    if (resume.skills.length > 0) majorSectionsScore += 10;
    if (resume.summary && resume.summary.length > 50) majorSectionsScore += 20;
    
    score = personalDetailsScore + majorSectionsScore;
    return Math.min(score, 100);
  }, [resume.personalDetails, resume.employmentHistory.length, resume.education.length, resume.skills.length, resume.summary]);

  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return `${date.getDate()} ${date.toLocaleString('default', { month: 'short' })}, ${date.toLocaleString('default', { hour: '2-digit', minute: '2-digit' })}`;
  };

  // Get the current template
  const currentTemplate = templates.find(t => t.id === resume.templateId) || templates[0];

  // Toggle sidebar for mobile view
  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  // Close settings dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (settingsRef.current && !settingsRef.current.contains(event.target as Node)) {
        setSettingsOpen(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [settingsRef]);

  // Handle profile link click
  const handleProfileClick = (e: React.MouseEvent) => {
    e.preventDefault();
    setActiveComponent('profile');
    setSettingsOpen(false);
  };

  // Handle subscription management click
  const handleSubscriptionClick = (e: React.MouseEvent) => {
    e.preventDefault();
    setActiveComponent('subscription');
    setSettingsOpen(false);
  };

  // Handle sign out
  const handleSignOut = (e: React.MouseEvent) => {
    e.preventDefault();
    // In a real app, you would call your auth service to log out the user
    // For now, we'll just navigate to the landing page
    navigate('/');
  };

  const handleJobTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setJobTitle(e.target.value);
  };

  const saveJobTitle = async () => {
    setIsEditingJobTitle(false);
    
    // Update the context
    dispatch({
      type: 'UPDATE_PERSONAL_DETAILS',
      payload: { jobTitle: jobTitle }
    });

    // Save to Supabase
    try {
      await userProfileService.upsertProfile({ job_title: jobTitle });
    } catch (error) {
      console.error("Failed to save job title:", error);
    }
  };

  const handleJobTitleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      saveJobTitle();
    }
    if (e.key === 'Escape') {
      setIsEditingJobTitle(false);
      setJobTitle(resume.personalDetails.jobTitle || ''); // Revert changes
    }
  };

  // Fetch user's resumes from Supabase
  useEffect(() => {
    const fetchUserResumes = async () => {
      try {
        setLoading(true);
        console.log("Fetching user resumes...");
        const { data, error } = await resumeService.getUserResumes();
        
        if (error) {
          console.error("Error fetching user resumes:", error);
          return;
        }
        
        if (data) {
          console.log("Fetched resumes:", data.length);
          setUserResumes(data);
        } else {
          console.log("No resumes found");
          setUserResumes([]);
        }
      } catch (err) {
        console.error("Unexpected error fetching resumes:", err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchUserResumes();
    
    // Listen for auth state changes
    const { data: authListener } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_IN') {
        console.log("User signed in, fetching resumes...");
        fetchUserResumes();
      }
    });
    
    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  // Check if user has a resume with data stored in Supabase or in the current session
  const hasStoredResume = useMemo(() => {
    // First check if we have any resumes from Supabase
    if (userResumes && userResumes.length > 0) {
      return true;
    }
    
    // If no resumes from Supabase, check if the current resume has any content
    // We consider a resume to have content if it has any employment history, education, or skills
    // or if the summary is not empty, or if isEmptyResume flag is not set
    if (
      !resume.isEmptyResume || 
      resume.employmentHistory.length > 0 || 
      resume.education.length > 0 || 
      resume.skills.length > 0 || 
      (resume.summary && resume.summary.trim().length > 0)
    ) {
      return true;
    }
    
    // If no resumes from Supabase and no content in current resume, don't show the resume card
    return false;
  }, [userResumes, resume.employmentHistory.length, resume.education.length, resume.skills.length, resume.summary, resume.isEmptyResume]);

  // Handle resume deletion
  const handleDeleteResume = async () => {
    if (!window.confirm("Are you sure you want to discard this resume? This action cannot be undone.")) {
      return;
    }
    
    try {
      // Get current user profile to preserve personal details
      const { data: profileData, error: profileError } = await userProfileService.getCurrentUserProfile() as { 
        data: { 
          first_name?: string; 
          last_name?: string; 
          job_title?: string; 
          email?: string; 
          avatar_url?: string; 
        } | null; 
        error: any;
      };
      
      if (profileError) {
        console.error("Error fetching user profile:", profileError);
      }
      
      // If resume is stored in Supabase
      if (userResumes.length > 0) {
        // Get the latest resume (first in the array, since they're ordered by updated_at desc)
        const latestResume = userResumes[0];
        
        console.log("Deleting resume with ID:", latestResume.id);
        
        // Delete the resume from Supabase
        const { error } = await resumeService.deleteResume(latestResume.id);
        
        if (error) {
          console.error("Error deleting resume:", error);
          alert("Failed to delete resume. Please try again.");
          return;
        }
        
        console.log("Resume deleted successfully from Supabase");
        
        // Verify the resume was deleted
        const { data: checkData } = await supabase
          .from('resumes')
          .select('id')
          .eq('id', latestResume.id)
          .single();
        
        if (checkData) {
          console.error("Resume still exists in database after deletion:", checkData);
          alert("There was an issue deleting your resume. Please try again.");
          return;
        }
        
        // Remove from local state
        setUserResumes([]);
      } else {
        console.log("No resumes found in Supabase to delete");
      }
      
      // Reset local resume state
      // Create a new empty resume but preserve personal details from profile
      const emptyResume = {
        id: crypto.randomUUID(),
        personalDetails: {
          firstName: profileData?.first_name || '',
          lastName: profileData?.last_name || '',
          jobTitle: profileData?.job_title || '',
          email: profileData?.email || '',
          phone: '', // Clear resume-specific fields
          address: '', // Clear resume-specific fields
          photo: profileData?.avatar_url || ''
        },
        employmentHistory: [],
        education: [],
        skills: [],
        summary: '',
        templateId: 'toronto', // Keep the same template
        accentColor: resume.accentColor, // Keep the same accent color
        fontSettings: resume.fontSettings, // Keep the same font settings
        paperFormat: resume.paperFormat, // Keep the same paper format
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        isEmptyResume: true // Add a flag to indicate this is an empty resume
      };
      
      // Update the resume context
      dispatch({ type: 'RESET_RESUME', payload: emptyResume });
      
      // Clear localStorage
      localStorage.removeItem('resume');
      
      // Notify user
      alert("Resume has been successfully discarded.");
      
    } catch (err) {
      console.error("Unexpected error deleting resume:", err);
      alert("Failed to discard resume. Please try again.");
    }
  };
  
  const handleDuplicateResume = () => {
    // Close the new resume modal
    setShowNewResumeModal(false);
    // Show the resume upload modal
    setShowResumeUploadModal(true);
  };
  
  const handleResumeUpload = async (file: File) => {
    try {
      setIsProcessingResume(true);
      
      // Extract resume data using Gemini API
      const resumeData = await extractResumeData(file);
      
      // Update the resume context with the extracted data
      dispatch({ type: 'RESET_RESUME', payload: resumeData });
      
      // Close the upload modal
      setShowResumeUploadModal(false);
      
      // Navigate to the resume builder
      navigate('/resume/new');
    } catch (error) {
      console.error('Error processing resume:', error);
      
      // Provide more specific error messages based on the error type
      if (error instanceof Error) {
        if (error.message.includes('API key')) {
          alert('API key configuration issue. Please contact support.');
        } else if (error.message.includes('deprecated')) {
          alert('We\'re currently updating our AI service. Please try again later or create a resume manually.');
        } else if (error.message.includes('Failed to convert file')) {
          alert('Unable to read the uploaded file. Please try a different file format or create a resume manually.');
        } else {
          alert('Failed to process resume. Please try again or create a resume manually.');
        }
      } else {
        alert('Failed to process resume. Please try again or create a resume manually.');
      }
    } finally {
      setIsProcessingResume(false);
    }
  };
  
  return (
    <div className="flex flex-col md:flex-row h-screen w-full bg-gray-50 relative overflow-hidden">
      {/* Mobile header */}
      {isMobile && (
        <div className="dashboard-header">
          <button className="p-2" onClick={toggleSidebar}>
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" />
            </svg>
          </button>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white font-medium text-sm">
              {resume.personalDetails.firstName ? resume.personalDetails.firstName.charAt(0) : 'U'}
            </div>
            <span className="font-medium">
              {resume.personalDetails.firstName ? resume.personalDetails.firstName : 'User'}
            </span>
          </div>
          {/* Mobile Upgrade button - This is now handled in the sidebar for a cleaner look */}
        </div>
      )}

      {/* Sidebar */}
      <div 
        className={`${isMobile ? 'fixed inset-0 z-20 transform transition-transform duration-300 ease-in-out' : 'md:relative'} 
                   ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} 
                   md:translate-x-0 md:w-64 bg-indigo-50/70 backdrop-blur-lg border-r border-white/20 flex flex-col dashboard-sidebar h-screen`}
      >
        <div className="flex items-center justify-start pl-4 h-16 border-b border-white/20 flex-shrink-0">
          <LogoIcon className="h-6 w-auto" />
        </div>

        {/* Overlay for mobile */}
        {isMobile && sidebarOpen && (
          <div 
            className="fixed inset-0 bg-gray-600 bg-opacity-50 z-10" 
            onClick={toggleSidebar}
          ></div>
        )}
        
        {/* Close button for mobile */}
        {isMobile && (
          <button 
            className="absolute top-2 right-2 p-2 rounded-full bg-gray-100/50 text-gray-600"
            onClick={toggleSidebar}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}

        {/* User profile */}
        <div className="p-4 border-b border-white/20 flex-shrink-0">
          <div className="flex items-center">
            <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-md overflow-hidden">
              {resume.personalDetails.photo ? (
                <img src={resume.personalDetails.photo} alt="User" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-500 to-indigo-600">
              {resume.personalDetails.firstName ? resume.personalDetails.firstName.charAt(0) : 'U'}
                </div>
              )}
            </div>
            <div className="ml-3 flex-1 min-w-0">
              <div className="font-semibold text-gray-800 truncate">
                {resume.personalDetails.firstName 
                  ? `${resume.personalDetails.firstName} ${resume.personalDetails.lastName}`
                  : 'User Profile'}
              </div>
              <div 
                className="text-sm text-gray-500 truncate cursor-pointer"
                onClick={() => setIsEditingJobTitle(true)}
              >
                {isEditingJobTitle ? (
                  <input
                    type="text"
                    value={jobTitle}
                    onChange={handleJobTitleChange}
                    onBlur={saveJobTitle}
                    onKeyDown={handleJobTitleKeyDown}
                    className="bg-transparent border-b border-indigo-300 focus:outline-none w-full"
                    autoFocus
                  />
                ) : (
                  jobTitle || 'Set your target role'
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="mt-2 flex-1 flex flex-col px-2">
          <div className="py-2">
            <ul>
              <li>
                <a 
                  href="#" 
                  className={`flex items-center px-3 py-2.5 rounded-lg transition-all duration-200 ${activeComponent === 'dashboard' ? 'text-white bg-gradient-to-r from-blue-500 to-indigo-600 shadow-md' : 'text-gray-700 hover:bg-gray-100/50'}`}
                  onClick={(e) => {
                    e.preventDefault();
                    setActiveComponent('dashboard');
                    if (isMobile) setSidebarOpen(false);
                  }}
                >
                  <FiGrid className="w-5 h-5 mr-3" />
                  <span className="font-medium">Dashboard</span>
                </a>
              </li>
              <li>
                <a 
                  href="#" 
                  className={`flex items-center px-3 py-2.5 rounded-lg transition-all duration-200 ${activeComponent === 'documents' ? 'text-white bg-gradient-to-r from-blue-500 to-indigo-600 shadow-md' : 'text-gray-700 hover:bg-gray-100/50'}`}
                  onClick={(e) => {
                    e.preventDefault();
                    setActiveComponent('documents');
                    if (isMobile) setSidebarOpen(false);
                  }}
                >
                  <FiFileText className="w-5 h-5 mr-3" />
                  <span className="font-medium">Documents</span>
                </a>
              </li>
              <li>
                <a 
                  href="#" 
                  className={`flex items-center px-3 py-2.5 rounded-lg transition-all duration-200 ${activeComponent === 'atsChecker' ? 'text-white bg-gradient-to-r from-blue-500 to-indigo-600 shadow-md' : 'text-gray-700 hover:bg-gray-100/50'}`}
                  onClick={(e) => {
                    e.preventDefault();
                    setActiveComponent('atsChecker');
                    if (isMobile) setSidebarOpen(false);
                  }}
                >
                  <FiCompass className="w-5 h-5 mr-3" />
                  <span className="font-medium">ATS Checker</span>
                </a>
              </li>
            </ul>
          </div>
          
          <div className="border-t border-white/20 mx-3 my-2"></div>

          <div className="py-2">
            <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 px-3 bg-gray-50/50 py-1 rounded-md">
              Advanced Tools
            </div>
            <ul>
              <li>
                <a 
                  href="#" 
                  className={`flex items-center px-3 py-2.5 rounded-lg transition-all duration-200 ${activeComponent === 'interviewSimulator' ? 'text-white bg-gradient-to-r from-blue-500 to-indigo-600 shadow-md' : 'text-gray-700 hover:bg-gray-100/50'}`}
                  onClick={(e) => {
                    e.preventDefault();
                    setActiveComponent('interviewSimulator');
                    if (isMobile) setSidebarOpen(false);
                  }}
                >
                  <FiMessageSquare className="w-5 h-5 mr-3" />
                  <span className="font-medium">Interview Simulator</span>
                </a>
              </li>
              <li>
                <a 
                  href="#" 
                  className={`flex items-center px-3 py-2.5 rounded-lg transition-all duration-200 ${activeComponent === 'resumeAnalysis' ? 'text-white bg-gradient-to-r from-blue-500 to-indigo-600 shadow-md' : 'text-gray-700 hover:bg-gray-100/50'}`}
                  onClick={(e) => {
                    e.preventDefault();
                    setActiveComponent('resumeAnalysis');
                    if (isMobile) setSidebarOpen(false);
                  }}
                >
                  <FiBarChart2 className="w-5 h-5 mr-3" />
                  <span className="font-medium">Resume Analysis</span>
                </a>
              </li>
              <li>
                <a 
                  href="#" 
                  className={`flex items-center px-3 py-2.5 rounded-lg transition-all duration-200 ${activeComponent === 'careerSuggestions' ? 'text-white bg-gradient-to-r from-blue-500 to-indigo-600 shadow-md' : 'text-gray-700 hover:bg-gray-100/50'}`}
                  onClick={(e) => {
                    e.preventDefault();
                    setActiveComponent('careerSuggestions');
                    if (isMobile) setSidebarOpen(false);
                  }}
                >
                  <FiTrendingUp className="w-5 h-5 mr-3" />
                  <span className="font-medium">Career Suggestions</span>
                </a>
              </li>
              <li>
                <a 
                  href="#" 
                  className={`flex items-center px-3 py-2.5 rounded-lg transition-all duration-200 ${activeComponent === 'salaryAnalyzer' ? 'text-white bg-gradient-to-r from-blue-500 to-indigo-600 shadow-md' : 'text-gray-700 hover:bg-gray-100/50'}`}
                  onClick={(e) => {
                    e.preventDefault();
                    setActiveComponent('salaryAnalyzer');
                    if (isMobile) setSidebarOpen(false);
                  }}
                >
                  <FiDollarSign className="w-5 h-5 mr-3" />
                  <span className="font-medium">Salary Analyzer</span>
                </a>
              </li>
              <li>
                <a 
                  href="#" 
                  className={`flex items-center px-3 py-2.5 rounded-lg transition-all duration-200 ${activeComponent === 'skillGapAnalyzer' ? 'text-white bg-gradient-to-r from-blue-500 to-indigo-600 shadow-md' : 'text-gray-700 hover:bg-gray-100/50'}`}
                  onClick={(e) => {
                    e.preventDefault();
                    setActiveComponent('skillGapAnalyzer');
                    if (isMobile) setSidebarOpen(false);
                  }}
                >
                  <FiTarget className="w-5 h-5 mr-3" />
                  <span className="font-medium">Skill Gap Analysis</span>
                </a>
              </li>
              <li>
                <a 
                  href="#" 
                  className={`flex items-center px-3 py-2.5 rounded-lg transition-all duration-200 ${activeComponent === 'certificationPrep' ? 'text-white bg-gradient-to-r from-blue-500 to-indigo-600 shadow-md' : 'text-gray-700 hover:bg-gray-100/50'}`}
                  onClick={(e) => {
                    e.preventDefault();
                    setActiveComponent('certificationPrep');
                    if (isMobile) setSidebarOpen(false);
                  }}
                >
                  <FiAward className="w-5 h-5 mr-3" />
                  <span className="font-medium">Certification Prep</span>
                </a>
              </li>
            </ul>
          </div>
        </nav>
        
      </div>

      {/* Main content */}
      <div className="flex-1 overflow-auto p-0 h-full w-full">
        {/* Main content */}
        <div className="absolute top-4 right-8 z-10 flex items-center space-x-4">
          {/* Upgrade Button - Only visible on dashboard home */}
          {!isMobile && activeComponent === 'dashboard' && (
              <button 
              className="group relative flex items-center justify-center gap-2 bg-gradient-to-r from-yellow-400 via-red-500 to-pink-500 text-white font-semibold py-2.5 px-5 rounded-lg transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                onClick={() => window.open('/pricing', '_blank')}
                aria-label="Upgrade to Pro version"
              >
              <FiZap className="w-5 h-5 mr-1 group-hover:animate-pulse" />
              Upgrade to Pro
            </button>
          )}

          {/* Settings Icon with Dropdown - Hide in profile and subscription sections */}
          {activeComponent !== 'profile' && activeComponent !== 'subscription' && (
            <div className="relative" ref={settingsRef}>
              <button 
                className={`p-2.5 rounded-full ${settingsOpen ? 'bg-blue-50 text-blue-600 ring-2 ring-blue-200' : 'bg-white text-gray-700 hover:bg-gray-100'} shadow-md transition-all duration-200 focus:outline-none`}
                onClick={() => setSettingsOpen(!settingsOpen)}
                aria-label="Settings"
              >
                <FiSettings className={`w-5 h-5 transition-transform duration-300 ${settingsOpen ? 'rotate-90' : ''}`} />
              </button>
              
              {settingsOpen && (
                <div 
                  className="absolute right-0 mt-3 w-72 origin-top-right rounded-xl bg-white shadow-xl ring-1 ring-black ring-opacity-5 focus:outline-none z-20 overflow-hidden animate-fadeIn"
                  role="menu" aria-orientation="vertical" aria-labelledby="menu-button"
                >
                  <div className="px-6 py-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-gray-100">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-md">
                        {resume.personalDetails.firstName ? resume.personalDetails.firstName.charAt(0) : 'U'}
                      </div>
                      <div className="ml-3">
                        <p className="text-sm font-semibold text-gray-900 truncate">
                          {resume.personalDetails.firstName 
                            ? `${resume.personalDetails.firstName} ${resume.personalDetails.lastName}`
                            : 'User Profile'}
                        </p>
                        <p className="text-xs text-gray-500 truncate mt-0.5">
                          {resume.personalDetails.email || 'user@example.com'}
                        </p>
              </div>
            </div>
                  </div>
                  
                  <div className="py-2" role="none">
                    <div className="px-3 py-1.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Account
                    </div>
                    <a 
                      href="#" 
                      className="group flex items-center px-4 py-2.5 text-sm hover:bg-blue-50 transition-colors duration-150" 
                      role="menuitem"
                      onClick={handleProfileClick}
                    >
                      <div className="mr-3 h-8 w-8 rounded-md bg-blue-100 flex items-center justify-center text-blue-600 group-hover:bg-blue-200 transition-colors duration-150">
                        <FiUser className="h-5 w-5" />
                      </div>
                      <div>
                        <span className="font-medium text-gray-700 group-hover:text-blue-700 transition-colors duration-150">Your Profile</span>
                        <p className="text-xs text-gray-500 mt-0.5">View and edit your information</p>
                      </div>
                    </a>
                    <a href="#" className="group flex items-center px-4 py-2.5 text-sm hover:bg-blue-50 transition-colors duration-150" role="menuitem" onClick={handleSubscriptionClick}>
                      <div className="mr-3 h-8 w-8 rounded-md bg-purple-100 flex items-center justify-center text-purple-600 group-hover:bg-purple-200 transition-colors duration-150">
                        <FiCreditCard className="h-5 w-5" />
                      </div>
                      <div>
                        <span className="font-medium text-gray-700 group-hover:text-blue-700 transition-colors duration-150">Manage Subscription</span>
                        <p className="text-xs text-gray-500 mt-0.5">View plan and billing details</p>
                      </div>
                    </a>
                  </div>
                  
                  <div className="py-2 border-t border-gray-100" role="none">
                    <a href="#" className="group flex items-center px-4 py-2.5 text-sm hover:bg-red-50 transition-colors duration-150" role="menuitem" onClick={handleSignOut}>
                      <div className="mr-3 h-8 w-8 rounded-md bg-red-100 flex items-center justify-center text-red-600 group-hover:bg-red-200 transition-colors duration-150">
                        <FiLogOut className="h-5 w-5" />
                      </div>
                      <div>
                        <span className="font-medium text-red-600">Sign Out</span>
                        <p className="text-xs text-red-400 mt-0.5">Log out of your account</p>
                      </div>
                    </a>
                  </div>
                </div>
              )}
          </div>
        )}
        </div>
        
        <div className="w-full h-full p-4 md:p-8">
          {activeComponent === 'dashboard' ? (
            <>
          <h1 className="text-xl md:text-2xl font-bold text-gray-800 mb-4 md:mb-6">Your Resumes</h1>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
            {/* Create New Resume Card - Now on the left side with A4 aspect ratio */}
            <div 
              className="bg-white rounded-lg shadow-md overflow-hidden border border-gray-200 flex flex-col cursor-pointer hover:bg-gray-50 transition-colors max-w-[240px] mx-auto w-full"
              onClick={() => setShowNewResumeModal(true)}
            >
              <div className="relative" style={{ paddingBottom: "141.4%" }}>
                <div className="absolute inset-0 flex flex-col items-center justify-center p-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-3">
                    <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                  </div>
                  <h3 className="font-bold text-gray-900 text-center text-sm">New Resume</h3>
                  <p className="text-gray-500 text-xs text-center mt-2">
                    Create a tailored resume for each job application.
                  </p>
                </div>
              </div>
            </div>
            
            {/* Current Resume Card - Only shown if user has a resume */}
            {hasStoredResume && (
              <div className="bg-white rounded-lg shadow-md overflow-hidden border border-gray-200 max-w-[240px] mx-auto w-full">
                <div className="relative" style={{ paddingBottom: "141.4%" }}>
                  <div className="absolute inset-0 flex flex-col">
                    {/* X icon for discarding resume */}
                    <button 
                      className="absolute top-2 right-2 z-10 bg-white rounded-full p-1 shadow-sm hover:bg-gray-100 transition-colors"
                      onClick={handleDeleteResume}
                      title="Discard resume"
                    >
                      <svg className="w-3 h-3 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                    
                    {/* Resume completion indicator */}
                    <div className="absolute top-2 left-2 z-10">
                      <div className="relative w-10 h-10">
                        <svg className="w-10 h-10 transform -rotate-90" viewBox="0 0 36 36">
                          <circle 
                            cx="18" 
                            cy="18" 
                            r="16" 
                            fill="none" 
                            className="stroke-gray-200" 
                            strokeWidth="3"
                          />
                          <circle 
                            cx="18" 
                            cy="18" 
                            r="16" 
                            fill="none" 
                            className={`${calculateCompletion >= 75 ? 'stroke-green-500' : calculateCompletion >= 50 ? 'stroke-blue-500' : calculateCompletion >= 25 ? 'stroke-yellow-500' : 'stroke-red-500'}`}
                            strokeWidth="3"
                            strokeDasharray="100"
                            strokeDashoffset={100 - calculateCompletion}
                            strokeLinecap="round"
                          />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="text-xs font-semibold">{calculateCompletion}%</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="h-[70%] bg-gray-100 flex items-center justify-center">
                      <img 
                        src={currentTemplate.thumbnail} 
                        alt="Resume preview" 
                        className="h-full object-contain"
                        onError={(e: React.SyntheticEvent<HTMLImageElement>) => {
                          const target = e.currentTarget;
                          target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjEwIiBoZWlnaHQ9IjI5NyIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjEwIiBoZWlnaHQ9IjI5NyIgZmlsbD0iI2YzZjRmNiIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTgiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGFsaWdubWVudC1iYXNlbGluZT0ibWlkZGxlIiBmaWxsPSIjOWNhM2FmIj5SZXNlbXVlPC90ZXh0Pjwvc3ZnPg==';
                        }}
                      />
                    </div>
                    
                    <div className="p-3 flex flex-col justify-between h-[30%]">
                      <div>
                        <h3 className="font-medium text-gray-900 flex items-center text-sm">
                          {resume.personalDetails.firstName 
                            ? `${resume.personalDetails.firstName}'s Resume` 
                            : 'Untitled'} 
                          <button className="ml-1 text-gray-400 hover:text-gray-600">
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                            </svg>
                          </button>
                        </h3>
                        <p className="text-gray-500 text-xs">Updated {formatDate(resume.updatedAt)}</p>
                      </div>
                      
                      <div className="space-y-1 mt-1">
                        <button 
                          onClick={() => onResumeEdit(resume.id)}
                          className="w-full flex items-center justify-center text-blue-600 py-1 px-2 border border-blue-600 rounded text-xs font-medium hover:bg-blue-50"
                        >
                          Continue Editing
                        </button>
                        
                        <button className="w-full flex items-center justify-center text-gray-600 py-1 px-2 border border-gray-300 rounded text-xs font-medium hover:bg-gray-50">
                          <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                          </svg>
                          Download PDF
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            {/* Market Sentiment Analyzer - Only shown when there's no resume */}
            {!hasStoredResume && (
              <div className="md:col-span-2">
                <Suspense fallback={<div className="p-4 bg-white rounded-lg shadow text-center w-full">Loading market data...</div>}>
                  <MarketSentimentAnalyzer />
                </Suspense>
              </div>
            )}
          </div>
          
          {/* Job Suggestions Section */}
              <div className="mt-6 md:mt-8 w-full">
                <Suspense fallback={<div className="p-4 bg-white rounded-lg shadow text-center w-full">Loading job suggestions...</div>}>
              <JobSuggestions 
                jobTitle={resume.personalDetails.jobTitle}
                city={resume.personalDetails.city}
                country={resume.personalDetails.country}
                location={resume.personalDetails.address}
              />
            </Suspense>
          </div>
              
              {/* AI Assistant - Only shown on dashboard home */}
              <Suspense fallback={<div className="fixed bottom-4 right-4 w-12 h-12 rounded-full bg-blue-100 animate-pulse"></div>}>
                <AIAssistant />
              </Suspense>
            </>
          ) : (
            <Suspense fallback={<div className="p-4 bg-white rounded-lg shadow text-center w-full h-full">Loading...</div>}>
              {(() => {
                switch (activeComponent) {
                  case 'resumeAnalysis':
                    return <ResumeAnalysis />;
                  case 'careerSuggestions':
                    return <CareerSuggestions />;
                  case 'certificationPrep':
                    return <CertificationPrep />;
                  case 'interviewSimulator':
                    return <InterviewSimulator />;
                  case 'profile':
                    return <ProfilePage onClose={() => setActiveComponent('dashboard')} />;
                  case 'subscription':
                    return <ManageSubscription onClose={() => setActiveComponent('dashboard')} />;
                  case 'salaryAnalyzer':
                    return <SalaryAnalyzer />;
                  case 'skillGapAnalyzer':
                    return <SkillGapAnalyzer />;
                  case 'atsChecker':
                    return <ATSChecker />;
                  case 'documents':
                    return <div className="p-6 bg-white rounded-lg shadow-md">
                      <h2 className="text-xl font-bold mb-4">Your Documents</h2>
                      <p className="text-gray-600 mb-6">Manage your resume documents and other job application materials.</p>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        <div className="border border-gray-200 rounded-lg p-4 flex flex-col items-center justify-center bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer">
                          <FiFileText className="w-10 h-10 text-blue-500 mb-3" />
                          <span className="font-medium text-gray-800">Upload Document</span>
                        </div>
                      </div>
                    </div>;
                  default:
                    return null;
                }
              })()}
            </Suspense>
          )}
        </div>
      </div>
      
      {showNewResumeModal && (
        <NewResumeModal
          onClose={() => setShowNewResumeModal(false)}
          onCreateFresh={onCreateNewResume}
          onDuplicate={handleDuplicateResume}
        />
      )}
      
      {showResumeUploadModal && (
        <ResumeUploadModal
          onClose={() => setShowResumeUploadModal(false)}
          onUpload={handleResumeUpload}
        />
      )}

      {isProcessingResume && <ResumeProcessingAnimation />}
    </div>
  );
};

export default Dashboard;
