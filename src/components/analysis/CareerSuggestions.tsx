import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useResume } from '../../contexts/ResumeContext';
import geminiService from '../../services/geminiService';
import { FiTrendingUp, FiDollarSign, FiAward, FiCheckCircle, FiBriefcase, FiMapPin, FiCpu } from 'react-icons/fi';

interface CareerSuggestion {
  title: string;
  matchScore: number;
  summary: string;
  salaryRange: string;
  demand: 'High' | 'Medium' | 'Low';
  requiredSkills: string[];
  suggestedCompanies: string[];
  suggestedLearning: {
    name: string;
    type: 'Certification' | 'Course';
    benefit: string;
  }[];
}

const CareerSuggestions: React.FC = () => {
  const { resume } = useResume();
  const [suggestions, setSuggestions] = useState<CareerSuggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedCareer, setSelectedCareer] = useState<CareerSuggestion | null>(null);

  useEffect(() => {
    const CACHE_KEY = 'careerSuggestionsCache';
    const THIRTY_DAYS_IN_MS = 30 * 24 * 60 * 60 * 1000;

    const generateSignature = (res: typeof resume) => {
      const experienceString = res.employmentHistory.map(job => job.jobTitle + job.description).join('');
      const skillsString = res.skills.map(skill => skill.name).join(',');
      return `${res.personalDetails.jobTitle}|${experienceString}|${skillsString}`;
    };

    const loadSuggestions = async () => {
      if (!resume.personalDetails.jobTitle) {
        setSuggestions([]);
        return;
      }

      setLoading(true);
      setError(null);

      const currentSignature = generateSignature(resume);
      const cachedData = localStorage.getItem(CACHE_KEY);

      if (cachedData) {
        try {
          const parsedCache = JSON.parse(cachedData);
          const cacheAge = new Date().getTime() - new Date(parsedCache.timestamp).getTime();

          if (parsedCache.dataSignature === currentSignature && cacheAge < THIRTY_DAYS_IN_MS) {
            console.log("Loading career suggestions from cache.");
            setSuggestions(parsedCache.suggestions);
            if (parsedCache.suggestions.length > 0) {
              setSelectedCareer(parsedCache.suggestions[0]);
            }
      setLoading(false);
            return; 
          }
        } catch (e) {
          console.error("Failed to parse career suggestions from cache.", e);
        }
      }

      console.log("Fetching new career suggestions from AI.");
      try {
        const resumeSummary = `
          Current Role: ${resume.personalDetails.jobTitle}
          Experience:
          ${resume.employmentHistory.map(job => `- ${job.jobTitle} at ${job.employer} (${job.startDate} - ${job.endDate}): ${job.description}`).join('\n')}
          Skills: ${resume.skills.map(skill => skill.name).join(', ')}
        `;

        const prompt = `
          Based on the following user resume summary, act as an expert career advisor.
          Conduct a brief market analysis and generate 3-5 actionable career suggestions.
          For each suggestion, provide a JSON object with the following fields:
          - "title": The suggested job title.
          - "matchScore": An estimated percentage of how well the user's current profile matches this role (e.g., 85).
          - "summary": A 2-3 sentence summary explaining why this is a good suggestion and its career trajectory.
          - "salaryRange": A typical salary range for this role in USD (e.g., "$120,000 - $180,000").
          - "demand": Current market demand for this role ('High', 'Medium', or 'Low').
          - "requiredSkills": An array of 5-7 key skills needed to succeed in this role.
          - "suggestedCompanies": An array of 3-5 companies known for hiring this role.
          - "suggestedLearning": An array of 2-3 objects, where each object has "name" (e.g., "AWS Certified Solutions Architect"), "type" ("Certification" or "Course"), and "benefit" (a sentence explaining how this helps career growth for this specific role).

          Return the output as a single, well-formed JSON array of these objects.

          User's Resume Summary:
          ${resumeSummary}
        `;

        const result = await geminiService.generateText(prompt);
        const parsedSuggestions = JSON.parse(result.replace(/```json/g, '').replace(/```/g, ''));
        setSuggestions(parsedSuggestions);
        if (parsedSuggestions.length > 0) {
          setSelectedCareer(parsedSuggestions[0]);
        }
        
        const newCacheData = {
          suggestions: parsedSuggestions,
          timestamp: new Date().toISOString(),
          dataSignature: currentSignature,
        };
        localStorage.setItem(CACHE_KEY, JSON.stringify(newCacheData));

      } catch (err) {
        console.error("Error generating career suggestions:", err);
        setError("Failed to generate career suggestions. The AI model may be busy. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    loadSuggestions();
  }, [resume]);

  const formatSalary = (salary: string) => salary; // The AI now provides the formatted string

  // Component for when no suggestions can be made
  const NoSuggestions = () => (
    <div className="text-center p-8 bg-white rounded-xl shadow-md border border-gray-100 w-full h-full flex flex-col items-center justify-center">
      <FiBriefcase className="w-16 h-16 mx-auto text-gray-400" />
      <h3 className="text-xl font-bold text-gray-800 mt-4 mb-3">Career Suggestions Appear Here</h3>
      <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
        Complete your profile, especially your job title and skills, to receive personalized career advice.
      </p>
    </div>
  );
  
  return (
    <div className="w-full h-full">
      <div className="flex items-center mb-4">
        <FiTrendingUp className="w-6 h-6 mr-2 text-blue-600" />
        <h2 className="text-2xl font-bold text-gray-800">Career Suggestions</h2>
      </div>
      
      {loading ? (
        <div className="w-full h-full bg-white rounded-xl shadow-lg border border-gray-100 p-12 flex justify-center items-center">
          <div className="flex flex-col items-center w-full">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
            <p className="text-gray-600">Analyzing your profile and current market trends...</p>
          </div>
        </div>
      ) : error ? (
         <div className="p-6 bg-red-50 text-red-700 rounded-lg">{error}</div>
      ) : suggestions.length === 0 ? (
        <NoSuggestions />
      ) : (
        <div className="w-full h-[calc(100vh-200px)] grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Career List */}
          <div className="lg:col-span-1 w-full h-full overflow-y-auto bg-white rounded-xl shadow-lg border border-gray-100">
            <div className="p-4 border-b border-gray-100 sticky top-0 bg-white z-10">
              <h3 className="font-semibold text-gray-800">Suggested Career Paths</h3>
              </div>
            {suggestions.map((career, index) => (
                  <motion.div
                key={index}
                className={`p-4 cursor-pointer hover:bg-gray-50 transition-colors ${selectedCareer?.title === career.title ? 'bg-blue-50 border-l-4 border-blue-500' : ''}`}
                    onClick={() => setSelectedCareer(career)}
                    whileHover={{ x: 5 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-medium text-gray-900">{career.title}</h4>
                    <p className="text-sm text-gray-500">{career.salaryRange}</p>
                      </div>
                        <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                      career.matchScore >= 85 ? 'bg-green-100 text-green-800' : 
                      career.matchScore >= 70 ? 'bg-blue-100 text-blue-800' : 
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                    {career.matchScore}% match
                      </div>
                    </div>
                  </motion.div>
                ))}
          </div>
          
          {/* Career Details */}
          <div className="lg:col-span-2 w-full h-full overflow-y-auto">
            {selectedCareer ? (
              <motion.div 
                className="w-full bg-white rounded-xl shadow-lg border border-gray-100 p-6 space-y-6"
                key={selectedCareer.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
              >
                {/* Header */}
                <div className="pb-6 border-b border-gray-200">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-2xl font-bold text-gray-800 mb-2">{selectedCareer.title}</h3>
                          <p className="text-gray-600 max-w-xl">{selectedCareer.summary}</p>
                    </div>
                      <div className="flex flex-col items-center bg-blue-50 p-4 rounded-lg ml-4">
                          <div className="text-3xl font-bold text-blue-600 mb-1">{selectedCareer.matchScore}%</div>
                      <div className="text-sm text-blue-600">Profile Match</div>
                    </div>
                  </div>
                </div>
                
                {/* Salary & Demand */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-gray-50 p-4 rounded-lg">
                        <h4 className="font-semibold text-gray-800 mb-2 flex items-center"><FiDollarSign className="mr-2 text-green-500" /> Salary Range</h4>
                        <p className="text-lg text-gray-700">{selectedCareer.salaryRange}</p>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-lg">
                        <h4 className="font-semibold text-gray-800 mb-2 flex items-center"><FiTrendingUp className="mr-2 text-purple-500" /> Market Demand</h4>
                        <p className={`text-lg font-medium ${
                            selectedCareer.demand === 'High' ? 'text-green-600' :
                            selectedCareer.demand === 'Medium' ? 'text-yellow-600' : 'text-red-600'
                        }`}>{selectedCareer.demand}</p>
                  </div>
                </div>
                
                  {/* Skills */}
                      <div>
                  <h4 className="font-semibold text-gray-800 mb-3 text-lg flex items-center"><FiCheckCircle className="mr-2 text-blue-500"/> Key Skills Required</h4>
                        <div className="flex flex-wrap gap-2">
                    {selectedCareer.requiredSkills.map((skill, index) => (
                      <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>

                {/* Companies */}
                      <div>
                  <h4 className="font-semibold text-gray-800 mb-3 text-lg flex items-center"><FiBriefcase className="mr-2 text-indigo-500"/> Companies to Watch</h4>
                        <div className="flex flex-wrap gap-2">
                    {selectedCareer.suggestedCompanies.map((company, index) => (
                      <span key={index} className="px-3 py-1 bg-indigo-100 text-indigo-800 rounded-full text-sm font-medium">
                        {company}
                            </span>
                          ))}
                    </div>
                  </div>
                  
                {/* Suggested Learning */}
                      <div>
                  <h4 className="font-semibold text-gray-800 mb-3 text-lg flex items-center"><FiAward className="mr-2 text-yellow-500"/> Suggested Learning & Certifications</h4>
                  <div className="space-y-3">
                    {selectedCareer.suggestedLearning.map((learning, index) => (
                      <div key={index} className="p-3 bg-gray-50 rounded-lg">
                        <p className="font-bold text-gray-800">
                          <span className={`inline-block mr-2 px-2 py-0.5 text-xs rounded-full ${learning.type === 'Certification' ? 'bg-green-100 text-green-800' : 'bg-purple-100 text-purple-800'}`}>
                            {learning.type}
                          </span>
                          {learning.name}
                        </p>
                        <p className="text-gray-600 mt-1 pl-1 border-l-2 border-gray-200 ml-1">
                          <strong>Benefit:</strong> {learning.benefit}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="w-full h-full flex items-center justify-center text-center bg-white rounded-xl shadow-lg border border-gray-100">
                <div>
                  <FiCpu className="w-16 h-16 text-gray-300 mx-auto mb-4"/>
                  <h3 className="text-xl font-medium text-gray-700">Select a Career</h3>
                  <p className="text-gray-500">Choose a career from the list to see the details.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default CareerSuggestions; 