import React, { useState } from 'react';
import { useResume } from '../../contexts/ResumeContext';
import { FiTarget, FiCheckCircle, FiClock, FiDollarSign, FiAlertCircle, FiX, FiBarChart2 } from 'react-icons/fi';
import { FaUserCog, FaClipboardList } from 'react-icons/fa';


// IMPORTANT: This API key is for demonstration purposes only.
// Replace it with your own key and store it securely in a .env file.
const GEMINI_API_KEY = "AIzaSyDDxX4IVAPoQ26CUura4Wse2XjKY85t7po";

interface SkillGapData {
    requiredSkills: { skill: string; importance: number }[];
    missingSkills: { skill: string; timeToLearn: string }[];
    salaryImprovement: { potentialIncrease: number; currency: string };
}


const SkillGapAnalyzer: React.FC = () => {
    const { resume } = useResume();
    const [userSkills, setUserSkills] = useState(resume?.skills.map(s => s.name).join(', ') || '');
    const [jobDescription, setJobDescription] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [analysisResult, setAnalysisResult] = useState<SkillGapData | null>(null);

    const handleAnalyze = async () => {
        if (!jobDescription.trim()) {
            setError("Please provide a job description to analyze.");
            return;
        }
        setLoading(true);
        setError(null);
        setAnalysisResult(null);

        const prompt = `
            Analyze the skill gap for a user with the following skills: "${userSkills}".
            The user is applying for a job with this description: "${jobDescription}".

            Return ONLY a valid JSON object. Do not include any text, notes, or explanations.
            The JSON object must strictly follow this structure:
            {
              "requiredSkills": [{"skill": string, "importance": number (1-10)}, ...],
              "missingSkills": [{"skill": string, "timeToLearn": string (e.g., "2-4 weeks")}, ...],
              "salaryImprovement": {"potentialIncrease": number, "currency": string (3-letter code like USD, INR)}
            }
            
            Constraints:
            - "requiredSkills": List the top 5 most important skills from the job description and rate their importance.
            - "missingSkills": Identify the top 5 skills the user is lacking and estimate the time to learn each. If no skills are missing, return an empty array.
            - "salaryImprovement": Estimate the potential annual salary increase in the local currency after acquiring these skills.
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

            const parsedData = JSON.parse(responseText);
            if (!parsedData.requiredSkills || !parsedData.missingSkills || !parsedData.salaryImprovement) {
                 throw new Error("The AI returned incomplete or invalid data.");
            }
            setAnalysisResult(parsedData);

        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };
    
    const formatCurrency = (amount: number, currencyCode: string = 'USD') => {
        if (typeof amount !== 'number' || isNaN(amount)) return 'N/A';
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: currencyCode, minimumFractionDigits: 0 }).format(amount);
    };

    return (
        <div className="p-8 bg-gray-50 min-h-screen font-sans">
            <h1 className="text-3xl font-bold text-gray-800 mb-8">Skill Gap Analyzer</h1>

            {/* Input Section */}
            <div className="bg-white p-8 rounded-2xl shadow-lg mb-10 border border-gray-100">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div>
                        <label className="text-sm font-semibold text-gray-700 mb-2 block flex items-center"><FaUserCog className="mr-2 text-blue-500"/> Your Current Skills</label>
                        <p className="text-xs text-gray-500 mb-2">Auto-filled from your profile. Add or edit as needed, separated by commas.</p>
                        <input
                            type="text"
                            value={userSkills}
                            onChange={(e) => setUserSkills(e.target.value)}
                            placeholder="e.g., React, Node.js, Python"
                            className="w-full p-3 border border-gray-200 rounded-xl bg-gray-50 focus-within:ring-2 focus-within:ring-blue-500 transition"
                        />
                    </div>
                    <div>
                        <label className="text-sm font-semibold text-gray-700 mb-2 block flex items-center"><FaClipboardList className="mr-2 text-blue-500"/> Target Job Description</label>
                        <p className="text-xs text-gray-500 mb-2">Paste the full job description for the role you're targeting.</p>
                        <textarea
                            value={jobDescription}
                            onChange={(e) => setJobDescription(e.target.value)}
                            placeholder="Paste job description here..."
                            className="w-full p-3 border border-gray-200 rounded-xl bg-gray-50 h-24 resize-none focus-within:ring-2 focus-within:ring-blue-500 transition"
                        />
                    </div>
                </div>
                <div className="mt-6 text-center">
                    <button onClick={handleAnalyze} disabled={loading} className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-8 py-3.5 rounded-xl hover:shadow-lg transition-all duration-300 transform hover:-translate-y-0.5 shadow-md font-semibold disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center mx-auto">
                        {loading ? 'Analyzing...' : 'Analyze Skill Gap'}
                    </button>
                </div>
            </div>

            {loading && <div className="text-center p-10">Loading...</div>}
            {error && 
                <div className="p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg relative" role="alert">
                    <strong className="font-bold">Error: </strong>
                    <span className="block sm:inline">{error}</span>
                    <span className="absolute top-0 bottom-0 right-0 px-4 py-3" onClick={() => setError(null)}>
                        <FiX className="h-6 w-6 text-red-500"/>
                    </span>
                </div>
            }

            {/* Results Section */}
            {analysisResult && (
                <div className="animate-fade-in-up space-y-8">
                    <h2 className="text-2xl font-bold text-gray-800">Analysis Results</h2>

                    {/* Salary & Gaps */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="bg-white p-6 rounded-xl shadow-md border-l-4 border-green-500">
                             <h3 className="text-lg font-semibold text-gray-700 flex items-center mb-3"><FiDollarSign className="mr-2 text-green-500"/>Salary Improvement Potential</h3>
                             <p className="text-3xl font-bold text-gray-800">{formatCurrency(analysisResult.salaryImprovement.potentialIncrease, analysisResult.salaryImprovement.currency)}</p>
                             <p className="text-sm text-gray-500">potential annual increase after acquiring needed skills.</p>
                        </div>
                        <div className="bg-white p-6 rounded-xl shadow-md border-l-4 border-red-500">
                             <h3 className="text-lg font-semibold text-gray-700 flex items-center mb-3"><FiAlertCircle className="mr-2 text-red-500"/>Top Missing Skills</h3>
                             <div className="space-y-2">
                                {analysisResult.missingSkills.length > 0 ? analysisResult.missingSkills.map(skill => (
                                    <div key={skill.skill} className="flex justify-between items-center text-sm">
                                        <span className="font-medium text-gray-800">{skill.skill}</span>
                                        <div className="flex items-center text-gray-600">
                                            <FiClock className="mr-1.5"/>
                                            <span>{skill.timeToLearn}</span>
                                        </div>
                                    </div>
                                )) : <p className="text-sm text-gray-600">No significant skill gaps found. Great job!</p>}
                            </div>
                        </div>
                    </div>
                     
                    {/* Skill Importance */}
                    <div className="bg-white p-6 rounded-xl shadow-md">
                        <h3 className="text-lg font-semibold text-gray-700 flex items-center mb-4"><FiBarChart2 className="mr-2"/>Skill Importance</h3>
                        <div className="space-y-3">
                            {analysisResult.requiredSkills.map(skill => (
                                <div key={skill.skill}>
                                    <div className="flex justify-between mb-1">
                                        <span className="text-sm font-medium text-gray-700">{skill.skill}</span>
                                        <span className="text-xs font-medium text-blue-700">{skill.importance}/10</span>
                                    </div>
                                    <div className="w-full bg-gray-200 rounded-full h-2.5">
                                        <div className="bg-blue-600 h-2.5 rounded-full" style={{ width: `${skill.importance * 10}%` }}></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SkillGapAnalyzer; 