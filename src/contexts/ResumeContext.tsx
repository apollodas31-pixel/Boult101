import React, { createContext, useReducer, useContext, useEffect } from 'react';
import { Resume, ResumeAction, FontSettings, PaperFormat } from '../types/resume';
import { v4 as uuidv4 } from 'uuid';
import { userProfileService, resumeService } from '../lib/supabase/service';
import { supabase } from '../lib/supabase/client';
import { AuthChangeEvent, Session } from '@supabase/supabase-js';

interface ResumeContextType {
  resume: Resume;
  dispatch: React.Dispatch<ResumeAction>;
  updateResume: (updatedResume: Resume) => void;
}

const initialResume: Resume = {
  id: uuidv4(),
  dbId: null,
  personalDetails: {
    firstName: '',
    lastName: '',
    jobTitle: '',
    email: '',
    phone: '',
    address: '',
    photo: ''
  },
  employmentHistory: [],
  education: [],
  skills: [],
  summary: '',
  templateId: 'toronto',
  accentColor: '#2563eb',
  fontSettings: {
    primary: 'Inter',
    secondary: 'Inter',
    size: 'medium',
    spacing: 100,
  },
  paperFormat: 'A4',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  isEmptyResume: true
};

const loadResumeFromStorage = (): Resume => {
  try {
    const savedResume = localStorage.getItem('resume');
    if (savedResume) {
      const parsed = JSON.parse(savedResume);
      return { ...initialResume, ...parsed, dbId: parsed.dbId || null };
    }
  } catch (error) {
    console.error('Error loading resume from localStorage:', error);
  }
  return initialResume;
};

const ResumeContext = createContext<ResumeContextType | undefined>(undefined);

function resumeReducer(state: Resume, action: ResumeAction): Resume {
  let updatedState: Resume;
  
  switch (action.type) {
    case 'SET_DB_ID':
      updatedState = { ...state, dbId: action.payload, updatedAt: new Date().toISOString() };
      break;
    case 'RESET_RESUME':
      return { ...action.payload, dbId: action.payload.dbId || state.dbId };
    case 'UPDATE_PERSONAL_DETAILS':
      updatedState = { ...state, personalDetails: { ...state.personalDetails, ...action.payload }, updatedAt: new Date().toISOString() };
      break;
    case 'ADD_EMPLOYMENT':
      updatedState = { ...state, employmentHistory: [...state.employmentHistory, { ...action.payload, id: uuidv4() }], updatedAt: new Date().toISOString() };
      break;
    case 'UPDATE_EMPLOYMENT':
      updatedState = { ...state, employmentHistory: state.employmentHistory.map((item, index) => index === action.payload.index ? action.payload.employment : item), updatedAt: new Date().toISOString() };
      break;
    case 'DELETE_EMPLOYMENT':
      updatedState = { ...state, employmentHistory: state.employmentHistory.filter((_, index) => index !== action.payload), updatedAt: new Date().toISOString() };
      break;
    case 'ADD_EDUCATION':
      updatedState = { ...state, education: [...state.education, { ...action.payload, id: uuidv4() }], updatedAt: new Date().toISOString() };
      break;
    case 'UPDATE_EDUCATION':
      updatedState = { ...state, education: state.education.map((item, index) => index === action.payload.index ? action.payload.education : item), updatedAt: new Date().toISOString() };
      break;
    case 'DELETE_EDUCATION':
      updatedState = { ...state, education: state.education.filter((_, index) => index !== action.payload), updatedAt: new Date().toISOString() };
      break;
    case 'ADD_SKILL':
      updatedState = { ...state, skills: [...state.skills, { ...action.payload, id: uuidv4() }], updatedAt: new Date().toISOString() };
      break;
    case 'UPDATE_SKILL':
      updatedState = { ...state, skills: state.skills.map((item, index) => index === action.payload.index ? action.payload.skill : item), updatedAt: new Date().toISOString() };
      break;
    case 'DELETE_SKILL':
      updatedState = { ...state, skills: state.skills.filter((_, index) => index !== action.payload), updatedAt: new Date().toISOString() };
      break;
    case 'UPDATE_SUMMARY':
      updatedState = { ...state, summary: action.payload, updatedAt: new Date().toISOString() };
      break;
    case 'UPDATE_TEMPLATE':
      updatedState = { ...state, templateId: action.payload, updatedAt: new Date().toISOString() };
      break;
    case 'UPDATE_ACCENT_COLOR':
      updatedState = { ...state, accentColor: action.payload, updatedAt: new Date().toISOString() };
      break;
    case 'UPDATE_FONT_SETTINGS':
      updatedState = { ...state, fontSettings: { ...state.fontSettings, ...action.payload }, updatedAt: new Date().toISOString() };
      break;
    case 'UPDATE_PAPER_FORMAT':
      updatedState = { ...state, paperFormat: action.payload, updatedAt: new Date().toISOString() };
      break;
    case 'ADD_SECTION':
      switch (action.payload.type) {
        case 'custom':
          updatedState = { ...state, customSections: [...(state.customSections || []), { id: uuidv4(), title: 'Custom Section', items: [] }], updatedAt: new Date().toISOString() };
          break;
        case 'certifications':
          updatedState = { ...state, certifications: [...(state.certifications || []), { id: uuidv4(), name: '', institution: '', date: '', description: '' }], updatedAt: new Date().toISOString() };
          break;
        case 'projects':
          updatedState = { ...state, projects: [...(state.projects || []), { id: uuidv4(), name: '', organization: '', startDate: '', endDate: '', current: false, description: '' }], updatedAt: new Date().toISOString() };
          break;
        case 'internships':
          updatedState = { ...state, internships: [...(state.internships || []), { id: uuidv4(), position: '', company: '', startDate: '', endDate: '', current: false, description: '' }], updatedAt: new Date().toISOString() };
          break;
        case 'hobbies':
          updatedState = { ...state, hobbies: [...(state.hobbies || []), { id: uuidv4(), name: '', description: '' }], updatedAt: new Date().toISOString() };
          break;
        case 'languages':
          updatedState = { ...state, languages: [...(state.languages || []), { id: uuidv4(), name: '', proficiency: 'Beginner' }], updatedAt: new Date().toISOString() };
          break;
        default:
          updatedState = state;
      }
      break;
    case 'UPDATE_CUSTOM_SECTIONS':
      updatedState = { ...state, customSections: action.payload, updatedAt: new Date().toISOString() };
      break;
    case 'UPDATE_CERTIFICATIONS':
      updatedState = { ...state, certifications: action.payload, updatedAt: new Date().toISOString() };
      break;
    case 'UPDATE_PROJECTS':
      updatedState = { ...state, projects: action.payload, updatedAt: new Date().toISOString() };
      break;
    case 'UPDATE_INTERNSHIPS':
      updatedState = { ...state, internships: action.payload, updatedAt: new Date().toISOString() };
      break;
    case 'UPDATE_HOBBIES':
      updatedState = { ...state, hobbies: action.payload, updatedAt: new Date().toISOString() };
      break;
    case 'UPDATE_LANGUAGES':
      updatedState = { ...state, languages: action.payload, updatedAt: new Date().toISOString() };
      break;
    default:
      return state;
  }
  
  if (updatedState.isEmptyResume) {
    const { personalDetails, summary, employmentHistory, education, skills } = updatedState;
    if (personalDetails.jobTitle || summary || employmentHistory.length > 0 || education.length > 0 || skills.length > 0) {
      updatedState.isEmptyResume = false;
    }
  }

    localStorage.setItem('resume', JSON.stringify(updatedState));
  return updatedState;
}

export const ResumeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [resume, dispatch] = useReducer(resumeReducer, loadResumeFromStorage());
  
  const updateResume = (updatedResume: Resume) => {
    dispatch({ type: 'RESET_RESUME', payload: updatedResume });
  };

  useEffect(() => {
    localStorage.setItem('resume', JSON.stringify(resume));
  }, [resume]);
  
  return (
    <ResumeContext.Provider value={{ resume, dispatch, updateResume }}>
      {children}
    </ResumeContext.Provider>
  );
};

export const useResume = (): ResumeContextType => {
  const context = useContext(ResumeContext);
  if (!context) {
    throw new Error('useResume must be used within a ResumeProvider');
  }
  return context;
};

// This component will be responsible for clearing the resume data when a user logs out.
export const ProfileLoader: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { dispatch } = useResume();

  useEffect(() => {
    const { data: authListener } = supabase.auth.onAuthStateChange(async (event: AuthChangeEvent, session: Session | null) => {
      if (event === 'SIGNED_IN' && session) {
        console.log('User signed in, fetching resumes...');
        const { data: resumes, error } = await resumeService.getUserResumes();
        if (error) {
          console.error('Error fetching resumes:', error);
          await loadUserProfile(dispatch);
        } else if (resumes && resumes.length > 0) {
          const latestResume = resumes[0];
          // The data from supabase is the 'data' field, which is the full resume object
          const fullResume: Resume = {
            ...initialResume, // start with defaults
            ...latestResume.data, // override with DB data
            dbId: latestResume.id, // make sure dbId is from the container record
            id: latestResume.data.id || uuidv4(), // use client-side id from DB data, or generate new one
          };
          dispatch({ type: 'RESET_RESUME', payload: fullResume });
        } else {
          await loadUserProfile(dispatch);
        }
      } else if (event === 'SIGNED_OUT') {
        console.log('User signed out, clearing resume data.');
        const newInitialResume = { ...initialResume, id: uuidv4(), dbId: null };
        dispatch({ type: 'RESET_RESUME', payload: newInitialResume });
        localStorage.removeItem('resume');
        localStorage.removeItem('jobSuggestions');
        localStorage.removeItem('jobSuggestionsCacheTime');
      }
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, [dispatch]);

  return <>{children}</>;
};

export const loadUserProfile = async (dispatch: React.Dispatch<ResumeAction>) => {
  console.log('User detected, loading profile...');
  try {
    const { data: profile, error } = await userProfileService.getCurrentUserProfile();
    if (error) {
      console.error('Error fetching user profile:', error);
      return;
    }
    
    if (profile) {
      const newResume: Resume = {
        ...initialResume,
        id: uuidv4(),
        dbId: null, // Ensure new resume from profile doesn't have a dbId yet
        personalDetails: {
          firstName: profile.first_name || '',
          lastName: profile.last_name || '',
          jobTitle: profile.job_title || '',
          email: profile.email || '',
          phone: '', // Not in profile table
          address: profile.city && profile.country ? `${profile.city}, ${profile.country}` : '',
          photo: profile.avatar_url || ''
        },
        isEmptyResume: true,
      };
      dispatch({ type: 'RESET_RESUME', payload: newResume });
      console.log('No resumes found. Initializing with profile data.');
    }
  } catch (err) {
    console.error('Unexpected error loading profile:', err);
    if (err instanceof Error) {
      console.error(err.stack);
    }
  }
};