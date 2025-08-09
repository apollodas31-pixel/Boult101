import { ResumeData } from '@/types/resume';

interface ExecutiveTemplateProps {
  data: ResumeData;
}

export function ExecutiveTemplate({ data }: ExecutiveTemplateProps) {
  const { personalInfo, experience, education, skills, languages } = data;

  const formatDate = (date: string) => {
    if (!date) return 'Present';
    const d = new Date(date);
    return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  return (
    <div className="w-[210mm] h-[297mm] bg-white shadow-resume mx-auto relative overflow-hidden font-serif">
      {/* Header */}
      <div className="text-center pt-12 pb-8 border-b-2 border-gray-300">
        <h1 className="text-5xl font-bold text-gray-900 mb-2">{personalInfo.fullName}</h1>
        <p className="text-xl text-gray-700 mb-6">{personalInfo.jobTitle}</p>
        <div className="flex justify-center items-center gap-8 text-sm text-gray-600">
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
      <div className="px-12 py-8">
        {/* Summary */}
        <div className="mb-10">
          <h2 className="text-2xl font-bold text-gray-900 mb-4 uppercase tracking-wider">Executive Summary</h2>
          <p className="text-gray-700 leading-relaxed text-justify">{personalInfo.summary}</p>
        </div>

        {/* Experience */}
        <div className="mb-10">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 uppercase tracking-wider">Professional Experience</h2>
          <div className="space-y-8">
            {experience.map((exp, index) => (
              <div key={exp.id}>
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">{exp.jobTitle}</h3>
                    <p className="text-lg text-gray-700 italic">{exp.company}, {exp.location}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-gray-600 font-medium">
                      {formatDate(exp.startDate)} - {exp.current ? 'Present' : formatDate(exp.endDate)}
                    </p>
                  </div>
                </div>
                <p className="text-gray-700 leading-relaxed text-justify">{exp.description}</p>
                {index < experience.length - 1 && <div className="mt-6 border-b border-gray-200" />}
              </div>
            ))}
          </div>
        </div>

        {/* Education */}
        <div className="mb-10">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 uppercase tracking-wider">Education</h2>
          <div className="space-y-6">
            {education.map((edu) => (
              <div key={edu.id} className="flex justify-between items-start">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">{edu.degree}</h3>
                  <p className="text-lg text-gray-700 italic">{edu.school}, {edu.location}</p>
                  {edu.description && (
                    <p className="text-gray-700 mt-2">{edu.description}</p>
                  )}
                </div>
                <div className="text-right">
                  <p className="text-gray-600 font-medium">
                    {formatDate(edu.startDate)} - {edu.current ? 'Present' : formatDate(edu.endDate)}
                  </p>
                  {edu.gpa && <p className="text-gray-600">GPA: {edu.gpa}</p>}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Skills and Languages */}
        <div className="grid grid-cols-2 gap-12">
          {/* Skills */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6 uppercase tracking-wider">Core Competencies</h2>
            <div className="grid grid-cols-2 gap-3">
              {skills.map((skill) => (
                <div key={skill.id} className="text-gray-700">
                  <span className="font-medium">{skill.name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Languages */}
          {languages.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-6 uppercase tracking-wider">Languages</h2>
              <div className="space-y-2">
                {languages.map((language) => (
                  <div key={language.id} className="flex justify-between">
                    <span className="text-gray-700 font-medium">{language.name}</span>
                    <span className="text-gray-600 capitalize">{language.proficiency}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}