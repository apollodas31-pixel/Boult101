import React, { useState, useEffect } from 'react';
import { useResume } from '../../contexts/ResumeContext';
import geminiService from '../../services/geminiService';
import { FiAward, FiBookOpen, FiFileText, FiChevronRight, FiLoader, FiAlertCircle } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import CertificationBlueprint from './CertificationBlueprint';
import MockExam from './MockExam';
import StudyMaterials from './StudyMaterials';

interface Certification {
  name: string;
  description: string;
  category: string;
}

interface CertificationPrepProps {
  isPremium?: boolean;
}

const CertificationPrep: React.FC<CertificationPrepProps> = ({ isPremium = true }) => {
  const { resume } = useResume();
  const navigate = useNavigate();
  const [suggestions, setSuggestions] = useState<Certification[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedCert, setSelectedCert] = useState<Certification | null>(null);
  const [selectedBlueprint, setSelectedBlueprint] = useState<any>(null);
  const [isFetchingBlueprint, setIsFetchingBlueprint] = useState(false);
  const [view, setView] = useState<'suggestions' | 'prep_options' | 'blueprint' | 'study_materials' | 'mock_exam'>('suggestions');

  const jobTitle = resume.personalDetails.jobTitle;

  useEffect(() => {
    if (jobTitle && isPremium) {
      fetchSuggestions();
    }
  }, [jobTitle, isPremium]);

  const fetchSuggestions = async () => {
    if (!jobTitle) return;

    setLoading(true);
    setError(null);
    try {
      const prompt = `Based on the job title "${jobTitle}", suggest 3-5 relevant professional certifications. For each certification, provide a brief description and a general category (e.g., Cloud Computing, Project Management, Cybersecurity). Format the output as a JSON array of objects, where each object has "name", "description", and "category" keys.`;
      const result = await geminiService.generateText(prompt);
      
      // Basic parsing, assuming result is a stringified JSON array.
      // In a real app, you'd want more robust parsing and error handling.
      const parsedSuggestions = JSON.parse(result.replace(/```json/g, '').replace(/```/g, ''));
      setSuggestions(parsedSuggestions);
    } catch (err) {
      console.error("Error fetching certification suggestions:", err);
      setError("Failed to load certification suggestions. The AI model might be busy. Please try again in a moment.");
    } finally {
      setLoading(false);
    }
  };

  const handleSelectCert = async (cert: Certification) => {
    setSelectedCert(cert);
    setView('prep_options');
    setIsFetchingBlueprint(true);
    setSelectedBlueprint(null); // Clear previous blueprint
    try {
        const prompt = `Generate a detailed certification blueprint for the "${cert.name}" certification. The blueprint should be a JSON object with the following structure:
        {
          "title": "Certification Blueprint: ${cert.name}",
          "examCode": "e.g., AZ-104",
          "totalQuestions": "e.g., 40-60",
          "passingScore": "e.g., 700/1000",
          "duration": "e.g., 120 minutes",
          "sections": [
            {
              "name": "Section 1 Title",
              "weightage": "e.g., 20-25%",
              "topics": [
                "Topic 1.1",
                "Topic 1.2"
              ]
            }
          ],
          "studyResources": [
            {
              "type": "Official Website",
              "url": "https://example.com"
            },
            {
              "type": "Recommended Book",
              "title": "Book Title by Author"
            }
          ]
        }
        Provide realistic data for the fields.`;

        const result = await geminiService.generateText(prompt);
        const parsedBlueprint = JSON.parse(result.replace(/```json/g, '').replace(/```/g, ''));
        setSelectedBlueprint(parsedBlueprint);
    } catch (err) {
        console.error("Error fetching certification blueprint:", err);
        // We can show an error on the prep options page if this fails
    } finally {
        setIsFetchingBlueprint(false);
    }
  };

  const renderSuggestions = () => (
    <div className="w-full">
      <div className="flex items-center mb-6">
        <FiAward className="w-6 h-6 mr-2 text-indigo-600" />
        <h1 className="text-2xl font-bold text-gray-800">Certification Preparation</h1>
      </div>
      
      <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
        <p className="text-gray-700 mb-4">
          Prepare for professional certifications with our AI-powered learning paths and practice exams.
        </p>
        
        {!isPremium && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <div className="flex items-start">
              <FiAlertCircle className="w-5 h-5 text-amber-500 mt-0.5 mr-3" />
              <div>
                <h3 className="text-sm font-semibold text-amber-800">Premium Feature</h3>
                <p className="text-amber-700 text-sm">
                  Upgrade to access personalized certification preparation materials.
              </p>
              </div>
            </div>
          </div>
        )}
      </div>
      
      {!jobTitle && isPremium && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 text-center">
            <FiAlertCircle className="w-12 h-12 text-blue-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-800 mb-2">What is your target job role?</h3>
            <p className="text-gray-600 mb-4">
              Add a job title to your profile to get personalized certification suggestions.
            </p>
            <button 
              onClick={() => navigate('/dashboard', { state: { focus: 'jobTitle' } })} 
              className="px-6 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
            >
              Add Job Title
            </button>
          </div>
      )}

      {loading && (
        <div className="flex justify-center items-center p-10">
          <FiLoader className="animate-spin text-4xl text-indigo-600" />
          <p className="ml-4 text-lg text-gray-600">Finding certifications for a {jobTitle}...</p>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4">
          <p>{error}</p>
        </div>
      )}

      {!loading && !error && suggestions.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {suggestions.map((cert, index) => (
            <div key={index} className="bg-white rounded-lg shadow-md overflow-hidden border border-gray-200 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col">
              <div className={`h-40 bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center`}>
                <FiBookOpen className="w-16 h-16 text-white opacity-80" />
          </div>
              <div className="p-4 flex-grow flex flex-col">
                <h3 className="font-bold text-gray-800 mb-2 text-lg">{cert.name}</h3>
                <div className="mb-3">
                  <span className={`bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded text-xs font-medium`}>{cert.category}</span>
            </div>
                <p className="text-gray-600 text-sm mb-4 flex-grow">
                  {cert.description}
            </p>
                <button 
                  onClick={() => handleSelectCert(cert)}
                  className={`w-full mt-auto py-2 px-4 rounded-md font-medium flex items-center justify-center ${isPremium ? 'bg-indigo-600 text-white hover:bg-indigo-700' : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}
                  disabled={!isPremium}
                >
                  Start Preparation <FiChevronRight className="ml-2 w-5 h-5" />
            </button>
          </div>
        </div>
          ))}
          </div>
      )}
            </div>
  );

  const renderPrepOptions = () => (
    <div>
      <button onClick={() => setView('suggestions')} className="text-indigo-600 hover:underline mb-4">
        &larr; Back to Suggestions
            </button>
      <h1 className="text-2xl font-bold mb-2">Prepare for: {selectedCert?.name}</h1>
      <p className="text-gray-600 mb-6">{selectedCert?.description}</p>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Certification Blueprint */}
        <div onClick={() => setView('blueprint')} className="p-6 bg-white rounded-lg shadow-lg cursor-pointer hover:bg-gray-50 transition">
          <FiFileText className="text-3xl text-blue-500 mb-3" />
          <h2 className="font-bold text-lg">Certification Blueprint</h2>
          <p className="text-sm text-gray-600">Get a detailed breakdown of the exam topics, scoring, and structure.</p>
        </div>

        {/* Study Materials */}
        <div 
          onClick={() => !isFetchingBlueprint && selectedBlueprint && setView('study_materials')} 
          className={`p-6 bg-white rounded-lg shadow-lg transition ${isFetchingBlueprint || !selectedBlueprint ? 'cursor-not-allowed bg-gray-50 opacity-50' : 'cursor-pointer hover:bg-gray-50'}`}
        >
          <FiBookOpen className="text-3xl text-green-500 mb-3" />
          <h2 className="font-bold text-lg">Weekly Study Plan</h2>
           {isFetchingBlueprint ? (
            <p className="text-sm text-gray-600">Generating blueprint first...</p>
          ) : (
            <p className="text-sm text-gray-600">Generate a detailed, week-by-week study plan based on the blueprint.</p>
          )}
      </div>
      
        {/* Mock Exam */}
        <div onClick={() => setView('mock_exam')} className="p-6 bg-white rounded-lg shadow-lg cursor-pointer hover:bg-gray-50 transition">
          <FiAward className="text-3xl text-purple-500 mb-3" />
          <h2 className="font-bold text-lg">Mock Exam</h2>
          <p className="text-sm text-gray-600">Simulate the real exam with practice questions and get a detailed analysis.</p>
        </div>
      </div>
    </div>
  );
  
  const renderContent = () => {
    switch (view) {
      case 'suggestions':
        return renderSuggestions();
      case 'prep_options':
        return renderPrepOptions();
      case 'blueprint':
        return <CertificationBlueprint cert={selectedCert!} onBack={() => setView('prep_options')} blueprint={selectedBlueprint} isLoading={isFetchingBlueprint} />;
      case 'study_materials':
        return <StudyMaterials cert={selectedCert!} onBack={() => setView('prep_options')} blueprint={selectedBlueprint} />;
      case 'mock_exam':
        return <MockExam cert={selectedCert!} onBack={() => setView('prep_options')} blueprint={selectedBlueprint} />;
      default:
        return renderSuggestions();
    }
  };

  return (
    <div className="w-full">
      {renderContent()}
    </div>
  );
};

export default CertificationPrep;
