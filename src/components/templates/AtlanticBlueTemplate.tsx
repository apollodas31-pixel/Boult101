import { ResumeData } from '@/types/resume';
import { Mail, Phone, MapPin, Globe, Linkedin } from 'lucide-react';

interface AtlanticBlueTemplateProps {
  data: ResumeData;
}

export function AtlanticBlueTemplate({ data }: AtlanticBlueTemplateProps) {
  const { personalInfo, experience, education, skills, languages } = data;

  const formatDate = (date: string) => {
    if (!date) return 'Present';
    const d = new Date(date);
    return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  };

  const getSkillLevel = (level: string) => {
    const levels = { beginner: 1, intermediate: 2, advanced: 3, expert: 4 };
    return levels[level as keyof typeof levels] || 1;
  };

  return (
    <div className="w-[210mm] h-[297mm] bg-white shadow-resume mx-auto relative overflow-hidden">
      {/* Left Sidebar */}
      <div className="absolute left-0 top-0 w-64 h-full bg-slate-800 text-white">
        <div className="p-6">
          {/* Profile Image */}
          {personalInfo.profileImage && (
            <div className="w-32 h-32 mx-auto mb-6 rounded-full overflow-hidden bg-white/10">
              <img 
                src={personalInfo.profileImage} 
                alt={personalInfo.fullName}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {/* Name and Title */}
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold mb-2">{personalInfo.fullName}</h1>
            <p className="text-blue-300 text-lg">{personalInfo.jobTitle}</p>
          </div>

          {/* Contact Info */}
          <div className="space-y-3 mb-8">
            <div className="flex items-center gap-3 text-sm">
              <Mail className="w-4 h-4 text-blue-400 flex-shrink-0" />
              <span className="break-all">{personalInfo.email}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Phone className="w-4 h-4 text-blue-400 flex-shrink-0" />
              <span>{personalInfo.phone}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <MapPin className="w-4 h-4 text-blue-400 flex-shrink-0" />
              <span>{personalInfo.location}</span>
            </div>
            {personalInfo.website && (
              <div className="flex items-center gap-3 text-sm">
                <Globe className="w-4 h-4 text-blue-400 flex-shrink-0" />
                <span className="break-all">{personalInfo.website}</span>
              </div>
            )}
            {personalInfo.linkedin && (
              <div className="flex items-center gap-3 text-sm">
                <Linkedin className="w-4 h-4 text-blue-400 flex-shrink-0" />
                <span className="break-all">{personalInfo.linkedin}</span>
              </div>
            )}
          </div>

          {/* Skills */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold mb-4 text-blue-300 uppercase tracking-wide">Skills</h3>
            <div className="space-y-3">
              {skills.slice(0, 8).map((skill) => (
                <div key={skill.id}>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-medium">{skill.name}</span>
                  </div>
                  <div className="w-full bg-white/20 rounded-full h-2">
                    <div 
                      className="bg-blue-400 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${(getSkillLevel(skill.level) / 4) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Languages */}
          {languages.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-4 text-blue-300 uppercase tracking-wide">Languages</h3>
              <div className="space-y-2">
                {languages.map((language) => (
                  <div key={language.id} className="flex justify-between items-center">
                    <span className="text-sm font-medium">{language.name}</span>
                    <span className="text-xs text-blue-300 capitalize">{language.proficiency}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="ml-64 p-8 h-full">
        {/* Summary */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4 border-b-2 border-blue-500 pb-2">Professional Summary</h2>
          <p className="text-gray-700 leading-relaxed text-sm">{personalInfo.summary}</p>
        </div>

        {/* Experience */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 border-b-2 border-blue-500 pb-2">Professional Experience</h2>
          <div className="space-y-6">
            {experience.map((exp) => (
              <div key={exp.id} className="relative">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="text-lg font-bold text-gray-800">{exp.jobTitle}</h3>
                    <p className="text-blue-600 font-semibold">{exp.company}</p>
                  </div>
                  <div className="text-right text-sm text-gray-600">
                    <p>{formatDate(exp.startDate)} - {exp.current ? 'Present' : formatDate(exp.endDate)}</p>
                    <p>{exp.location}</p>
                  </div>
                </div>
                <p className="text-gray-700 text-sm leading-relaxed">{exp.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Education */}
        <div>
          <h2 className="text-2xl font-bold text-gray-800 mb-6 border-b-2 border-blue-500 pb-2">Education</h2>
          <div className="space-y-4">
            {education.map((edu) => (
              <div key={edu.id} className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-bold text-gray-800">{edu.degree}</h3>
                  <p className="text-blue-600 font-semibold">{edu.school}</p>
                  {edu.description && (
                    <p className="text-gray-700 text-sm">{edu.description}</p>
                  )}
                </div>
                <div className="text-right text-sm text-gray-600">
                  <p>{formatDate(edu.startDate)} - {edu.current ? 'Present' : formatDate(edu.endDate)}</p>
                  <p>{edu.location}</p>
                  {edu.gpa && <p>GPA: {edu.gpa}</p>}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}