import React, { useState, useEffect } from 'react';
import { useResume } from '../../contexts/ResumeContext';
import geminiService from '../../services/geminiService';
import { FiDollarSign, FiBriefcase, FiMapPin, FiBarChart2, FiInfo, FiSearch, FiLoader } from 'react-icons/fi';

interface SalaryAnalysis {
  summary: string;
  percentiles: {
    p25: number;
    p50: number;
    p75: number;
  };
  companyComparison: {
    companyName: string;
    salaryRange: string;
  }[];
}

const experienceLevels = [
  "Entry-Level (0-1 years)",
  "Junior (1-3 years)",
  "Mid-Level (3-5 years)",
  "Senior (5-10 years)",
  "Lead/Principal (10+ years)"
];

const calculateExperienceLevel = (employmentHistory: any[]): string => {
  if (!employmentHistory || employmentHistory.length === 0) return "";

  const totalMonths = employmentHistory.reduce((acc, job) => {
    const startDate = new Date(job.startDate);
    const endDate = job.current ? new Date() : new Date(job.endDate);
    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) return acc;
    
    let months = (endDate.getFullYear() - startDate.getFullYear()) * 12;
    months -= startDate.getMonth();
    months += endDate.getMonth();
    return acc + (months <= 0 ? 0 : months);
  }, 0);

  const years = totalMonths / 12;

  if (years <= 1) return experienceLevels[0];
  if (years <= 3) return experienceLevels[1];
  if (years <= 5) return experienceLevels[2];
  if (years <= 10) return experienceLevels[3];
  return experienceLevels[4];
};

const SalaryAnalyzer: React.FC = () => {
  const { resume } = useResume();
  const [role, setRole] = useState(resume.personalDetails.jobTitle || '');
  const [location, setLocation] = useState(resume.personalDetails.city || '');
  const [experience, setExperience] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [analysis, setAnalysis] = useState<SalaryAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const level = calculateExperienceLevel(resume.employmentHistory);
    setExperience(level);
  }, [resume.employmentHistory]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!role || !location || !experience) {
      setError("Please provide a job title, location, and experience level.");
      return;
    }
    
    setIsLoading(true);
    setError(null);
    setAnalysis(null);

    try {
      const prompt = `
        Act as an expert compensation analyst. Based on the latest market data available to you, provide a detailed salary analysis for the role of a "${role}" in "${location}" with an experience level of "${experience}".

        Return ONLY a valid JSON object with the following structure:
        {
          "summary": "A brief, 2-3 sentence summary of the salary landscape for this role in this location.",
          "percentiles": {
            "p25": number, // 25th percentile salary
            "p50": number, // 50th percentile (median) salary
            "p75": number  // 75th percentile salary
          },
          "companyComparison": [
            {
              "companyName": "Example Company Inc.",
              "salaryRange": "$150,000 - $190,000"
            }
          ]
        }
        
        Constraints:
        - Provide 3-5 examples for the "companyComparison" array.
        - Ensure all monetary values are in USD.
      `;

      const result = await geminiService.generateText(prompt);
      const parsedAnalysis = JSON.parse(result.replace(/```json/g, '').replace(/```/g, ''));
      setAnalysis(parsedAnalysis);
    } catch (err) {
      console.error("Error fetching salary analysis:", err);
      setError("Failed to analyze salary data. The AI model may be busy or could not find data for this specific role and location. Please try a more general role or major city.");
    } finally {
      setIsLoading(false);
    }
  };

  const formatSalary = (amount: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
        <FiDollarSign className="mr-3 text-blue-600" /> Salary Analyzer
      </h2>
      
      <form onSubmit={handleSubmit} className="mb-8">
        <div className="grid md:grid-cols-3 gap-6 mb-4">
          <div>
            <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1">Job Title</label>
            <div className="flex items-center">
              <div className="mr-2 p-2 bg-gray-50 rounded-lg border border-gray-200">
                <FiBriefcase className="h-5 w-5 text-blue-500" />
              </div>
              <input type="text" id="role" value={role} onChange={(e) => setRole(e.target.value)} placeholder="e.g., Software Engineer" className="w-full rounded-lg border border-gray-200 bg-gray-50 py-3 px-4 shadow-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500" required />
            </div>
          </div>
          <div>
            <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-1">Location</label>
            <div className="flex items-center">
              <div className="mr-2 p-2 bg-gray-50 rounded-lg border border-gray-200">
                <FiMapPin className="h-5 w-5 text-blue-500" />
              </div>
              <input type="text" id="location" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g., New York, NY" className="w-full rounded-lg border border-gray-200 bg-gray-50 py-3 px-4 shadow-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500" required />
            </div>
          </div>
          <div>
            <label htmlFor="experience" className="block text-sm font-medium text-gray-700 mb-1">Experience Level</label>
            <select
              id="experience"
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
              className="w-full rounded-lg border border-gray-200 bg-gray-50 py-3 px-3 shadow-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              required
            >
              <option value="" disabled>Select Experience Level</option>
              {experienceLevels.map(level => (
                <option key={level} value={level}>{level}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="flex items-end">
          <button type="submit" className="w-full flex items-center justify-center px-4 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition disabled:bg-blue-300" disabled={isLoading}>
            {isLoading ? <FiLoader className="animate-spin h-5 w-5" /> : <FiSearch className="h-5 w-5" />}
            <span className="ml-2">{isLoading ? 'Analyzing...' : 'Analyze Salary'}</span>
          </button>
        </div>
      </form>

      {error && <div className="p-4 bg-red-50 text-red-700 rounded-lg">{error}</div>}

      {analysis && (
        <div className="animate-fade-in-up">
          <h3 className="text-xl font-semibold mb-6 text-gray-800">Analysis for <span className="text-blue-600">{role}</span> in <span className="text-blue-600">{location}</span> at <span className="text-blue-600">{experience}</span></h3>
          
          <div className="bg-gray-50 rounded-lg p-6 mb-8 border border-gray-200">
            <p className="text-gray-700 leading-relaxed">{analysis.summary}</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Salary Distribution */}
            <div className="bg-white p-6 rounded-lg shadow-md border">
              <h4 className="font-semibold text-gray-800 mb-4 flex items-center"><FiBarChart2 className="mr-2 text-blue-500" /> Salary Distribution</h4>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">25th Percentile</span>
                  <span className="font-bold text-lg text-gray-800">{formatSalary(analysis.percentiles.p25)}</span>
                </div>
                <div className="flex justify-between items-center p-4 bg-blue-50 rounded-lg border-l-4 border-blue-500">
                  <span className="font-semibold text-blue-800">50th Percentile (Median)</span>
                  <span className="font-bold text-xl text-blue-800">{formatSalary(analysis.percentiles.p50)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">75th Percentile</span>
                  <span className="font-bold text-lg text-gray-800">{formatSalary(analysis.percentiles.p75)}</span>
                  </div>
              </div>
            </div>
            
            {/* Top Paying Companies */}
            <div className="bg-white p-6 rounded-lg shadow-md border">
              <h4 className="font-semibold text-gray-800 mb-4 flex items-center"><FiBriefcase className="mr-2 text-green-500" /> Top Paying Companies</h4>
              <div className="space-y-3">
                {analysis.companyComparison.map((item, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                    <span className="text-gray-800 font-medium">{item.companyName}</span>
                    <span className="font-semibold text-green-700">{item.salaryRange}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SalaryAnalyzer; 