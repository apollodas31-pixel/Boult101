import { ResumeData } from '@/types/resume';
import { Mail, Phone, MapPin, Globe, Linkedin } from 'lucide-react';

interface GrenadineTemplateProps {
  data: ResumeData;
}

export function GrenadineTemplate({ data }: GrenadineTemplateProps) {
  const { personalInfo, experience, education, skills, languages } = data;

  const formatDate = (date: string) => {
    if (!date) return 'Present';
    const d = new Date(date);
    return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  };

  return (
    <div className="w-[210mm] h-[297mm] bg-white shadow-resume mx-auto relative overflow-hidden border-8 border-red-500">
      {/* Header */}
      <div className="bg-red-500 text-white p-6">
        <div className="flex items-center gap-6">
          {personalInfo.profileImage && (
            <div className="w-20 h-20 rounded-full overflow-hidden bg-white/20 flex-shrink-0">
              <img 
                src={personalInfo.profileImage} 
                alt={personalInfo.fullName}
                className="w-full h-full object-cover"
              />
            </div>
          )}
          <div className="flex-1">
            <h1 className="text-3xl font-bold mb-1">{personalInfo.fullName}</h1>
            <p className="text-xl text-red-100">{personalInfo.jobTitle}</p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-8">
        {/* Contact Info */}
        <div className="grid grid-cols-2 gap-8 mb-8 pb-6 border-b border-red-200">
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-3">
              <Mail className="w-4 h-4 text-red-500" />
              <span>{personalInfo.email}</span>
            </div>
            <div className="flex items-center gap-3">
              <Phone className="w-4 h-4 text-red-500" />
              <span>{personalInfo.phone}</span>
            </div>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-3">
              <MapPin className="w-4 h-4 text-red-500" />
              <span>{personalInfo.location}</span>
            </div>
            {personalInfo.website && (
              <div className="flex items-center gap-3">
                <Globe className="w-4 h-4 text-red-500" />
                <span>{personalInfo.website}</span>
              </div>
            )}
          </div>
        </div>

        {/* Profile Summary */}
        <div className="mb-8">
          <h2 className="text-xl font-bold text-red-600 mb-4 border-b-2 border-red-500 pb-2">
            Professional Summary
          </h2>
          <p className="text-gray-700 leading-relaxed">{personalInfo.summary}</p>
        </div>

        <div className="grid grid-cols-3 gap-8">
          {/* Left Column - Experience */}
          <div className="col-span-2">
            <h2 className="text-xl font-bold text-red-600 mb-6 border-b-2 border-red-500 pb-2">
              Professional Experience
            </h2>
            <div className="space-y-6">
              {experience.map((exp) => (
                <div key={exp.id} className="border border-red-200 p-4 rounded-lg bg-red-50/30">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="text-lg font-bold text-gray-800">{exp.jobTitle}</h3>
                      <p className="text-red-600 font-semibold">{exp.company}</p>
                    </div>
                    <div className="text-right text-sm text-gray-600">
                      <p className="font-semibold">
                        {formatDate(exp.startDate)} - {exp.current ? 'Present' : formatDate(exp.endDate)}
                      </p>
                      <p>{exp.location}</p>
                    </div>
                  </div>
                  <p className="text-gray-700 text-sm leading-relaxed">{exp.description}</p>
                </div>
              ))}
            </div>

            {/* Education */}
            <div className="mt-8">
              <h2 className="text-xl font-bold text-red-600 mb-6 border-b-2 border-red-500 pb-2">
                Education
              </h2>
              <div className="space-y-4">
                {education.map((edu) => (
                  <div key={edu.id} className="border border-red-200 p-4 rounded-lg bg-red-50/30">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-bold text-gray-800">{edu.degree}</h3>
                        <p className="text-red-600 font-semibold">{edu.school}</p>
                        {edu.description && (
                          <p className="text-gray-700 text-sm mt-1">{edu.description}</p>
                        )}
                      </div>
                      <div className="text-right text-sm text-gray-600">
                        <p className="font-semibold">
                          {formatDate(edu.startDate)} - {edu.current ? 'Present' : formatDate(edu.endDate)}
                        </p>
                        <p>{edu.location}</p>
                        {edu.gpa && <p>GPA: {edu.gpa}</p>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column - Skills and Languages */}
          <div className="space-y-8">
            {/* Skills */}
            <div>
              <h2 className="text-lg font-bold text-red-600 mb-4 border-b-2 border-red-500 pb-2">
                Core Skills
              </h2>
              <div className="space-y-3">
                {skills.slice(0, 8).map((skill) => (
                  <div key={skill.id} className="border border-red-200 p-3 rounded bg-red-50/30">
                    <p className="font-semibold text-gray-800 text-sm">{skill.name}</p>
                    <p className="text-xs text-red-600 capitalize">{skill.level}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Languages */}
            {languages.length > 0 && (
              <div>
                <h2 className="text-lg font-bold text-red-600 mb-4 border-b-2 border-red-500 pb-2">
                  Languages
                </h2>
                <div className="space-y-3">
                  {languages.map((language) => (
                    <div key={language.id} className="border border-red-200 p-3 rounded bg-red-50/30">
                      <p className="font-semibold text-gray-800 text-sm">{language.name}</p>
                      <p className="text-xs text-red-600 capitalize">{language.proficiency}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Achievements */}
            <div>
              <h2 className="text-lg font-bold text-red-600 mb-4 border-b-2 border-red-500 pb-2">
                Achievements
              </h2>
              <div className="space-y-3">
                <div className="border border-red-200 p-3 rounded bg-red-50/30">
                  <p className="font-semibold text-gray-800 text-sm">Top Performer Award</p>
                  <p className="text-xs text-red-600">2023</p>
                </div>
                <div className="border border-red-200 p-3 rounded bg-red-50/30">
                  <p className="font-semibold text-gray-800 text-sm">Innovation Excellence</p>
                  <p className="text-xs text-red-600">2022</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}