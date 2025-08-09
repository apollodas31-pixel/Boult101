import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useResume } from '../../contexts/ResumeContext';
import { FiUploadCloud, FiBarChart2, FiThumbsUp, FiAlertTriangle, FiCheckCircle, FiXCircle, FiInfo, FiDownload, FiStar, FiFile, FiClipboard, FiFileText, FiLock } from 'react-icons/fi';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

interface SectionFeedback {
  score: number;
  feedback: string;
  positivePoints: string[];
  improvementPoints: string[];
}

interface AnalysisResult {
  overallScore: number;
  atsScore: number;
  firstImpression: string;
  actionVerbAnalysis: {
    strongVerbs: number;
    weakVerbs: number;
    suggestions: string[];
  };
  sectionFeedback: {
    summary: SectionFeedback;
    experience: SectionFeedback;
    skills: SectionFeedback;
    education: SectionFeedback;
  };
}

type ResumeSource = 'current' | 'uploaded';

const ResumeAnalysis: React.FC = () => {
  const { resume } = useResume();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('summary');
  const [resumeSource, setResumeSource] = useState<ResumeSource>('uploaded');
  const [showResumeSelector, setShowResumeSelector] = useState(true);
  const [uploadedResumeText, setUploadedResumeText] = useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Check if the resume is complete enough to analyze
  const resumeCompleteness = useMemo(() => {
    const hasPersonalDetails = resume.personalDetails.firstName && 
                              resume.personalDetails.lastName && 
                              resume.personalDetails.email;
    const hasEmploymentHistory = resume.employmentHistory.length > 0 && 
                                resume.employmentHistory.every(job => 
                                  job.jobTitle && job.employer && job.description);
    const hasEducation = resume.education.length > 0 && 
                        resume.education.every(edu => 
                          edu.school && edu.degree);
    const hasSkills = resume.skills.length >= 3; // At least 3 skills
    const hasSummary = resume.summary && resume.summary.length >= 50; // At least 50 chars
    
    return {
      personalDetails: hasPersonalDetails,
      employmentHistory: hasEmploymentHistory,
      education: hasEducation,
      skills: hasSkills,
      summary: hasSummary,
      isComplete: hasPersonalDetails && hasEmploymentHistory && hasEducation && hasSkills && hasSummary
    };
  }, [resume]);

  // Set uploaded as default if current resume is incomplete
  useEffect(() => {
    if (!resumeCompleteness.isComplete) {
      setResumeSource('uploaded');
    }
  }, [resumeCompleteness.isComplete]);

  const analyzeResumeWithGemini = async (resumeData: any, isUploadedFile: boolean = false): Promise<AnalysisResult> => {
    const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
    
    if (!GEMINI_API_KEY) {
      throw new Error("API key not found. Please check your environment variables.");
    }
    
    let resumeText;
    
    if (isUploadedFile && uploadedResumeText) {
      resumeText = uploadedResumeText;
    } else {
      resumeText = `
        Summary: ${resumeData.summary}
        Experience: ${resumeData.employmentHistory.map((job: any) => `${job.jobTitle} at ${job.employer}: ${job.description}`).join('\n')}
        Skills: ${resumeData.skills.map((skill: any) => skill.name).join(', ')}
        Education: ${resumeData.education.map((edu: any) => `${edu.degree} from ${edu.school}`).join('\n')}
      `;
      
      // Add additional sections if available
      if (resumeData.certifications?.length > 0) {
        resumeText += `\nCertifications: ${resumeData.certifications.map((cert: any) => `${cert.name} from ${cert.institution}`).join('\n')}`;
      }
      
      if (resumeData.projects?.length > 0) {
        resumeText += `\nProjects: ${resumeData.projects.map((proj: any) => `${proj.name}: ${proj.description}`).join('\n')}`;
      }
    }

    const prompt = `
      Analyze the following resume content and provide a detailed analysis.
      Resume Text: "${resumeText}"

      Return ONLY a valid JSON object. Do not include any text, notes, or explanations.
      The JSON object must strictly follow this structure:
      {
        "overallScore": number (0-100),
        "atsScore": number (0-100, score for Applicant Tracking System compatibility),
        "firstImpression": string (A 2-3 sentence summary of a recruiter's first impression),
        "actionVerbAnalysis": {
          "strongVerbs": number (count of strong action verbs),
          "weakVerbs": number (count of weak verbs like "responsible for"),
          "suggestions": [string, ...] (suggestions for better verbs)
        },
        "sectionFeedback": {
          "summary": { "score": number, "feedback": string, "positivePoints": [string, ...], "improvementPoints": [string, ...] },
          "experience": { "score": number, "feedback": string, "positivePoints": [string, ...], "improvementPoints": [string, ...] },
          "skills": { "score": number, "feedback": string, "positivePoints": [string, ...], "improvementPoints": [string, ...] },
          "education": { "score": number, "feedback": string, "positivePoints": [string, ...], "improvementPoints": [string, ...] }
        }
      }
    `;

    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { response_mime_type: "application/json" }
        }),
      });

      if (!response.ok) {
        const errorBody = await response.json().catch(() => ({ message: response.statusText }));
        throw new Error(`API error (${response.status}): ${errorBody.error?.message || response.statusText}`);
      }

      const data = await response.json();
      const responseText = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!responseText) throw new Error("Received an empty response from the AI.");

      return JSON.parse(responseText);
    } catch (error) {
      console.error("Error analyzing resume:", error);
      throw error;
    }
  };
  
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    setUploadedFileName(file.name);
    
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      setUploadedResumeText(text);
      setResumeSource('uploaded');
    };
    
    // Read as text if it's a text file, or convert to text if it's a PDF
    if (file.type === 'text/plain' || file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      reader.readAsText(file);
    } else {
      // For PDFs and other formats, we'll just read as text for now
      // In a real implementation, you'd use a library to extract text from PDFs
      reader.readAsText(file);
    }
  };
  
  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    setResult(null);
    setError(null);
    setShowResumeSelector(false);
    
    try {
      const analysisResult = await analyzeResumeWithGemini(resume, resumeSource === 'uploaded');
      setResult(analysisResult);
    } catch (err: any) {
      setError(err.message || 'Failed to analyze resume.');
    } finally {
      setIsAnalyzing(false);
    }
  };
  
  const resetAnalysis = () => {
    setResult(null);
    setError(null);
    setShowResumeSelector(true);
    setResumeSource('uploaded');
    setUploadedResumeText(null);
    setUploadedFileName(null);
  };

  const renderScoreGauge = (score: number, label: string) => (
    <div className="flex flex-col items-center">
      <div className="relative w-24 h-24">
        <svg className="w-full h-full" viewBox="0 0 36 36">
          <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#e6e6e6" strokeWidth="3" />
          <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke={score >= 85 ? "#22c55e" : score >= 60 ? "#f59e0b" : "#ef4444"} strokeWidth="3" strokeDasharray={`${score}, 100`} strokeLinecap="round" />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-2xl font-bold text-gray-700">{score}</span>
        </div>
      </div>
      <span className="mt-3 text-sm font-semibold text-gray-600">{label}</span>
    </div>
  );

  const SectionContent = ({ sectionKey }: { sectionKey: keyof AnalysisResult['sectionFeedback'] }) => {
    if (!result) return null;
    const section = result.sectionFeedback[sectionKey];
    return (
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <p className="text-gray-600 mb-4">{section.feedback}</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                  <h4 className="font-semibold text-green-800 mb-2 flex items-center"><FiThumbsUp className="mr-2"/>What's Good</h4>
                  <ul className="list-disc list-inside space-y-1 text-sm text-green-700">
                      {section.positivePoints.map((point, i) => <li key={i}>{point}</li>)}
                  </ul>
              </div>
              <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                  <h4 className="font-semibold text-red-800 mb-2 flex items-center"><FiAlertTriangle className="mr-2"/>Areas for Improvement</h4>
                  <ul className="list-disc list-inside space-y-1 text-sm text-red-700">
                      {section.improvementPoints.map((point, i) => <li key={i}>{point}</li>)}
                  </ul>
              </div>
          </div>
      </motion.div>
    );
  };
  
  const renderResumeSelector = () => (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 md:p-8 mb-6">
      <h3 className="text-xl font-bold text-gray-800 mb-4">Choose a Resume to Analyze</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div 
          className={`p-6 rounded-xl border-2 transition-all relative ${
            resumeCompleteness.isComplete 
              ? resumeSource === 'current' 
                ? 'border-blue-500 bg-blue-50 cursor-pointer' 
                : 'border-gray-200 hover:border-blue-200 cursor-pointer'
              : 'border-gray-200 bg-gray-50 opacity-75 cursor-not-allowed'
          }`}
          onClick={() => {
            if (resumeCompleteness.isComplete) {
              setResumeSource('current');
            }
          }}
        >
          {!resumeCompleteness.isComplete && (
            <div className="absolute inset-0 bg-gray-100 bg-opacity-50 flex flex-col items-center justify-center rounded-xl">
              <FiLock className="text-gray-500 w-8 h-8 mb-2" />
              <p className="text-gray-700 font-medium text-center px-4">Complete all resume sections first</p>
            </div>
          )}
          
          <div className="flex items-center mb-3">
            <FiFileText className="text-blue-600 w-6 h-6 mr-3" />
            <h4 className="font-semibold text-gray-800">Current Resume</h4>
          </div>
          <p className="text-gray-600 text-sm">Use the resume you're currently building in the editor.</p>
          <div className="mt-4 text-sm text-gray-500">
            <div className="flex items-center mt-2">
              <FiCheckCircle className={`w-4 h-4 mr-2 ${resumeCompleteness.personalDetails ? 'text-green-500' : 'text-red-400'}`} />
              <span className={resumeCompleteness.personalDetails ? 'text-gray-700' : 'text-red-500'}>Personal Details</span>
            </div>
            <div className="flex items-center mt-2">
              <FiCheckCircle className={`w-4 h-4 mr-2 ${resumeCompleteness.employmentHistory ? 'text-green-500' : 'text-red-400'}`} />
              <span className={resumeCompleteness.employmentHistory ? 'text-gray-700' : 'text-red-500'}>Employment History</span>
            </div>
            <div className="flex items-center mt-2">
              <FiCheckCircle className={`w-4 h-4 mr-2 ${resumeCompleteness.education ? 'text-green-500' : 'text-red-400'}`} />
              <span className={resumeCompleteness.education ? 'text-gray-700' : 'text-red-500'}>Education</span>
            </div>
            <div className="flex items-center mt-2">
              <FiCheckCircle className={`w-4 h-4 mr-2 ${resumeCompleteness.skills ? 'text-green-500' : 'text-red-400'}`} />
              <span className={resumeCompleteness.skills ? 'text-gray-700' : 'text-red-500'}>Skills (at least 3)</span>
            </div>
            <div className="flex items-center mt-2">
              <FiCheckCircle className={`w-4 h-4 mr-2 ${resumeCompleteness.summary ? 'text-green-500' : 'text-red-400'}`} />
              <span className={resumeCompleteness.summary ? 'text-gray-700' : 'text-red-500'}>Summary</span>
            </div>
          </div>
        </div>
        
        <div 
          className={`p-6 rounded-xl border-2 cursor-pointer transition-all ${resumeSource === 'uploaded' ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-blue-200'}`}
          onClick={() => {
            setResumeSource('uploaded');
            // If no file has been uploaded yet, open file dialog
            if (!uploadedResumeText) {
              fileInputRef.current?.click();
            }
          }}
        >
          <div className="flex items-center mb-3">
            <FiUploadCloud className="text-blue-600 w-6 h-6 mr-3" />
            <h4 className="font-semibold text-gray-800">Upload Resume</h4>
          </div>
          <p className="text-gray-600 text-sm">Upload a resume file in text or document format.</p>
          
          <input 
            type="file" 
            ref={fileInputRef}
            className="hidden" 
            onChange={handleFileUpload}
            accept=".txt,.doc,.docx,.pdf" 
          />
          
          {uploadedFileName ? (
            <div className="mt-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
              <div className="flex items-center">
                <FiFile className="text-blue-500 w-5 h-5 mr-2" />
                <span className="text-sm font-medium text-gray-700 truncate max-w-[180px]">{uploadedFileName}</span>
              </div>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
                className="mt-2 text-xs text-blue-600 hover:text-blue-800"
              >
                Change File
              </button>
            </div>
          ) : (
            <div className="mt-4 flex justify-center">
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
                className="flex items-center justify-center px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm text-gray-700 transition-colors"
              >
                <FiUploadCloud className="mr-2" />
                Choose File
              </button>
            </div>
          )}
        </div>
      </div>
      
      <div className="mt-6 flex justify-center">
        <button 
          onClick={handleAnalyze} 
          disabled={resumeSource === 'current' ? !resumeCompleteness.isComplete : !uploadedResumeText}
          className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-semibold px-8 py-3 rounded-lg hover:shadow-lg transition-all duration-300 transform hover:-translate-y-0.5 shadow-md disabled:opacity-70 disabled:cursor-not-allowed flex items-center"
        >
          <FiBarChart2 className="mr-2" />
          Analyze Resume
        </button>
      </div>
    </div>
  );
  
  return (
    <div className="p-2 md:p-4">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
        <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-2 md:mb-0">Resume Analysis</h2>
        {!showResumeSelector && !isAnalyzing && result && (
          <div className="flex space-x-2">
            <button 
              onClick={resetAnalysis} 
              className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium px-4 py-2 rounded-lg transition-colors flex items-center"
            >
              <FiUploadCloud className="mr-2" />
              Analyze Another Resume
            </button>
          </div>
        )}
      </div>

      {showResumeSelector && renderResumeSelector()}
      
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 md:p-8">
        {isAnalyzing && (
          <div className="text-center py-10">
            <div className="animate-spin w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-gray-600">Analyzing your resume, please wait...</p>
            <p className="text-gray-400 text-sm mt-2">This might take up to 30 seconds</p>
          </div>
        )}
        
        {error && (
          <div className="text-center bg-red-50 p-6 rounded-lg">
            <FiXCircle className="mx-auto h-12 w-12 text-red-400" />
            <h3 className="mt-3 text-lg font-medium text-red-800">Analysis Failed</h3>
            <p className="mt-2 text-red-600">{error}</p>
            <button 
              onClick={resetAnalysis}
              className="mt-4 px-4 py-2 bg-red-100 hover:bg-red-200 rounded-lg text-red-700 transition-colors text-sm font-medium"
            >
              Try Again
            </button>
          </div>
        )}
        
        {!isAnalyzing && !result && !error && !showResumeSelector && (
          <div className="text-center py-10">
            <FiBarChart2 className="mx-auto h-12 w-12 text-gray-300" />
            <h3 className="mt-2 text-lg font-medium text-gray-900">Ready for your check-up?</h3>
            <p className="mt-1 text-sm text-gray-500">Select a resume to analyze and get instant, AI-powered feedback.</p>
          </div>
        )}

        {result && (
          <motion.div className="space-y-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 text-center">
                {renderScoreGauge(result.overallScore, "Overall Score")}
                {renderScoreGauge(result.atsScore, "ATS Compatibility")}
                <div className="bg-gray-50 p-4 rounded-xl flex flex-col justify-center items-center">
                    <h3 className="text-sm font-semibold text-gray-600 mb-2">First Impression</h3>
                    <p className="text-xs text-gray-500 italic">"{result.firstImpression}"</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-xl flex flex-col justify-center items-center">
                    <h3 className="text-sm font-semibold text-gray-600 mb-2">Action Verbs</h3>
                    <div className="flex items-center space-x-4">
                        <div className="text-center">
                            <p className="text-2xl font-bold text-green-500">{result.actionVerbAnalysis.strongVerbs}</p>
                            <p className="text-xs text-gray-500">Strong</p>
                        </div>
                        <div className="text-center">
                            <p className="text-2xl font-bold text-red-500">{result.actionVerbAnalysis.weakVerbs}</p>
                            <p className="text-xs text-gray-500">Weak</p>
                        </div>
                    </div>
                </div>
            </div>

            {result.actionVerbAnalysis.suggestions.length > 0 && (
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                <h4 className="font-semibold text-blue-800 mb-2 flex items-center"><FiInfo className="mr-2"/>Verb Improvement Suggestions</h4>
                <ul className="list-disc list-inside space-y-1 text-sm text-blue-700">
                  {result.actionVerbAnalysis.suggestions.map((suggestion, i) => <li key={i}>{suggestion}</li>)}
                </ul>
              </div>
            )}

            <div className="border-t border-gray-200 pt-6">
                <div className="border-b border-gray-200">
                    <nav className="-mb-px flex space-x-6 overflow-x-auto" aria-label="Tabs">
                        {Object.keys(result.sectionFeedback).map((key) => (
                            <button key={key} onClick={() => setActiveTab(key)} className={`${ activeTab === key ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300' } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm capitalize`}>
                                {key}
                            </button>
                        ))}
                    </nav>
                </div>
                <div className="mt-6">
                    <SectionContent sectionKey={activeTab as keyof AnalysisResult['sectionFeedback']} />
                </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default ResumeAnalysis;
