export interface PersonalDetails {
  firstName: string;
  lastName: string;
  jobTitle: string;
  email: string;
  phone: string;
  address: string;
  photo: string;
  postalCode?: string;
  city?: string;
  country?: string;
  drivingLicense?: string;
  dateOfBirth?: string;
  nationality?: string;
  gender?: string;
}

export interface EmploymentHistory {
  id: string;
  jobTitle: string;
  employer: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
  city?: string;
}

export interface Education {
  id: string;
  school: string;
  institution?: string;
  degree: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
  city?: string;
}

export interface Skill {
  id: string;
  name: string;
  level: string | number;
  category?: string;
}

export interface FontSettings {
  primary: string;
  secondary: string;
  size: 'small' | 'medium' | 'large';
  spacing: number; // percentage
}

export type PaperFormat = 'A4' | 'Letter' | 'Legal';

export interface CustomSection {
  id: string;
  title: string;
  items: {
    id: string;
    title: string;
    date?: string;
    description: string;
  }[];
}

export interface Certification {
  id: string;
  name: string;
  institution: string;
  issuer?: string;
  date: string;
  description: string;
}

export interface Project {
  id: string;
  name: string;
  organization: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
}

export interface Internship {
  id: string;
  position: string;
  company: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
}

export interface Hobby {
  id: string;
  name: string;
  description: string;
}

export interface Language {
  id: string;
  name: string;
  proficiency: 'Beginner' | 'Intermediate' | 'Advanced' | 'Fluent' | 'Native';
}

export interface Reference {
  id: string;
  name: string;
  company: string;
  position: string;
  email: string;
  phone: string;
}

export interface Resume {
  id: string;
  dbId: string | null;
  isEmptyResume?: boolean;
  templateId: string;
  personalDetails: PersonalDetails;
  employmentHistory: EmploymentHistory[];
  education: Education[];
  skills: Skill[];
  summary: string;
  accentColor: string;
  fontSettings: FontSettings;
  paperFormat: PaperFormat;
  updatedAt: string;
  createdAt: string;
  customSections?: CustomSection[];
  certifications?: Certification[];
  projects?: Project[];
  internships?: Internship[];
  hobbies?: Hobby[];
  languages?: Language[];
}

export type ResumeAction =
  | { type: 'SET_DB_ID'; payload: string }
  | { type: 'SET_USER_PROFILE'; payload: any }
  | { type: 'UPDATE_PERSONAL_DETAILS'; payload: Partial<PersonalDetails> }
  | { type: 'ADD_EMPLOYMENT'; payload: EmploymentHistory }
  | { type: 'UPDATE_EMPLOYMENT'; payload: { index: number; employment: EmploymentHistory } }
  | { type: 'DELETE_EMPLOYMENT'; payload: number }
  | { type: 'ADD_EDUCATION'; payload: Education }
  | { type: 'UPDATE_EDUCATION'; payload: { index: number; education: Education } }
  | { type: 'DELETE_EDUCATION'; payload: number }
  | { type: 'ADD_SKILL'; payload: Skill }
  | { type: 'UPDATE_SKILL'; payload: { index: number; skill: Skill } }
  | { type: 'DELETE_SKILL'; payload: number }
  | { type: 'UPDATE_SUMMARY'; payload: string }
  | { type: 'UPDATE_TEMPLATE'; payload: string }
  | { type: 'UPDATE_ACCENT_COLOR'; payload: string }
  | { type: 'UPDATE_FONT_SETTINGS'; payload: Partial<FontSettings> }
  | { type: 'UPDATE_PAPER_FORMAT'; payload: PaperFormat }
  | { type: 'ADD_SECTION'; payload: { type: 'custom' | 'certifications' | 'projects' | 'internships' | 'hobbies' | 'languages' } }
  | { type: 'UPDATE_CUSTOM_SECTIONS'; payload: CustomSection[] }
  | { type: 'UPDATE_CERTIFICATIONS'; payload: Certification[] }
  | { type: 'UPDATE_PROJECTS'; payload: Project[] }
  | { type: 'UPDATE_INTERNSHIPS'; payload: Internship[] }
  | { type: 'UPDATE_HOBBIES'; payload: Hobby[] }
  | { type: 'UPDATE_LANGUAGES'; payload: Language[] }
  | { type: 'RESET_RESUME'; payload: Resume };

// --- CANVAS RENDERING TYPES ---

/**
 * ResumeData: Minimal shape for canvas rendering, mapped from Resume or ResumeState
 */
export interface ResumeData {
  personalInfo: {
    fullName: string;
    email: string;
    phone: string;
    location?: string;
    website?: string;
    linkedin?: string;
    photo?: string;
    jobTitle?: string;
    city?: string;
    country?: string;
  };
  summary: string;
  workExperience: Array<{
    position: string;
    company: string;
    startDate: string;
    endDate: string;
    description: string[];
    location?: string;
  }>;
  education: Array<{
    degree: string;
    field: string;
    institution: string;
    startDate: string;
    endDate: string;
    gpa?: string;
  }>;
  skills: Array<{
    name: string;
    level: string | number;
  }>;
  certifications?: Array<{
    name: string;
    institution: string;
    date: string;
    description?: string;
  }>;
  projects?: Array<{
    name: string;
    organization?: string;
    startDate: string;
    endDate: string;
    description?: string;
  }>;
  internships?: Array<{
    position: string;
    company: string;
    startDate: string;
    endDate: string;
    description?: string;
  }>;
  hobbies?: Array<{
    name: string;
    description?: string;
  }>;
  languages?: Array<{
    name: string;
    proficiency: string;
  }>;
  customSections?: Array<{
    title: string;
    items: Array<{ title: string; date?: string; description?: string }>;
  }>;
}

/**
 * CanvasSection: Section to be rendered on a page
 */
export interface CanvasSection {
  type: 'header' | 'summary' | 'experience' | 'education' | 'skills' | 'certifications' | 'projects' | 'internships' | 'languages' | 'hobbies' | 'custom';
  content: any;
  height: number;
  y: number;
}

/**
 * ResumePage: Single rendered page containing sections
 */
export interface ResumePage {
  sections: CanvasSection[];
  totalHeight: number;
}

export interface ResumeState {
  id: string; // This is the client-side UUID
  dbId: string | null; // This will hold the database ID after it's saved
  isEmptyResume?: boolean;
  templateId: string;
  personalDetails: PersonalDetails;
  employmentHistory: EmploymentHistory[];
  education: Education[];
  skills: Skill[];
  summary: string;
  accentColor: string;
  fontSettings: FontSettings;
  paperFormat: PaperFormat;
  updatedAt: string;
  createdAt: string;
  customSections?: CustomSection[];
  certifications?: Certification[];
  projects?: Project[];
  internships?: Internship[];
  hobbies?: Hobby[];
  languages?: Language[];
}