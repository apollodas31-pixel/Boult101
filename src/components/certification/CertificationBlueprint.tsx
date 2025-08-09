import React, { useState, useEffect } from 'react';
import geminiService from '../../services/geminiService';
import { FiFileText, FiLoader, FiChevronLeft } from 'react-icons/fi';

interface Certification {
  name: string;
  description: string;
  category: string;
}

interface CertificationBlueprintProps {
  cert: Certification;
  onBack: () => void;
  blueprint: any;
  isLoading: boolean;
}

const CertificationBlueprint: React.FC<CertificationBlueprintProps> = ({ cert, onBack, blueprint, isLoading }) => {
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && !blueprint) {
      setError("Failed to load the certification blueprint. Please go back and try again.");
    } else {
        setError(null);
    }
  }, [blueprint, isLoading]);

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="flex flex-col items-center justify-center p-10">
          <FiLoader className="animate-spin text-4xl text-blue-600" />
          <p className="mt-4 text-lg text-gray-600">Generating blueprint for {cert.name}...</p>
        </div>
      );
    }

    if (error) {
      return <div className="p-6 bg-red-50 text-red-700 rounded-lg">{error}</div>;
    }

    if (!blueprint) {
      return <div className="p-6 text-center text-gray-500">No blueprint data available.</div>;
    }

    return (
      <div className="p-6 bg-white rounded-lg shadow-xl">
        <h2 className="text-3xl font-bold text-gray-800 mb-2">{blueprint.title}</h2>
        <p className="text-gray-500 mb-6">Exam Code: {blueprint.examCode}</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 text-center">
          <div className="p-4 bg-blue-50 rounded-lg">
            <h4 className="font-bold text-blue-800">Total Questions</h4>
            <p className="text-2xl font-semibold">{blueprint.totalQuestions}</p>
          </div>
          <div className="p-4 bg-green-50 rounded-lg">
            <h4 className="font-bold text-green-800">Passing Score</h4>
            <p className="text-2xl font-semibold">{blueprint.passingScore}</p>
          </div>
          <div className="p-4 bg-purple-50 rounded-lg">
            <h4 className="font-bold text-purple-800">Duration</h4>
            <p className="text-2xl font-semibold">{blueprint.duration}</p>
          </div>
        </div>

        <div>
          <h3 className="text-2xl font-semibold text-gray-700 mb-4 border-b pb-2">Exam Sections</h3>
          {blueprint.sections.map((section: any, index: number) => (
            <div key={index} className="mb-4 p-4 border rounded-lg">
              <div className="flex justify-between items-center">
                <h4 className="text-xl font-bold text-gray-800">{section.name}</h4>
                <span className="text-lg font-medium text-indigo-600 bg-indigo-100 px-3 py-1 rounded-full">{section.weightage}</span>
              </div>
              <ul className="list-disc list-inside mt-3 text-gray-600 space-y-1">
                {section.topics.map((topic: string, i: number) => (
                  <li key={i}>{topic}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-6">
            <h3 className="text-2xl font-semibold text-gray-700 mb-4 border-b pb-2">Study Resources</h3>
            <ul className="space-y-2">
                {blueprint.studyResources.map((resource: any, index: number) => (
                    <li key={index} className="p-3 bg-gray-50 rounded-md">
                        <strong className="text-gray-800">{resource.type}:</strong>
                        {resource.url ? (
                            <a href={resource.url} target="_blank" rel="noopener noreferrer" className="ml-2 text-blue-600 hover:underline">
                                {resource.url}
                            </a>
                        ) : (
                            <span className="ml-2 text-gray-600">{resource.title}</span>
                        )}
                    </li>
                ))}
            </ul>
        </div>
      </div>
    );
  };

  return (
    <div>
      <button onClick={onBack} className="flex items-center text-indigo-600 hover:underline mb-4 text-lg">
        <FiChevronLeft className="mr-1" />
        Back to Prep Options
      </button>
      {renderContent()}
    </div>
  );
};

export default CertificationBlueprint; 