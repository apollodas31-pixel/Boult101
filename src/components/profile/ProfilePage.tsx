import React, { useState, useRef, useEffect } from 'react';
import { useResume } from '../../contexts/ResumeContext';
import { FiUser, FiBriefcase, FiBook, FiAward, FiCheckSquare, FiSave, FiCamera, FiX, FiPlus, FiTrash2 } from 'react-icons/fi';
import ImageCropper from '../ui/ImageCropper';
import { useNavigate } from 'react-router-dom';
import { useSupabase } from '../../lib/supabase';
import { userProfileService, resumeService } from '../../lib/supabase/service';

interface ProfilePageProps {
  onClose?: () => void;
}

const ProfilePage: React.FC<ProfilePageProps> = ({ onClose }) => {
  const { resume, updateResume } = useResume();
  const [activeTab, setActiveTab] = useState<'personal' | 'employment' | 'education' | 'skills' | 'certifications'>('personal');
  const navigate = useNavigate();
  const { user, isConfigured } = useSupabase();
  
  // Form states are now initialized directly from the context, which is populated on app load.
  const [personalInfo, setPersonalInfo] = useState({
    firstName: resume.personalDetails.firstName || '',
    lastName: resume.personalDetails.lastName || '',
    email: resume.personalDetails.email || '',
    jobTitle: resume.personalDetails.jobTitle || '',
    city: resume.personalDetails.city || '',
    country: resume.personalDetails.country || '',
  });

  // Photo state - initialize with resume photo but keep it separate
  const [profilePhoto, setProfilePhoto] = useState(resume.personalDetails.photo || '');
  
  // State for image cropper
  const [showCropper, setShowCropper] = useState(false);
  const [tempImageSrc, setTempImageSrc] = useState('');
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [employmentHistory, setEmploymentHistory] = useState(resume.employmentHistory);
  const [education, setEducation] = useState(resume.education);
  const [skills, setSkills] = useState(resume.skills);
  const [certifications, setCertifications] = useState(resume.certifications || []);
  
  // This useEffect ensures the local form state is updated if the global context changes.
  useEffect(() => {
        setPersonalInfo({
      firstName: resume.personalDetails.firstName || '',
      lastName: resume.personalDetails.lastName || '',
      email: resume.personalDetails.email || '',
      jobTitle: resume.personalDetails.jobTitle || '',
      city: resume.personalDetails.city || '',
      country: resume.personalDetails.country || '',
    });
    setProfilePhoto(resume.personalDetails.photo || '');
  }, [resume.personalDetails]);
  
  // Handle close button click
  const handleClose = () => {
    if (onClose) {
      onClose();
    } else {
      // Fallback to navigate if no onClose prop is provided
      navigate('/dashboard');
    }
  };
  
  // Handle personal info changes
  const handlePersonalInfoChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setPersonalInfo(prev => ({ ...prev, [name]: value }));
  };
  
  // Photo upload handling
  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        // Set the temporary image source and show cropper
        setTempImageSrc(result);
        setShowCropper(true);
      };
      reader.readAsDataURL(file);
    }
    // Reset file input so the same file can be selected again
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };
  
  const handleRemovePhoto = () => {
    setProfilePhoto('');
  };

  const handleCropComplete = (croppedImageUrl: string) => {
    setProfilePhoto(croppedImageUrl);
    setShowCropper(false);
    setTempImageSrc('');
  };

  const handleCropCancel = () => {
    setShowCropper(false);
    setTempImageSrc('');
  };
  
  // Add new employment entry
  const addEmployment = () => {
    setEmploymentHistory([
      ...employmentHistory, 
      { 
        id: `job-${Date.now()}`,
        jobTitle: '',
        employer: '',
        startDate: '',
        endDate: '',
        city: '',
        description: '',
        current: false
      }
    ]);
  };
  
  // Update employment entry
  const updateEmployment = (index: number, field: string, value: string) => {
    const updatedHistory = [...employmentHistory];
    updatedHistory[index] = { ...updatedHistory[index], [field]: value };
    setEmploymentHistory(updatedHistory);
  };
  
  // Remove employment entry
  const removeEmployment = (index: number) => {
    setEmploymentHistory(employmentHistory.filter((_, i) => i !== index));
  };
  
  // Add new education entry
  const addEducation = () => {
    setEducation([
      ...education, 
      { 
        id: `edu-${Date.now()}`,
        school: '',
        institution: '',
        degree: '',
        startDate: '',
        endDate: '',
        city: '',
        description: '',
        current: false
      }
    ]);
  };
  
  // Update education entry
  const updateEducation = (index: number, field: string, value: string) => {
    const updatedEducation = [...education];
    updatedEducation[index] = { ...updatedEducation[index], [field]: value };
    setEducation(updatedEducation);
  };
  
  // Remove education entry
  const removeEducation = (index: number) => {
    setEducation(education.filter((_, i) => i !== index));
  };
  
  // Add new skill
  const addSkill = () => {
    setSkills([...skills, { id: `skill-${Date.now()}`, name: '', level: 'Intermediate' }]);
  };
  
  // Update skill
  const updateSkill = (index: number, field: string, value: string) => {
    const updatedSkills = [...skills];
    updatedSkills[index] = { ...updatedSkills[index], [field]: value };
    setSkills(updatedSkills);
  };
  
  // Remove skill
  const removeSkill = (index: number) => {
    setSkills(skills.filter((_, i) => i !== index));
  };
  
  // Add new certification
  const addCertification = () => {
    setCertifications([
      ...certifications, 
      { 
        id: `cert-${Date.now()}`,
        name: '',
        institution: '',
        issuer: '',
        date: '',
        description: ''
      }
    ]);
  };
  
  // Update certification
  const updateCertification = (index: number, field: string, value: string) => {
    const updatedCertifications = [...certifications];
    updatedCertifications[index] = { ...updatedCertifications[index], [field]: value };
    setCertifications(updatedCertifications);
  };
  
  // Remove certification
  const removeCertification = (index: number) => {
    setCertifications(certifications.filter((_, i) => i !== index));
  };
  
  // Save all changes
  const saveChanges = async () => {
    // Create a copy of the resume to update
    const updatedResume = { ...resume };
    
    // Update personal details while preserving the photo from personal details
    // This ensures we don't overwrite the photo in the resume if it's different
    updatedResume.personalDetails = {
      ...updatedResume.personalDetails,
      ...personalInfo,
      // Use the current profile photo state (which may be empty if removed)
      photo: profilePhoto
    };
    
    // Update other sections
    updatedResume.employmentHistory = employmentHistory;
    updatedResume.education = education;
    updatedResume.skills = skills;
    updatedResume.certifications = certifications;
    
    // Save changes to local state
    updateResume(updatedResume);
    
    // If the user is logged in, also save to Supabase
    if (user && isConfigured) {
      try {
        // First, handle the avatar update
        await userProfileService.updateAvatar(profilePhoto);
        
        // Then, update the rest of the profile information
        await userProfileService.upsertProfile({
          first_name: personalInfo.firstName,
          last_name: personalInfo.lastName,
          email: personalInfo.email,
          job_title: personalInfo.jobTitle,
          city: personalInfo.city,
          country: personalInfo.country
        });

        // Save the resume to Supabase
        const resumePayload = {
          title: `${personalInfo.firstName} ${personalInfo.lastName}'s Resume`.trim() || 'Untitled Resume',
          data: updatedResume,
          is_public: false,
        };
        // Check if a resume exists to update it, otherwise create a new one
        const { data: existingResume } = await resumeService.getUserResumes();
        if (existingResume && existingResume.length > 0) {
          await resumeService.updateResume(existingResume[0].id, resumePayload);
        } else {
          await resumeService.createResume(resumePayload);
        }
      } catch (error) {
        console.error('Error saving data to Supabase:', error);
      }
    }
    
    // Show success message or notification
    alert('Profile updated successfully!');
  };

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'personal':
        return renderPersonalForm();
      case 'employment':
        return renderEmploymentForm();
      case 'education':
        return renderEducationForm();
      case 'skills':
        return renderSkillsForm();
      case 'certifications':
        return renderCertificationsForm();
      default:
        return null;
    }
  }

  const renderPersonalForm = () => (
    <div>
      <h2 className="text-2xl font-bold text-slate-800 mb-6">Personal Details</h2>
      <div className="space-y-6">
        <div className="flex items-center space-x-6">
          <div className="relative">
            <div className="w-24 h-24 rounded-full bg-slate-200 flex items-center justify-center overflow-hidden">
              {profilePhoto ? (
                <img src={profilePhoto} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <FiUser className="w-12 h-12 text-slate-500" />
              )}
            </div>
            <button onClick={triggerFileInput} className="absolute bottom-0 right-0 bg-white rounded-full p-1.5 shadow-md hover:bg-slate-100 transition">
              <FiCamera className="w-4 h-4 text-slate-600" />
            </button>
            <input type="file" ref={fileInputRef} onChange={handlePhotoUpload} accept="image/*" className="hidden" />
          </div>
          <div>
            <button onClick={triggerFileInput} className="px-4 py-2 text-sm font-semibold text-blue-600 border border-slate-300 rounded-lg hover:bg-slate-50 transition">Change Photo</button>
            <button onClick={handleRemovePhoto} className="ml-2 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 rounded-lg transition">Remove</button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="firstName" className="block text-sm font-medium text-slate-700">First Name</label>
            <input type="text" name="firstName" id="firstName" value={personalInfo.firstName} onChange={handlePersonalInfoChange} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500" />
          </div>
          <div>
            <label htmlFor="lastName" className="block text-sm font-medium text-slate-700">Last Name</label>
            <input type="text" name="lastName" id="lastName" value={personalInfo.lastName} onChange={handlePersonalInfoChange} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500" />
          </div>
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-700">Email</label>
            <input type="email" name="email" id="email" value={personalInfo.email} onChange={handlePersonalInfoChange} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500" />
          </div>
          <div>
            <label htmlFor="jobTitle" className="block text-sm font-medium text-slate-700">Job Title</label>
            <input type="text" name="jobTitle" id="jobTitle" value={personalInfo.jobTitle} onChange={handlePersonalInfoChange} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500" />
          </div>
          <div>
            <label htmlFor="city" className="block text-sm font-medium text-slate-700">City</label>
            <input type="text" name="city" id="city" value={personalInfo.city} onChange={handlePersonalInfoChange} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500" />
          </div>
          <div>
            <label htmlFor="country" className="block text-sm font-medium text-slate-700">Country</label>
            <input type="text" name="country" id="country" value={personalInfo.country} onChange={handlePersonalInfoChange} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500" />
          </div>
        </div>
      </div>
    </div>
  );

  const renderEmploymentForm = () => (
    <div>
      <h2 className="text-2xl font-bold text-slate-800 mb-6">Employment History</h2>
      <div className="space-y-6">
        {employmentHistory.map((job, index) => (
          <div key={job.id} className="bg-slate-50 p-4 rounded-lg border border-slate-200 relative">
             <button onClick={() => removeEmployment(index)} className="absolute top-3 right-3 text-slate-500 hover:text-red-600 transition">
              <FiTrash2 />
            </button>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700">Job Title</label>
                <input type="text" value={job.jobTitle} onChange={e => updateEmployment(index, 'jobTitle', e.target.value)} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Employer</label>
                <input type="text" value={job.employer} onChange={e => updateEmployment(index, 'employer', e.target.value)} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Start Date</label>
                <input type="text" value={job.startDate} onChange={e => updateEmployment(index, 'startDate', e.target.value)} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">End Date</label>
                <input type="text" value={job.endDate} onChange={e => updateEmployment(index, 'endDate', e.target.value)} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700">Description</label>
                <textarea value={job.description} onChange={e => updateEmployment(index, 'description', e.target.value)} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500" rows={3}></textarea>
              </div>
            </div>
          </div>
        ))}
        <button onClick={addEmployment} className="flex items-center space-x-2 px-4 py-2 text-sm font-semibold text-blue-600 border border-slate-300 rounded-lg hover:bg-slate-50 transition">
          <FiPlus />
          <span>Add Employment</span>
        </button>
      </div>
    </div>
  );

  const renderEducationForm = () => (
    <div>
      <h2 className="text-2xl font-bold text-slate-800 mb-6">Education</h2>
      <div className="space-y-6">
        {education.map((edu, index) => (
          <div key={edu.id} className="bg-slate-50 p-4 rounded-lg border border-slate-200 relative">
            <button onClick={() => removeEducation(index)} className="absolute top-3 right-3 text-slate-500 hover:text-red-600 transition">
              <FiTrash2 />
            </button>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700">School</label>
                <input type="text" value={edu.school} onChange={e => updateEducation(index, 'school', e.target.value)} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Degree</label>
                <input type="text" value={edu.degree} onChange={e => updateEducation(index, 'degree', e.target.value)} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Start Date</label>
                <input type="text" value={edu.startDate} onChange={e => updateEducation(index, 'startDate', e.target.value)} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">End Date</label>
                <input type="text" value={edu.endDate} onChange={e => updateEducation(index, 'endDate', e.target.value)} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700">Description</label>
                <textarea value={edu.description} onChange={e => updateEducation(index, 'description', e.target.value)} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500" rows={3}></textarea>
              </div>
            </div>
          </div>
        ))}
        <button onClick={addEducation} className="flex items-center space-x-2 px-4 py-2 text-sm font-semibold text-blue-600 border border-slate-300 rounded-lg hover:bg-slate-50 transition">
          <FiPlus />
          <span>Add Education</span>
        </button>
      </div>
    </div>
  );

  const renderSkillsForm = () => (
    <div>
      <h2 className="text-2xl font-bold text-slate-800 mb-6">Skills</h2>
      <div className="space-y-6">
        {skills.map((skill, index) => (
          <div key={skill.id} className="bg-slate-50 p-4 rounded-lg border border-slate-200 relative">
            <button onClick={() => removeSkill(index)} className="absolute top-3 right-3 text-slate-500 hover:text-red-600 transition">
              <FiTrash2 />
            </button>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700">Skill</label>
                <input type="text" value={skill.name} onChange={e => updateSkill(index, 'name', e.target.value)} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Level</label>
                <select value={skill.level} onChange={e => updateSkill(index, 'level', e.target.value)} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500">
                  <option>Beginner</option>
                  <option>Intermediate</option>
                  <option>Advanced</option>
                  <option>Expert</option>
                </select>
              </div>
            </div>
          </div>
        ))}
        <button onClick={addSkill} className="flex items-center space-x-2 px-4 py-2 text-sm font-semibold text-blue-600 border border-slate-300 rounded-lg hover:bg-slate-50 transition">
          <FiPlus />
          <span>Add Skill</span>
        </button>
      </div>
    </div>
  );

  const renderCertificationsForm = () => (
     <div>
      <h2 className="text-2xl font-bold text-slate-800 mb-6">Certifications</h2>
      <div className="space-y-6">
        {certifications.map((cert, index) => (
          <div key={cert.id} className="bg-slate-50 p-4 rounded-lg border border-slate-200 relative">
             <button onClick={() => removeCertification(index)} className="absolute top-3 right-3 text-slate-500 hover:text-red-600 transition">
              <FiTrash2 />
            </button>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700">Certification Name</label>
                <input type="text" value={cert.name} onChange={e => updateCertification(index, 'name', e.target.value)} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Issuing Organization</label>
                <input type="text" value={cert.issuer} onChange={e => updateCertification(index, 'issuer', e.target.value)} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500" />
              </div>
               <div>
                <label className="block text-sm font-medium text-slate-700">Date Issued</label>
                <input type="text" value={cert.date} onChange={e => updateCertification(index, 'date', e.target.value)} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500" />
              </div>
            </div>
          </div>
        ))}
        <button onClick={addCertification} className="flex items-center space-x-2 px-4 py-2 text-sm font-semibold text-blue-600 border border-slate-300 rounded-lg hover:bg-slate-50 transition">
          <FiPlus />
          <span>Add Certification</span>
        </button>
      </div>
    </div>
  );
  
  return (
    <div className="fixed inset-0 bg-slate-900 bg-opacity-60 flex items-center justify-center p-4 z-50">
      <div className="bg-slate-50 rounded-2xl shadow-2xl w-full max-w-6xl h-[90vh] flex relative overflow-hidden">
      {/* Close Button */}
      <button 
        onClick={handleClose}
          className="absolute top-5 right-5 w-8 h-8 flex items-center justify-center rounded-full bg-slate-200 text-slate-600 hover:bg-slate-300 hover:text-slate-800 transition-colors focus:outline-none focus:ring-2 focus:ring-red-400 z-10"
        aria-label="Close profile page"
      >
        <FiX className="w-5 h-5" />
      </button>
      
      {showCropper && tempImageSrc && (
        <ImageCropper 
          src={tempImageSrc} 
          onCropComplete={handleCropComplete} 
          onCancel={handleCropCancel} 
        />
      )}
      
        {/* Sidebar navigation */}
        <div className="w-1/4 flex-shrink-0 bg-white border-r border-slate-200 flex flex-col">
          <div className="p-6">
            <h2 className="text-xl font-bold text-slate-800 mb-6">Settings</h2>
            <nav className="space-y-2">
              <button
                onClick={() => setActiveTab('personal')}
                className={`flex items-center w-full px-4 py-2.5 text-sm rounded-lg transition-colors ${
                  activeTab === 'personal' 
                    ? 'bg-slate-100 text-slate-900 font-semibold' 
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <FiUser className="mr-3 w-5 h-5" />
                Personal Details
              </button>
              <button
                onClick={() => setActiveTab('employment')}
                className={`flex items-center w-full px-4 py-2.5 text-sm rounded-lg transition-colors ${
                  activeTab === 'employment' 
                    ? 'bg-slate-100 text-slate-900 font-semibold'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <FiBriefcase className="mr-3 w-5 h-5" />
                Employment
              </button>
              <button
                onClick={() => setActiveTab('education')}
                className={`flex items-center w-full px-4 py-2.5 text-sm rounded-lg transition-colors ${
                  activeTab === 'education' 
                    ? 'bg-slate-100 text-slate-900 font-semibold'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <FiBook className="mr-3 w-5 h-5" />
                Education
              </button>
              <button
                onClick={() => setActiveTab('skills')}
                className={`flex items-center w-full px-4 py-2.5 text-sm rounded-lg transition-colors ${
                  activeTab === 'skills' 
                    ? 'bg-slate-100 text-slate-900 font-semibold'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <FiCheckSquare className="mr-3 w-5 h-5" />
                Skills
              </button>
              <button
                onClick={() => setActiveTab('certifications')}
                className={`flex items-center w-full px-4 py-2.5 text-sm rounded-lg transition-colors ${
                  activeTab === 'certifications' 
                    ? 'bg-slate-100 text-slate-900 font-semibold'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <FiAward className="mr-3 w-5 h-5" />
                Certifications
              </button>
            </nav>
          </div>
          <div className="mt-auto p-6">
              <button
                onClick={saveChanges}
                className="w-full flex items-center justify-center px-4 py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all"
              >
                <FiSave className="mr-2" />
                Save All Changes
              </button>
          </div>
        </div>
        
        {/* Main content area */}
        <div className="flex-1 p-8 overflow-y-auto">
          {renderActiveTab()}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage; 