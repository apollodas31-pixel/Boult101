import { ResumeData } from '@/types/resume';

interface HunterGreenTemplateProps {
  data: ResumeData;
}

export function HunterGreenTemplate({ data }: HunterGreenTemplateProps) {
  const { personalInfo, experience, education, skills, languages } = data;

  const formatDate = (date: string) => {
    if (!date) return 'Present';
    const d = new Date(date);
    return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  };

  return (
    <div className="w-[210mm] h-[297mm] bg-white shadow-resume mx-auto relative overflow-hidden">
      {/* Left Sidebar */}
      <div className="absolute left-0 top-0 w-64 h-full bg-gradient-to-b from-green-800 to-green-900 text-white">
        <div className="p-6">
          {/* Name and Title */}
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold mb-2">{personalInfo.fullName}</h1>
            <p className="text-green-200 text-lg">{personalInfo.jobTitle}</p>
          </div>

          {/* Contact Info */}
          <div className="space-y-3 mb-8 text-sm">
            <div>
              <p className="font-semibold text-green-200">Email</p>
              <p className="break-all">{personalInfo.email}</p>
            </div>
            <div>
              <p className="font-semibold text-green-200">Phone</p>
              <p>{personalInfo.phone}</p>
            </div>
            <div>
              <p className="font-semibold text-green-200">Location</p>
              <p>{personalInfo.location}</p>
            </div>
            {personalInfo.website && (
              <div>
                <p className="font-semibold text-green-200">Website</p>
                <p className="break-all">{personalInfo.website}</p>
              </div>
            )}
          </div>

          {/* Profile */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold mb-4 text-green-200 uppercase tracking-wide">Profile</h3>
            <p className="text-sm leading-relaxed">{personalInfo.summary}</p>
          </div>

          {/* Education */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold mb-4 text-green-200 uppercase tracking-wide">Education</h3>
            <div className="space-y-4 text-sm">
              {education.map((edu) => (
                <div key={edu.id}>
                  <p className="font-semibold">{edu.degree}</p>
                  <p className="text-green-200">{edu.school}</p>
                  <p className="text-xs text-green-300">
                    {formatDate(edu.startDate)} - {edu.current ? 'present' : formatDate(edu.endDate)}
                  </p>
                  {edu.gpa && <p className="text-xs">GPA: {edu.gpa}</p>}
                </div>
              ))}
            </div>
          </div>

          {/* Languages */}
          {languages.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-4 text-green-200 uppercase tracking-wide">Languages</h3>
              <div className="space-y-2 text-sm">
                {languages.map((language) => (
                  <div key={language.id} className="flex justify-between">
                    <span>{language.name}</span>
                    <span className="text-green-300 capitalize">{language.proficiency}</span>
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
          <h2 className="text-2xl font-bold text-gray-800 mb-6 border-b-2 border-green-600 pb-2">
            Professional Experience
          </h2>
          <div className="space-y-6">
            {experience.map((exp) => (
              <div key={exp.id}>
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="text-xl font-bold text-gray-800">{exp.company}</h3>
                    <p className="text-lg text-green-700 font-semibold">{exp.jobTitle}</p>
                  </div>
                  <div className="text-right text-gray-600">
                    <p className="font-semibold">
                      {formatDate(exp.startDate)} - {exp.current ? 'present' : formatDate(exp.endDate)}
                    </p>
                    <p>{exp.location}</p>
                  </div>
                </div>
                <p className="text-gray-700 leading-relaxed mb-4">{exp.description}</p>
                
                {/* Key Achievements */}
                <div className="space-y-2 text-sm text-gray-600">
                  <p className="font-semibold text-green-700">Key Achievements:</p>
                  <div className="ml-4 space-y-1">
                    <p>• Spearheaded cross-functional initiatives resulting in significant business impact</p>
                    <p>• Delivered innovative solutions that enhanced operational efficiency</p>
                    <p>• Built and maintained strategic relationships with key stakeholders</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Skills */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 border-b-2 border-green-600 pb-2">
            Skills
          </h2>
          <div className="grid grid-cols-3 gap-4">
            {skills.map((skill) => (
              <div key={skill.id} className="bg-green-50 p-3 rounded border-l-4 border-green-500">
                <p className="font-semibold text-gray-800">{skill.name}</p>
                <p className="text-sm text-green-700 capitalize">{skill.level}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Awards */}
        <div>
          <h2 className="text-2xl font-bold text-gray-800 mb-6 border-b-2 border-green-600 pb-2">
            Awards
          </h2>
          <div className="space-y-4">
            <div className="bg-green-50 p-4 rounded border-l-4 border-green-500">
              <p className="font-semibold text-gray-800">Outstanding Business Student Award</p>
              <p className="text-sm text-gray-600">University of Southern California, 2015</p>
            </div>
            <div className="bg-green-50 p-4 rounded border-l-4 border-green-500">
              <p className="font-semibold text-gray-800">Innovation Excellence Award</p>
              <p className="text-sm text-gray-600">TechCorp Solutions, 2023</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}