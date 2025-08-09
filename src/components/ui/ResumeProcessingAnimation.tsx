import React, { useState, useEffect } from 'react';
import './ResumeProcessingAnimation.css';

const ProcessingSteps = [
  'Booting up AI engine...',
  'Analyzing document structure...',
  'Extracting personal details...',
  'Identifying work experience...',
  'Scanning educational background...',
  'Recognizing skills and abilities...',
  'Checking for projects and certifications...',
  'Compiling your new resume...',
  'Almost there, this is exciting!'
];

const ResumeProcessingAnimation: React.FC = () => {
  const [currentStepText, setCurrentStepText] = useState(ProcessingSteps[0]);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStepText(prev => {
        const currentIndex = ProcessingSteps.indexOf(prev);
        const nextIndex = (currentIndex + 1) % ProcessingSteps.length;
        return ProcessingSteps[nextIndex];
      });
    }, 2000); // Change text every 2 seconds

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-80 flex flex-col items-center justify-center z-[100] backdrop-blur-sm">
      <div className="w-64 h-80 bg-white rounded-lg shadow-2xl relative overflow-hidden p-6 document-container">
        {/* Document content representation */}
        <div className="document-content">
            <div className="h-4 bg-gray-200 rounded w-1/3 mb-6 animate-pulse"></div>
            <div className="space-y-3">
                <div className="h-2 bg-gray-200 rounded w-full"></div>
                <div className="h-2 bg-gray-200 rounded w-5/6"></div>
                <div className="h-2 bg-gray-200 rounded w-full"></div>
                <div className="h-2 bg-gray-200 rounded w-4/6"></div>
                <div className="h-2 bg-gray-200 rounded w-full mt-6"></div>
                <div className="h-2 bg-gray-200 rounded w-full"></div>
                <div className="h-2 bg-gray-200 rounded w-3/6"></div>
                <div className="h-2 bg-gray-200 rounded w-full mt-6"></div>
                <div className="h-2 bg-gray-200 rounded w-4/6"></div>
                <div className="h-2 bg-gray-200 rounded w-5/6"></div>
            </div>
        </div>
        
        {/* Scanning line */}
        <div className="scanner-line"></div>
      </div>
      <p className="text-white text-lg font-medium mt-8 text-center px-4 w-full max-w-sm transition-opacity duration-500">
        {currentStepText}
      </p>
    </div>
  );
};

export default ResumeProcessingAnimation; 