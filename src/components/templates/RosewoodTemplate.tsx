import { ResumeData } from '@/types/resume';
import { Mail, Phone, MapPin, Globe, Linkedin } from 'lucide-react';

interface RosewoodTemplateProps {
  data: ResumeData;
}

export function RosewoodTemplate({ data }: RosewoodTemplateProps) {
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
      <div className="absolute left-0 top-0 w-64 h-full bg-gradient-to-b from-purple-900 to-purple-800 text-white">
        <div className="p-6">
          {/* Profile Image */}
          {personalInfo.profileImage && (
            <div className="w-28 h-28 mx-auto mb-6 rounded-full overflow-hidden bg-white/10 border-4 border-white/20">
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
            <p className="text-purple-200 text-lg">{personalInfo.jobTitle}</p>
          </div>

          {/* Contact Info */}
          <div className="space-y-3 mb-8 text-sm">
            <div className="flex items-center gap-3">
              <Mail className="w-4 h-4 text-purple-300 flex-shrink-0" />
              <span className="break-all">{personalInfo.email}</span>
            </div>
            <div className="flex items-center gap-3">
              <Phone className="w-4 h-4 text-purple-300 flex-shrink-0" />
              <span>{personalInfo.phone}</span>
            </div>
            <div className="flex items-center gap-3">
              <MapPin className="w-4 h-4 text-purple-300 flex-shrink-0" />
              <span>{personalInfo.location}</span>
            </div>
            {personalInfo.website && (
              <div className="flex items-center gap-3">
                <Globe className="w-4 h-4 text-purple-300 flex-shrink-0" />
                <span className="break-all">{personalInfo.website}</span>
              </div>
            )}
            {personalInfo.linkedin && (
              <div className="flex items-center gap-3">
                <Linkedin className="w-4 h-4 text-purple-300 flex-shrink-0" />
                <span className="break-all">{personalInfo.linkedin}</span>
              </div>
            )}
          </div>

          {/* Profile Summary */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold mb-4 text-purple-200 uppercase tracking-wide">Profile</h3>
            <p className="text-sm leading-relaxed text-purple-100">{personalInfo.summary}</p>
          </div>

          {/* Most Proud Of */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold mb-4 text-purple-200 uppercase tracking-wide">Most Proud Of</h3>
            <div className="space-y-2 text-sm">
              <p className="text-purple-100">• Led cross-functional teams to deliver successful products</p>
              <p className="text-purple-100">• Increased user engagement by 40% through innovative features</p>
              <p className="text-purple-100">• Built scalable systems serving millions of users</p>
            </div>
          </div>

          {/* Languages */}
          {languages.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-4 text-purple-200 uppercase tracking-wide">Languages</h3>
              <div className="space-y-3">
                {languages.map((language) => (
                  <div key={language.id}>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm font-medium">{language.name}</span>
                    </div>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((dot) => (
                        <div 
                          key={dot}
                          className={`w-2 h-2 rounded-full ${
                            dot <= ({'basic': 2, 'conversational': 3, 'fluent': 4, 'native': 5}[language.proficiency] || 3) 
                              ? 'bg-purple-300' 
                              : 'bg-white/20'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="ml-64 p-8 h-full">
        {/* Professional Experience */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center border-b-2 border-gray-300 pb-2">
            PROFESSIONAL EXPERIENCE
          </h2>
          <div className="space-y-6">
            {experience.map((exp) => (
              <div key={exp.id}>
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="text-lg font-bold text-gray-800">{exp.company}</h3>
                    <p className="text-purple-700 font-semibold">{exp.jobTitle}</p>
                  </div>
                  <div className="text-right text-sm text-gray-600">
                    <p className="font-semibold">{formatDate(exp.startDate)} - {exp.current ? 'present' : formatDate(exp.endDate)}</p>
                    <p>{exp.location}</p>
                  </div>
                </div>
                <p className="text-gray-700 text-sm leading-relaxed mb-2">{exp.description}</p>
                <div className="text-xs text-gray-600">
                  <p><strong>Achievements:</strong></p>
                  <p>• Managed cross-functional teams and delivered projects on time</p>
                  <p>• Improved efficiency and user satisfaction metrics</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Education */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center border-b-2 border-gray-300 pb-2">
            EDUCATION
          </h2>
          <div className="space-y-4">
            {education.map((edu) => (
              <div key={edu.id} className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-bold text-gray-800">{edu.degree}</h3>
                  <p className="text-purple-700 font-semibold">{edu.school}</p>
                  {edu.description && (
                    <p className="text-gray-700 text-sm">{edu.description}</p>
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

        {/* Awards & Skills */}
        <div className="grid grid-cols-2 gap-8">
          <div>
            <h2 className="text-xl font-bold text-gray-800 mb-4 text-center border-b border-gray-300 pb-2">
              AWARDS
            </h2>
            <div className="space-y-2 text-sm">
              <p><strong>Best Product Manager Award</strong></p>
              <p className="text-gray-600">TechCorp Solutions, 2023</p>
              <p><strong>Innovation Excellence</strong></p>
              <p className="text-gray-600">Industry Recognition, 2022</p>
            </div>
          </div>

          <div>
            <h2 className="text-xl font-bold text-gray-800 mb-4 text-center border-b border-gray-300 pb-2">
              SKILLS
            </h2>
            <div className="space-y-3">
              {skills.slice(0, 6).map((skill) => (
                <div key={skill.id}>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-medium">{skill.name}</span>
                  </div>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((dot) => (
                      <div 
                        key={dot}
                        className={`w-2 h-2 rounded-full ${
                          dot <= getSkillLevel(skill.level) 
                            ? 'bg-purple-600' 
                            : 'bg-gray-300'
                        }`}
                      />
                    ))}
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