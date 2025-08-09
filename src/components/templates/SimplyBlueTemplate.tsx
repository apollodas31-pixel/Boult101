import { ResumeData } from '@/types/resume';
import { Mail, Phone, MapPin, Globe, Linkedin } from 'lucide-react';

interface SimplyBlueTemplateProps {
  data: ResumeData;
}

export function SimplyBlueTemplate({ data }: SimplyBlueTemplateProps) {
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
      {/* Header */}
      <div className="flex items-start gap-6 p-8 pb-6">
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-blue-600 mb-1">{personalInfo.fullName}</h1>
          <p className="text-lg text-gray-600 mb-4">{personalInfo.jobTitle}</p>
          
          <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-blue-500" />
              <span>{personalInfo.location}</span>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-blue-500" />
              <span>{personalInfo.email}</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-blue-500" />
              <span>{personalInfo.phone}</span>
            </div>
            {personalInfo.website && (
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-blue-500" />
                <span>{personalInfo.website}</span>
              </div>
            )}
          </div>
        </div>
        
        {personalInfo.profileImage && (
          <div className="w-24 h-24 rounded-full overflow-hidden bg-gray-100 flex-shrink-0 border-4 border-blue-100">
            <img 
              src={personalInfo.profileImage} 
              alt={personalInfo.fullName}
              className="w-full h-full object-cover"
            />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="px-8 pb-8">
        {/* Profile */}
        <div className="mb-8">
          <h2 className="text-xl font-bold text-blue-600 mb-4 border-b-2 border-blue-500 pb-2">Profile</h2>
          <p className="text-gray-700 leading-relaxed">{personalInfo.summary}</p>
        </div>

        {/* Professional Experience */}
        <div className="mb-8">
          <h2 className="text-xl font-bold text-blue-600 mb-6 border-b-2 border-blue-500 pb-2">Professional Experience</h2>
          <div className="space-y-6">
            {experience.map((exp) => (
              <div key={exp.id}>
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="text-lg font-bold text-gray-800">{exp.jobTitle}</h3>
                    <p className="text-blue-600 font-semibold">{exp.company}</p>
                  </div>
                  <div className="text-right text-sm text-gray-600">
                    <p className="font-semibold">{formatDate(exp.startDate)} - {exp.current ? 'present' : formatDate(exp.endDate)}</p>
                    <p>{exp.location}</p>
                  </div>
                </div>
                <div className="ml-4">
                  <p className="text-gray-700 text-sm leading-relaxed mb-2">{exp.description}</p>
                  <div className="space-y-1 text-sm text-gray-600">
                    <p>✓ Led cross-functional teams to deliver innovative solutions</p>
                    <p>✓ Implemented data-driven strategies for product optimization</p>
                    <p>✓ Achieved significant improvements in key performance metrics</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Education */}
        <div className="mb-8">
          <h2 className="text-xl font-bold text-blue-600 mb-6 border-b-2 border-blue-500 pb-2">Education</h2>
          <div className="space-y-4">
            {education.map((edu) => (
              <div key={edu.id} className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-bold text-gray-800">{edu.degree}</h3>
                  <p className="text-blue-600 font-semibold">{edu.school}</p>
                  {edu.description && (
                    <p className="text-gray-700 text-sm mt-1">{edu.description}</p>
                  )}
                </div>
                <div className="text-right text-sm text-gray-600">
                  <p className="font-semibold">{formatDate(edu.startDate)} - {edu.current ? 'present' : formatDate(edu.endDate)}</p>
                  <p>{edu.location}</p>
                  {edu.gpa && <p>GPA: {edu.gpa}</p>}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Skills and Languages Grid */}
        <div className="grid grid-cols-2 gap-8">
          {/* Skills */}
          <div>
            <h2 className="text-xl font-bold text-blue-600 mb-6 border-b-2 border-blue-500 pb-2">Skills</h2>
            <div className="space-y-4">
              {skills.slice(0, 6).map((skill) => (
                <div key={skill.id}>
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-medium text-gray-800">{skill.name}</span>
                  </div>
                  <div className="bg-blue-50 p-3 rounded">
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <div 
                          key={star}
                          className={`w-4 h-4 ${
                            star <= getSkillStars(skill.level) 
                              ? 'text-blue-500' 
                              : 'text-gray-300'
                          }`}
                        >
                          ★
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-gray-600 mt-1">
                      {skill.level === 'expert' ? 'Expert level proficiency with advanced techniques' :
                       skill.level === 'advanced' ? 'Advanced skills with practical application' :
                       skill.level === 'intermediate' ? 'Good working knowledge and experience' :
                       'Foundational knowledge and basic application'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Languages */}
          <div>
            <h2 className="text-xl font-bold text-blue-600 mb-6 border-b-2 border-blue-500 pb-2">Languages</h2>
            <div className="space-y-4">
              {languages.map((language) => (
                <div key={language.id}>
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-medium text-gray-800">{language.name}</span>
                  </div>
                  <div className="bg-blue-50 p-3 rounded">
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <div 
                          key={star}
                          className={`w-4 h-4 ${
                            star <= ({'basic': 2, 'conversational': 3, 'fluent': 4, 'native': 5}[language.proficiency] || 3) 
                              ? 'text-blue-500' 
                              : 'text-gray-300'
                          }`}
                        >
                          ★
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-gray-600 mt-1 capitalize">{language.proficiency} proficiency</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}