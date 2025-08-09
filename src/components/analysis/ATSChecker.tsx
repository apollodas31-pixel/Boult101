import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FiUpload, FiFileText, FiCheckCircle, FiAlertCircle, FiClipboard, FiLink } from 'react-icons/fi';
import { useDropzone } from 'react-dropzone';

// This would be replaced with an actual API call to your backend/Gemini
const GEMINI_API_KEY = "AIzaSyDDxX4IVAPoQ26CUura4Wse2XjKY85t7po";

interface ATSAnalysisResult {
  overallScore: number;
  scoreBreakdown: {
    keywordMatch: number;
    jobTitleMatch: number;
    skillsMatch: number;
    formatCompliance: number;
    experienceMatch: number;
    languageQuality: number;
  };
  matchedSkills: string[];
  missingSkills: string[];
  feedback: {
    formatting: string;
    jobTitle: string;
    keywords: string;
  };
}

const ATSChecker: React.FC = () => {
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [jobDescription, setJobDescription] = useState('');
  const [jobRole, setJobRole] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<ATSAnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onDrop = (acceptedFiles: File[]) => {
    if (acceptedFiles && acceptedFiles.length > 0) {
      setResumeFile(acceptedFiles[0]);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
        'application/pdf': ['.pdf'],
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx']
    },
    maxFiles: 1,
  });

  const handleAnalyze = async () => {
    if (!resumeFile || !jobDescription.trim() || !jobRole.trim()) {
      setError('Please upload a resume, provide a job role and a job description.');
      return;
    }
    
    setIsAnalyzing(true);
    setError(null);
    setResult(null);

    // In a real app, you would extract text from the PDF/DOCX here.
    // For this example, we'll just use the file name as a placeholder.
    const resumeText = `(Simulated text from ${resumeFile.name})`;

    const jobInput = `Job Role: "${jobRole}"\nJob Description: "${jobDescription}"`;

    const prompt = `
      Analyze the provided resume against the given job details. Your analysis must be thorough and adhere strictly to the following ATS criteria and scoring weights.

      **Input:**
      - Resume Text: "${resumeText}"
      - ${jobInput}

      **ATS Scoring Criteria & Weights:**

      1.  **Keyword Match (40% weight):**
          - Compare the resume against the job description for crucial keywords.
          - This includes the job title, required hard skills (e.g., "Python", "React"), tools/technologies ("JIRA", "Salesforce"), certifications ("PMP", "AWS Certified"), and soft skills ("teamwork", "communication").
          - The score should reflect the percentage of critical keywords found.

      2.  **Skills Match (20% weight):**
          - Go beyond simple keyword presence. Assess if the skills listed on the resume align with the requirements of the job description.
          - Identify both hard skills and soft skills.
          - The score should reflect how well the candidate's skill set matches the role's requirements.

      3.  **Job Title Match (15% weight):**
          - Does the candidate's current or previous job title in their experience section match or relate closely to the target job role?
          - Score higher for exact matches or very similar titles (e.g., "Senior Software Engineer" vs. "Lead Software Developer").

      4.  **Experience Match (10% weight):**
          - Evaluate if the years of experience mentioned in the resume (check dates) align with what the job description asks for.
          - The score should reflect the alignment of experience duration and relevance.

      5.  **Format Compliance (10% weight):**
          - Analyze the resume's structure for ATS-friendliness.
          - Penalize for tables, columns, text boxes, images, or overly creative designs.
          - Reward standard, single-column layouts with clear headings (e.g., "Work Experience", "Education", "Skills"). The file is a readable format (.pdf or .docx), so assume it is readable unless content suggests otherwise.

      6.  **Language Quality (5% weight):**
          - Scan for spelling and grammar errors.
          - The score should be high (90-100) if there are no errors, and decrease with each identified mistake.

      **Final Output:**
      - Calculate a weighted average for each category to produce an 'overallScore' from 0 to 100. Do not return 0 unless the resume is completely irrelevant or empty.
      - Return ONLY a valid JSON object with this exact structure:
      {
        "overallScore": number,
        "scoreBreakdown": {
          "keywordMatch": number, "jobTitleMatch": number, "skillsMatch": number,
          "formatCompliance": number, "experienceMatch": number, "languageQuality": number
        },
        "matchedSkills": [string, ...],
        "missingSkills": [string, ...],
        "feedback": {
          "formatting": "Provide brief, actionable feedback on the resume format.",
          "jobTitle": "Provide feedback on the job title alignment.",
          "keywords": "Provide feedback on how to better include missing keywords."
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

      if (!response.ok) throw new Error('Failed to get a response from the AI.');

      const data = await response.json();
      const responseText = data.candidates?.[0]?.content?.parts?.[0]?.text;
      const parsedResult = JSON.parse(responseText);
      
      setResult(parsedResult);

    } catch (e) {
      console.error(e);
      setError('An error occurred during analysis. The AI may be unavailable.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const ScoreBar = ({ label, score, weight }: { label: string; score: number; weight: number }) => (
    <div>
        <div className="flex justify-between items-center mb-1">
            <span className="text-sm font-medium text-gray-700">{label} ({weight}%)</span>
            <span className="text-sm font-bold text-blue-600">{score}/100</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2.5">
            <div className="bg-blue-600 h-2.5 rounded-full" style={{ width: `${score}%` }}></div>
        </div>
    </div>
  );

  return (
    <div className="p-2 md:p-4">
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 md:p-8">
        <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-6">ATS Checker</h2>

        {!result ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Left side: Inputs */}
            <div>
                <div 
                    {...getRootProps()} 
                    className={`p-8 border-2 border-dashed rounded-xl text-center cursor-pointer transition-all ${isDragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300'}`}
                >
                    <input {...getInputProps()} />
                    <FiUpload className="mx-auto h-12 w-12 text-gray-400" />
                    <p className="mt-2 text-sm text-gray-600">
                        {isDragActive ? "Drop the files here ..." : "Drag 'n' drop your resume here, or click to select"}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">PDF or DOCX</p>
                    {resumeFile && <p className="mt-4 text-sm font-semibold text-green-600">Selected: {resumeFile.name}</p>}
                </div>

                <div className="mt-6">
                    <label className="text-lg font-semibold text-gray-800 mb-3 block">Job Details</label>
                    <div className="space-y-4">
                        <input 
                            type="text"
                            value={jobRole}
                            onChange={(e) => setJobRole(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 transition"
                            placeholder="Enter the Job Role (e.g., Software Engineer)"
                        />
                        <textarea 
                            value={jobDescription}
                            onChange={(e) => setJobDescription(e.target.value)}
                            className="w-full h-40 p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 transition"
                            placeholder="Paste the job description here..."
                        />
                    </div>
                </div>
                
                <button 
                    onClick={handleAnalyze} 
                    disabled={isAnalyzing}
                    className="w-full mt-6 bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-semibold py-3 rounded-lg hover:shadow-xl transition-all disabled:opacity-50"
                >
                    {isAnalyzing ? 'Analyzing...' : 'Check My Score'}
                </button>
                {error && <p className="text-red-500 mt-4">{error}</p>}
            </div>

            {/* Right side: Info */}
            <div className="bg-gray-50 p-6 rounded-xl border">
                <h3 className="text-xl font-bold text-gray-800 mb-4">How it works</h3>
                <p className="text-gray-600 mb-4">
                    Our AI-powered ATS checker analyzes your resume against a job description to give you a compatibility score, just like a real Applicant Tracking System.
                </p>
                <ul className="space-y-3 text-gray-700">
                    <li className="flex items-start"><FiCheckCircle className="text-green-500 mr-2 mt-1"/><strong>Keyword Matching:</strong> Finds critical keywords from the job post in your resume.</li>
                    <li className="flex items-start"><FiCheckCircle className="text-green-500 mr-2 mt-1"/><strong>Format & Structure:</strong> Ensures your resume is readable by ATS software.</li>
                    <li className="flex items-start"><FiCheckCircle className="text-green-500 mr-2 mt-1"/><strong>Skills & Experience:</strong> Compares your qualifications to the role's requirements.</li>
                </ul>
            </div>
          </div>
        ) : (
          // Results view
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="text-center mb-8">
                <h3 className="text-lg font-semibold text-gray-600">Your ATS Score</h3>
                <p className="text-6xl font-bold text-blue-600 my-2">{result.overallScore}<span className="text-3xl text-gray-500">/100</span></p>
                <button onClick={() => setResult(null)} className="text-sm text-blue-500 hover:underline">Analyze another</button>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Score Breakdown */}
                <div className="bg-gray-50 p-6 rounded-xl border">
                    <h4 className="text-xl font-bold mb-4">Score Breakdown</h4>
                    <div className="space-y-4">
                        <ScoreBar label="Keyword Match" score={result.scoreBreakdown.keywordMatch} weight={40} />
                        <ScoreBar label="Job Title Match" score={result.scoreBreakdown.jobTitleMatch} weight={15} />
                        <ScoreBar label="Skills Match" score={result.scoreBreakdown.skillsMatch} weight={20} />
                        <ScoreBar label="Format Compliance" score={result.scoreBreakdown.formatCompliance} weight={10} />
                        <ScoreBar label="Experience Match" score={result.scoreBreakdown.experienceMatch} weight={10} />
                        <ScoreBar label="Language Quality" score={result.scoreBreakdown.languageQuality} weight={5} />
                    </div>
                </div>

                {/* Feedback & Keywords */}
                <div>
                    <div className="bg-red-50 p-4 rounded-xl border border-red-200 mb-4">
                        <h5 className="font-bold text-red-800 mb-2">Missing Keywords</h5>
                        <div className="flex flex-wrap gap-2">
                            {result.missingSkills.map(skill => <span key={skill} className="bg-red-200 text-red-800 text-xs font-medium px-2.5 py-0.5 rounded-full">{skill}</span>)}
                        </div>
                    </div>
                    <div className="bg-blue-50 p-4 rounded-xl border border-blue-200">
                        <h5 className="font-bold text-blue-800 mb-2">AI Feedback</h5>
                        <p className="text-sm text-gray-700"><strong>Formatting:</strong> {result.feedback.formatting}</p>
                        <p className="text-sm text-gray-700 mt-2"><strong>Job Title:</strong> {result.feedback.jobTitle}</p>
                        <p className="text-sm text-gray-700 mt-2"><strong>Keywords:</strong> {result.feedback.keywords}</p>
                    </div>
                </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default ATSChecker; 