import { ResumeData } from '@/types/resume';

interface ClassicTemplateProps {
  data: ResumeData;
}

export function ClassicTemplate({ data }: ClassicTemplateProps) {
  const { personalInfo, experience, education, skills, languages } = data;

  const formatDate = (date: string) => {
    if (!date) return 'Present';
    const d = new Date(date);
    return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  };

  return (
    <div className="w-[210mm] h-[297mm] bg-white shadow-resume mx-auto relative overflow-hidden">
      {/* Header */}
      <div className="text-center pt-8 pb-6 border-b border-blue-300">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">{personalInfo.fullName}</h1>
        <p className="text-xl text-blue-600 mb-4">{personalInfo.jobTitle}</p>
        <div className="flex justify-center items-center gap-6 text-sm text-gray-600">
          <span>{personalInfo.email}</span>
          <span>•</span>
          <span>{personalInfo.phone}</span>
          <span>•</span>
          <span>{personalInfo.location}</span>
          {personalInfo.website && (
            <>
              <span>•</span>
              <span>{personalInfo.website}</span>
            </>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-8">
        {/* Summary */}
        <div className="mb-8">
          <h2 className="text-xl font-bold text-blue-600 mb-4 border-b border-blue-300 pb-2">
            Professional Summary
          </h2>
          <p className="text-gray-700 leading-relaxed">{personalInfo.summary}</p>
        </div>

        {/* Experience */}
        <div className="mb-8">
          <h2 className="text-xl font-bold text-blue-600 mb-6 border-b border-blue-300 pb-2">
            Professional Experience
          </h2>
          <div className="space-y-6">
            {experience.map((exp) => (
              <div key={exp.id}>
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="text-lg font-bold text-gray-800">{exp.jobTitle}</h3>
                    <p className="text-blue-600 font-semibold">{exp.company} | {exp.location}</p>
                  </div>
                  <div className="text-right text-gray-600">
                    <p className="font-semibold">
                      {formatDate(exp.startDate)} - {exp.current ? 'Present' : formatDate(exp.endDate)}
                    </p>
                  </div>
                </div>
                <p className="text-gray-700 leading-relaxed">{exp.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Education */}
        <div className="mb-8">
          <h2 className="text-xl font-bold text-blue-600 mb-6 border-b border-blue-300 pb-2">
            Education
          </h2>
          <div className="space-y-4">
            {education.map((edu) => (
              <div key={edu.id} className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-bold text-gray-800">{edu.degree}</h3>
                  <p className="text-blue-600 font-semibold">{edu.school} | {edu.location}</p>
                  {edu.description && (
                    <p className="text-gray-700 text-sm mt-1">{edu.description}</p>
                  )}
                </div>
                <div className="text-right text-gray-600">
                  <p className="font-semibold">
                    {formatDate(edu.startDate)} - {edu.current ? 'Present' : formatDate(edu.endDate)}
                  </p>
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
            <h2 className="text-xl font-bold text-blue-600 mb-6 border-b border-blue-300 pb-2">
              Skills
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {skills.map((skill) => (
                <div key={skill.id} className="text-gray-700">
                  <span className="font-medium">{skill.name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Languages */}
          <div>
            <h2 className="text-xl font-bold text-blue-600 mb-6 border-b border-blue-300 pb-2">
              Languages
            </h2>
            <div className="space-y-2">
              {languages.map((language) => (
                <div key={language.id} className="flex justify-between">
                  <span className="text-gray-700 font-medium">{language.name}</span>
                  <span className="text-gray-600 capitalize">{language.proficiency}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}