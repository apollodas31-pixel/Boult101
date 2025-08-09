import { ResumeData } from '@/types/resume';
import { Mail, Phone, MapPin, Globe, Linkedin } from 'lucide-react';

interface MercuryTemplateProps {
  data: ResumeData;
}

export function MercuryTemplate({ data }: MercuryTemplateProps) {
  const { personalInfo, experience, education, skills, languages } = data;

  const formatDate = (date: string) => {
    if (!date) return 'Present';
    const d = new Date(date);
    return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  };

  const getSkillStars = (level: string) => {
    const levels = { beginner: 2, intermediate: 3, advanced: 4, expert: 5 };
    return levels[level as keyof typeof levels] || 3;
  };

  return (
    <div className="w-[210mm] h-[297mm] bg-white shadow-resume mx-auto relative overflow-hidden">
      {/* Header Section */}
      <div className="flex items-start gap-6 p-8 border-b-2 border-gray-200">
        {personalInfo.profileImage && (
          <div className="w-24 h-24 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
            <img 
              src={personalInfo.profileImage} 
              alt={personalInfo.fullName}
              className="w-full h-full object-cover"
            />
          </div>
        )}
        
        <div className="flex-1">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">{personalInfo.fullName}</h1>
          <p className="text-xl text-gray-600 mb-4">{personalInfo.jobTitle}</p>
          
          <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-gray-500" />
                <span>{personalInfo.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-gray-500" />
                <span>{personalInfo.phone}</span>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-gray-500" />
                <span>{personalInfo.location}</span>
              </div>
              {personalInfo.website && (
                <div className="flex items-center gap-2">
                  <Globe className="w-4 h-4 text-gray-500" />
                  <span>{personalInfo.website}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-8">
        {/* Profile */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 bg-gray-800 text-white rounded flex items-center justify-center">
              <span className="text-sm font-bold">P</span>
            </div>
            <h2 className="text-2xl font-bold text-gray-800">PROFILE</h2>
          </div>
          <p className="text-gray-700 leading-relaxed ml-11">{personalInfo.summary}</p>
        </div>

        {/* Professional Experience */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-8 bg-gray-800 text-white rounded flex items-center justify-center">
              <span className="text-sm font-bold">E</span>
            </div>
            <h2 className="text-2xl font-bold text-gray-800">PROFESSIONAL EXPERIENCE</h2>
          </div>
          <div className="ml-11 space-y-6">
            {experience.map((exp) => (
              <div key={exp.id}>
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="text-xl font-bold text-gray-800">{exp.jobTitle}</h3>
                    <p className="text-lg text-gray-600">{exp.company}</p>
                  </div>
                  <div className="text-right text-gray-600">
                    <p className="font-semibold">{formatDate(exp.startDate)} - {exp.current ? 'present' : formatDate(exp.endDate)}</p>
                    <p>{exp.location}</p>
                  </div>
                </div>
                <p className="text-gray-700 leading-relaxed mb-3">{exp.description}</p>
                <div className="space-y-1 text-sm text-gray-600">
                  <p>• Delivered high-impact solutions with measurable business results</p>
                  <p>• Collaborated effectively with cross-functional teams</p>
                  <p>• Implemented innovative approaches to complex challenges</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Education */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-8 bg-gray-800 text-white rounded flex items-center justify-center">
              <span className="text-sm font-bold">E</span>
            </div>
            <h2 className="text-2xl font-bold text-gray-800">EDUCATION</h2>
          </div>
          <div className="ml-11 space-y-4">
            {education.map((edu) => (
              <div key={edu.id} className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-bold text-gray-800">{edu.degree}</h3>
                  <p className="text-gray-600 font-semibold">{edu.school}</p>
                  {edu.description && (
                    <p className="text-gray-700 text-sm mt-1">{edu.description}</p>
                  )}
                </div>
                <div className="text-right text-gray-600">
                  <p className="font-semibold">{formatDate(edu.startDate)} - {edu.current ? 'present' : formatDate(edu.endDate)}</p>
                  <p>{edu.location}</p>
                  {edu.gpa && <p>GPA: {edu.gpa}</p>}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Skills and Languages */}
        <div className="grid grid-cols-2 gap-8">
          {/* Skills */}
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-8 bg-gray-800 text-white rounded flex items-center justify-center">
                <span className="text-sm font-bold">S</span>
              </div>
              <h2 className="text-xl font-bold text-gray-800">SKILLS</h2>
            </div>
            <div className="ml-11 space-y-3">
              {skills.slice(0, 6).map((skill) => (
                <div key={skill.id} className="flex justify-between items-center">
                  <span className="font-medium text-gray-800">{skill.name}</span>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <div 
                        key={star}
                        className={`w-3 h-3 ${
                          star <= getSkillStars(skill.level) 
                            ? 'text-gray-800' 
                            : 'text-gray-300'
                        }`}
                      >
                        ★
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Languages */}
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-8 bg-gray-800 text-white rounded flex items-center justify-center">
                <span className="text-sm font-bold">L</span>
              </div>
              <h2 className="text-xl font-bold text-gray-800">LANGUAGES</h2>
            </div>
            <div className="ml-11 space-y-3">
              {languages.map((language) => (
                <div key={language.id} className="flex justify-between items-center">
                  <span className="font-medium text-gray-800">{language.name}</span>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <div 
                        key={star}
                        className={`w-3 h-3 ${
                          star <= ({'basic': 2, 'conversational': 3, 'fluent': 4, 'native': 5}[language.proficiency] || 3) 
                            ? 'text-gray-800' 
                            : 'text-gray-300'
                        }`}
                      >
                        ★
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Awards Section */}
        <div className="mt-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 bg-gray-800 text-white rounded flex items-center justify-center">
              <span className="text-sm font-bold">A</span>
            </div>
            <h2 className="text-xl font-bold text-gray-800">AWARDS</h2>
          </div>
          <div className="ml-11 space-y-2">
            <div>
              <p className="font-semibold text-gray-800">Outstanding Business Student Award</p>
              <p className="text-sm text-gray-600">University of Southern California, 2015</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}